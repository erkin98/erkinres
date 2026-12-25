import { SKILL_GROUPS } from "@/lib/content"

export default function Skills() {
  return (
    <dl className="skills">
      {SKILL_GROUPS.map((group) => (
        <div key={group.title}>
          <dt>{group.title}</dt>
          <dd>{group.skills.join(", ")}</dd>
          <dd className="note">{group.note}</dd>
        </div>
      ))}
    </dl>
  )
}
