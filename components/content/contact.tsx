import ExternalLink from "@/components/external-link"
import Icon from "@/components/icon"
import { CV, EMAIL, GITHUB, LINKEDIN, LOOKING_FOR } from "@/lib/content"

export default function Contact() {
  return (
    <div className="reach">
      <p>{LOOKING_FOR}</p>
      <a className="btn primary" href={`mailto:${EMAIL}`}>
        <Icon name="contact" />
        {EMAIL}
      </a>
      <ExternalLink className="btn" href={GITHUB}>
        GitHub
      </ExternalLink>
      <ExternalLink className="btn" href={LINKEDIN}>
        LinkedIn
      </ExternalLink>
      <a className="btn" href={CV} target="_blank">
        CV (PDF)
      </a>
    </div>
  )
}
