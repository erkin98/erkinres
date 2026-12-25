/// <reference lib="webworker" />
// The browser side of minitui's permission engine. The engine's source is used as it is; this file only passes
// commands in and explains verdicts with the engine's own functions.
import { unsafeToolArgs } from "minitui/permission/decision.ts"
import { createEngine } from "minitui/permission/engine.ts"
import { checkHardFloor } from "minitui/permission/hard-floor.ts"
import { exactRuleFor, matchedRule } from "minitui/permission/rules.ts"
import { ensureParserReady } from "minitui/permission/shell/parser.ts"
import { parseShellCommand } from "minitui/permission/shell/roots.ts"
import { STDIN_RUNNERS } from "minitui/permission/shell/wrappers.ts"
import type { ParsedCommand, PermissionRule } from "@minitui/types"
import type { FromWorker, ToWorker, Verdict } from "../lib/engine-protocol.ts"

declare const self: DedicatedWorkerGlobalScope
const post = (message: FromWorker) => self.postMessage(message)

// The page sends the rules to start with, once. Nothing before this line may wait, or that message could be missed.
const start = new Promise<PermissionRule[]>((resolve) => {
  self.onmessage = ({ data }: MessageEvent<ToWorker>) => data.kind === "start" && resolve([...data.rules])
})
// Downloads the grammar while the rules are on their way.
const grammar = ensureParserReady()
let rules = await start

const tellRules = () => post({ kind: "rules", rules })

const engine = createEngine({
  initialRules: { rules },
  onGrant: (rule) => {
    rules = [...rules, rule]
    tellRules()
  },
})

/** Why the engine wants a person to decide, from the same tests it used itself. */
function whyAsk(parsed: ParsedCommand): string {
  for (const root of parsed.roots) {
    if (root.opaque === true) return `it cannot tell what "${root.name}" would really run or touch`
    if (STDIN_RUNNERS.has(root.name)) return `"${root.name}" takes its real target from another command`
    if (unsafeToolArgs(root)) return `these options can make "${root.name}" do more than its name says`
  }
  return "no rule allows this exact command"
}

/** The engine remembers "always" for a single command that it fully understands, and otherwise asks again. */
function repeatable({ roots: [root, ...others] }: ParsedCommand): boolean {
  return root !== undefined && others.length === 0 && root.opaque !== true && !STDIN_RUNNERS.has(root.name) && !unsafeToolArgs(root)
}

function denyStep(parsed: ParsedCommand, reason: string, asked: boolean): Verdict["step"] {
  if (asked) return "You"
  // Too long, or holding characters that cannot be shown: refused before it is even parsed.
  if (reason.startsWith("request ")) return "Request check"
  // The engine parses within a time limit, so it can give up on a command that this second reading manages.
  if (parsed.parseError || reason.startsWith("unparseable")) return "Parser"
  if (parsed.hasSubstitution) return "Substitution"
  if (checkHardFloor(parsed, []).blocked) return "Hard floor"
  return "Rule"
}

function allowRule(parsed: ParsedCommand): string {
  const names = parsed.roots.map((root) => {
    const rule = matchedRule({ rules }, root.argv.join(" ")) ?? matchedRule({ rules }, root.name) ?? exactRuleFor({ rules }, parsed.raw)
    return rule ? `${rule.layer} rule '${rule.pattern}'` : "a rule"
  })
  return [...new Set(names)].join(" and ")
}

const asked = new Map<string, { at: number; waited: number }>()

async function check(id: string, command: string) {
  const start = performance.now()
  const decision = await engine.check({
    id,
    resolvedCommand: command,
    resolvedPaths: [],
    descriptor: { danger: true, resourceTemplate: "", summaryTemplate: "" },
  })
  const question = asked.get(id)
  const ms = performance.now() - start - (question?.waited ?? 0)
  asked.delete(id)

  const parsed = parseShellCommand(command)
  post({
    kind: "verdict",
    id,
    verdict: {
      allowed: decision.kind === "allow",
      ...(decision.kind === "deny"
        ? { step: denyStep(parsed, decision.reason, question !== undefined), reason: decision.reason }
        : question
          ? { step: "You", reason: "approved by user" }
          : { step: "Rule", reason: allowRule(parsed) }),
      roots: parsed.roots.map(({ argv }) => argv),
      ms,
    },
  })
}

self.onmessage = ({ data }: MessageEvent<ToWorker>) => {
  if (data.kind === "start") return
  // An error inside a promise would otherwise never reach the page.
  if (data.kind === "check") return void check(data.id, data.command).catch(reportError)
  const question = asked.get(data.id)
  if (question) question.waited = performance.now() - question.at
  // The wording of a refusal is minitui's own.
  engine.reply(
    data.reply === "no"
      ? { kind: "reject", feedback: "denied by user", requestId: data.id }
      : data.reply === "always"
        ? { kind: "always", cascade: false, requestId: data.id }
        : { kind: "once", requestId: data.id },
  )
}

await grammar
// Without its grammar the engine refuses everything, which would look like it works. So prove it can read first.
const probe = parseShellCommand("ls -la")
tellRules()
post({ kind: "ready", reads: !probe.parseError && probe.roots[0]?.name === "ls" })

for await (const request of engine.requests) {
  asked.set(request.id, { at: performance.now(), waited: 0 })
  const parsed = parseShellCommand(request.resolvedCommand)
  post({ kind: "ask", id: request.id, why: whyAsk(parsed), repeatable: repeatable(parsed) })
}
