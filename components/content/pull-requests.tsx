import ExternalLink from "@/components/external-link"
import { diffName, PULL_REQUESTS, pullUrl } from "@/lib/content"

const month = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })

export default function PullRequests() {
  return (
    <div className="sunk scroll">
      <table className="rows">
        <caption className="sr-only">Merged open-source pull requests</caption>
        <thead>
          <tr>
            <th scope="col">Repository</th>
            <th scope="col">Number</th>
            <th scope="col">Change</th>
            <th scope="col">Merged</th>
          </tr>
        </thead>
        <tbody>
          {PULL_REQUESTS.map((pr) => (
            <tr key={diffName(pr)}>
              <td className="repo">{pr.repo}</td>
              <td className="num">#{pr.number}</td>
              <td className="change">
                {/* On the desktop this opens a window with the change in it. */}
                <ExternalLink href={pullUrl(pr)} data-pull={diffName(pr)}>
                  {pr.text}
                </ExternalLink>
              </td>
              <td className="date">
                <time dateTime={pr.merged}>{month.format(new Date(pr.merged))}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
