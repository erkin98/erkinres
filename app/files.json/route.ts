import { portfolioFiles } from "@/lib/portfolio-files"

export const dynamic = "force-static"

/** Read by the command prompt and the pull request window. */
export const GET = () => Response.json(portfolioFiles())
