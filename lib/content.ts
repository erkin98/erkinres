export const ROLE = "Software Engineer: JupyterLab extensions and LLM agent tooling"
export const LOOKING_FOR = "Open to remote software and AI/LLM engineering roles."
/** The full-stack one, in `public`. */
export const CV = "/Erkin_Qarayev_CV.pdf"
export const EMAIL = "erkinqara@proton.me"
export const GITHUB = "https://github.com/erkin98"
export const LINKEDIN = "https://linkedin.com/in/garayev"
export const EMPLOYER = "Gain Theory"
export const DATES = "Sep 2021 – Jun 2026"

/** Dates and sizes are as GitHub reports them. */
export const PULL_REQUESTS = [
  { org: "jupyterlab", repo: "jupyterlab", number: 16026, merged: "2024-03-22", files: 2, added: 15, removed: 4, text: "Fixed select-all in the file browser, shipped in 4.2.0" },
  { org: "jupyter-ai-contrib", repo: "jupyter-ai-acp-client", number: 25, merged: "2026-03-07", files: 5, added: 909, removed: 86, text: "Hardened agent terminals against env-variable injection" },
  { org: "jupyterlab", repo: "jupyter-chat", number: 385, merged: "2026-03-12", files: 1, added: 1, removed: 1, text: "Raised the minimum pycrdt version to stop silent data loss" },
  { org: "jupyter-ai-contrib", repo: "jupyter-ai-acp-client", number: 24, merged: "2026-03-06", files: 6, added: 512, removed: 11, text: "Forwarded file and notebook attachments to agents" },
  { org: "jupyter-ai-contrib", repo: "jupyter-ai-jupyternaut", number: 42, merged: "2026-02-27", files: 1, added: 30, removed: 25, text: "Added error handling to message processing" },
  { org: "jupyterlab", repo: "jupyter-chat", number: 383, merged: "2026-03-13", files: 3, added: 10, removed: 0, text: "Added a MIME type field to notebook attachments" },
]

export type PullRequest = (typeof PULL_REQUESTS)[number]

export const pullUrl = ({ org, repo, number }: PullRequest) => `https://github.com/${org}/${repo}/pull/${number}`

/** Where its change is saved: in `content`, and among the files that the command prompt reads. */
export const diffName = ({ repo, number }: PullRequest) => `pull-requests/${repo}-${number}.diff`

export type Project = {
  title: string
  status?: string
  href?: string
  summary: string
  details: string[]
  tags: string[]
}

export const PROJECTS: Project[] = [
  {
    title: "minitui",
    status: "Pre-release",
    href: "https://github.com/erkin98/minitui",
    summary:
      "A terminal agent that builds small apps on demand and runs them behind a permission gate and an OS sandbox. You say what you want, and it draws a small form in your terminal instead of handing you a wall of shell. Merging videos works from start to finish today, on Linux; other apps are not built yet.",
    details: [
      "Today the model writes no code: it picks from a fixed catalog, and minitui checks the result before drawing it",
      "minitui parses every shell command itself, with tree-sitter-bash. A fixed list is always refused: fetch tools such as curl, common secret files, and deleting the home or root folder",
      "Approved commands run in an OS sandbox. If it cannot start, minitui refuses to run them",
      "Terminal control sequences are stripped from output in one place",
      "Ten core packages in a monorepo, with import-boundary lint and more than 3,000 tests",
    ],
    tags: ["TypeScript", "Ink", "Vercel AI SDK", "Agent Safety", "tree-sitter"],
  },
  {
    title: "Datanout",
    status: "Built at Gain Theory",
    summary:
      "A JupyterLab extension that puts an LLM assistant in the notebook and lets it call tools: run cells, edit notebooks, read files and reach external servers.",
    details: [
      "LangChain/LangGraph tool-calling agent with token streaming",
      "Human-in-the-loop approval (allow / deny / ask) with SQLite-persisted, resumable interrupts",
      "Full Model Context Protocol client with pooling, per-server circuit breaker and SSRF/DNS-rebinding protection",
      "Cross-session memory with summarisation and token-budgeted context trimming",
      "AST-based safety gate that blocks unsafe imports and calls in model-generated code, prompt-injection screening, and secret masking on tool output",
      "Shipped as a Python server extension plus an npm frontend, auto-discovered via the jupyter_ai.personas entry point",
    ],
    tags: ["LangGraph", "MCP", "Python", "LiteLLM", "AI Safety"],
  },
  {
    title: "kishai",
    status: "In progress",
    href: "https://github.com/erkin98/kishai",
    summary:
      "A from-scratch LLM evaluation harness in Python: YAML golden-set suites scored deterministically and by an LLM-as-judge, with a replay mode that gates CI without a GPU.",
    details: [
      "A change that degrades the model fails the build",
      "Strict mypy typing and Ruff via uv / just tooling",
    ],
    tags: ["Python", "Evals", "LLM-as-judge", "CI"],
  },
  {
    title: "PanelBoom",
    status: "Built at Gain Theory",
    summary: "An AI tool built on MCP that turns Figma mockups into working Panel dashboards in Python, without hand-coding.",
    details: [
      "Two Python FastMCP servers translating Figma designs into Panel code",
      "A Next.js and Flask web app driving the conversion",
      "Driven from Claude Code and Cursor",
    ],
    tags: ["MCP", "FastMCP", "Figma", "Panel", "Flask"],
  },
  {
    title: "diffuseai",
    href: "https://github.com/erkin98/diffuseai",
    summary:
      "A Python CLI for AI image generation that drives a self-hosted SDXL backend over ComfyUI and encrypts every generated file at rest.",
    details: [
      "Argon2id key derivation splitting auth hash from master key",
      "Per-file HKDF-SHA256 subkeys and AES-256-GCM authenticated encryption",
      "ComfyUI HTTP/WebSocket integration driving SDXL node graphs",
      "Strict mypy + Ruff, unit-tested crypto core",
    ],
    tags: ["Python", "Cryptography", "ComfyUI", "SDXL"],
  },
]

