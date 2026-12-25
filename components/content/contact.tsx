import Icon from "@/components/icon"
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/content"

export default function Contact() {
  return (
    <div className="reach">
      <p>Open to remote software and AI/LLM engineering roles.</p>
      <a className="btn primary" href={`mailto:${EMAIL}`}>
        <Icon name="contact" />
        {EMAIL}
      </a>
      <a className="btn" href={GITHUB}>
        GitHub
      </a>
      <a className="btn" href={LINKEDIN}>
        LinkedIn
      </a>
    </div>
  )
}
