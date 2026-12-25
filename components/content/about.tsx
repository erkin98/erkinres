import ExternalLink from "@/components/external-link"
import Icon from "@/components/icon"
import { DATES, EMAIL, EMPLOYER, GITHUB, LINKEDIN, ROLE } from "@/lib/content"

export default function About() {
  return (
    <>
      <h1 className="name">Erkin Qarayev</h1>
      <p className="role">{ROLE}</p>
      <p>
        4+ years shipping production software at {EMPLOYER}, on a JupyterLab-based analytics platform. Now building{" "}
        <a href="#p-minitui">minitui</a>, a terminal agent that builds small apps on demand and runs
        them behind a permission gate and an OS sandbox.{" "}
        <strong>Open to remote roles.</strong>
      </p>
      <dl className="facts sunk">
        <div>
          <dt>Last employer</dt>
          <dd>
            {EMPLOYER}, <span className="whitespace-nowrap">{DATES}</span>
          </dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>Baku, Azerbaijan (UTC+4)</dd>
        </div>
      </dl>
      <div className="actions">
        <a className="btn primary" href={`mailto:${EMAIL}`}>
          <Icon name="contact" />
          Email {EMAIL}
        </a>
        <ExternalLink className="btn" href={GITHUB}>
          GitHub
        </ExternalLink>
        <ExternalLink className="btn" href={LINKEDIN}>
          LinkedIn
        </ExternalLink>
      </div>
    </>
  )
}
