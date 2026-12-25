import ExternalLink from "@/components/external-link"
import ProjectFolders from "@/components/content/project-folders"
import { type Project, PROJECTS } from "@/lib/content"

function Pane({ title, status, href, summary, details, tags }: Project) {
  return (
    <>
      <h3 className="mb-2.5">{title}</h3>
      {/* On screen it is under the folder. */}
      {status && <p className="print-only">{status}</p>}
      <div className="cols">
        <div>
          <p>{summary}</p>
          <ul className="tags">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          {href && (
            <p>
              <ExternalLink href={href}>{href.replace("https://", "")}</ExternalLink>
            </p>
          )}
          {title === "minitui" && (
            <p className="mt-2">
              <a href="#prompt">Try its permission engine</a>
            </p>
          )}
        </div>
        <div>
          <h4>How it works</h4>
          <ul className="bullets">
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

export default function Projects() {
  const folders = PROJECTS.map((project) => ({
    id: `p-${project.title.toLowerCase()}`,
    name: project.title,
    status: project.status,
    pane: <Pane {...project} />,
  }))

  return <ProjectFolders folders={folders} />
}
