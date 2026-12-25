import { DATES, EMPLOYER, HIGHLIGHTS, MORE_HIGHLIGHTS } from "@/lib/content"

export default function Experience() {
  return (
    <div className="page sunk scroll">
      <h3>Software Engineer, {EMPLOYER}</h3>
      <p className="when">{DATES}</p>
      <p>Worked on the company’s JupyterLab-based analytics platform.</p>
      <ul className="bullets">
        {HIGHLIGHTS.map((item) => (
          <li key={item}>
            {item.split(/(Datanout)/).map((part) =>
              part === "Datanout" ? (
                <a key={part} href="#p-datanout">
                  {part}
                </a>
              ) : (
                part
              ),
            )}
          </li>
        ))}
      </ul>
      <details>
        <summary className="btn">
          {MORE_HIGHLIGHTS.length} more points from {EMPLOYER}
        </summary>
        <ul className="bullets">
          {MORE_HIGHLIGHTS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
    </div>
  )
}
