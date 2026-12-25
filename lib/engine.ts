import type { FromWorker, Question, Reply, Rule, ToWorker, Verdict } from "@/lib/engine-protocol"

export type Engine = {
  /** Resolves with the engine's verdict. `onAsk` is called when it wants a person to decide. */
  check: (command: string, onAsk: (question: Question, reply: (reply: Reply) => void) => void) => Promise<Verdict>
  rules: () => readonly Rule[]
}

/** Longer than a slow phone connection needs. After that, say that it failed instead of waiting for ever. */
const PATIENCE = 30_000

function start(startingRules: Promise<readonly Rule[]>): Promise<Engine> {
  return new Promise((resolve, reject) => {
    const worker = new Worker("/engine/worker.js", { type: "module" })
    const waiting = new Map<string, { onAsk: (question: Question) => void; done: (verdict: Verdict) => void; failed: (error: Error) => void }>()
    let rules: readonly Rule[] = []
    let last = 0
    const send = (message: ToWorker) => worker.postMessage(message)

    // While it starts, or later. Whoever waits hears of it, and the next command starts a new one.
    const fail = () => {
      clearTimeout(timer)
      worker.terminate()
      engine = undefined
      const error = new Error("The permission engine stopped")
      reject(error)
      for (const { failed } of waiting.values()) failed(error)
    }
    worker.onerror = fail
    const timer = setTimeout(fail, PATIENCE)
    startingRules.then((rules) => send({ kind: "start", rules }), fail)

    const running: Engine = {
      rules: () => rules,
      check: (command, onAsk) =>
        new Promise((done, failed) => {
          const id = `check-${++last}`
          waiting.set(id, { done, failed, onAsk: (question) => onAsk(question, (reply) => send({ kind: "reply", id, reply })) })
          send({ kind: "check", id, command })
        }),
    }

    worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      switch (data.kind) {
        case "ready":
          clearTimeout(timer)
          // An engine that cannot read commands refuses them all. That is no verdict, so it must not be shown as one.
          return data.reads ? resolve(running) : fail()
        case "rules":
          rules = data.rules
          return
        case "ask":
          return waiting.get(data.id)?.onAsk(data)
        case "verdict":
          waiting.get(data.id)?.done(data.verdict)
          waiting.delete(data.id)
      }
    }
  })
}

let engine: Promise<Engine> | undefined

/** Fetches and starts the engine once, with these rules. After a failure, the next call tries again. */
export function loadEngine(startingRules: () => Promise<readonly Rule[]>): Promise<Engine> {
  engine ??= start(startingRules()).catch((error: unknown) => {
    engine = undefined
    throw error
  })
  return engine
}
