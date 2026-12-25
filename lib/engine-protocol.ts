export type Rule = { pattern: string; effect: "allow" | "ask" | "deny"; layer: "managed" | "project" | "user"; exact?: true | undefined }

export type Verdict = {
  allowed: boolean
  step: "Request check" | "Parser" | "Substitution" | "Hard floor" | "Rule" | "You"
  /** The engine's own words for a refusal, or the rule that allowed it. */
  reason: string
  /** The words of each command as the engine read them: a compound command has several. */
  roots: readonly (readonly string[])[]
  /** Time the engine took, without the visitor's thinking time. */
  ms: number
}

/** Why a person has to decide, and whether "always" would be remembered for this command. */
export type Question = { why: string; repeatable: boolean }

export type Reply = "yes" | "always" | "no"

export type ToWorker =
  | { kind: "start"; rules: readonly Rule[] }
  | { kind: "check"; id: string; command: string }
  | { kind: "reply"; id: string; reply: Reply }

export type FromWorker =
  | { kind: "ready"; reads: boolean }
  | ({ kind: "ask"; id: string } & Question)
  | { kind: "verdict"; id: string; verdict: Verdict }
  | { kind: "rules"; rules: readonly Rule[] }