export const HIGHLIGHTS = [
  "Diagnosed and fixed a platform-wide freeze. Blocking kernel calls were stalling the async event loop, so I moved kernel traffic onto the kernel’s IOPub channel to unblock concurrent users.",
  "Primary author of the platform’s full-stack JupyterLab extension: custom file browser, from-scratch React/TypeScript widget library over Ant Design and AG Grid, module-federation app-shell, and Python/Tornado backend. Maintained across two major version upgrades.",
  "Built two AI tools described under Projects: Datanout, a notebook-native LLM assistant, and PanelBoom, which turns Figma mockups into dashboards.",
  "Sole-authored two internal developer tools: a JupyterLab diagnostics extension that files privacy-redacted Jira tickets, and a Python Redmine toolkit with a CLI, a TUI and an MCP server (506 tests).",
  "Owned the platform’s test automation: Selenium and Playwright end-to-end tests plus a pytest suite, run on every push through CI.",
]

export const MORE_HIGHLIGHTS = [
  "Developed the platform’s data-pipeline wizard, including a React Flow pipeline-graph editor with two-way ipywidgets/React state sync, and worked on its rebuild as a standalone FastAPI/Next.js/React app, an MVP in development at the time.",
  "Migrated the platform’s data layer from SQLAlchemy to SQLModel on PostgreSQL, reworking the Alembic migrations, and implemented a ZeroMQ log transport between server extensions.",
  "Wrote a TypeScript-to-Python code-generation tool that turns widget type definitions into matching Pydantic classes and flags any attribute the Python side is missing.",
  "Configured the team’s AI coding assistants (Claude Code, Cursor, GitHub Copilot) with custom instruction files and hooks that hold generated code to the codebase’s conventions before review.",
]

export const SKILL_GROUPS = [
  {
    title: "LLM tooling",
    skills: ["LangGraph", "MCP"],
    note: "Tool-calling agents on Claude, OpenAI and Ollama models.",
  },
  {
    title: "Languages",
    skills: ["Python", "TypeScript"],
    note: "Full-stack development in both.",
  },
  {
    title: "Frameworks",
    skills: ["React", "Next.js", "FastAPI", "JupyterLab"],
    note: "Real-time dashboards, WebSocket streaming, and FastAPI and Tornado backends.",
  },
  {
    title: "Testing and delivery",
    skills: ["pytest", "Playwright", "Docker", "GitLab CI"],
    note: "Real-fixture test suites. Multi-stage Docker builds, deployed to AWS EC2 and S3.",
  },
]
