"use client"

import { useEffect, useState } from "react"
import ExternalLink from "@/components/external-link"
import { diffName, type PullRequest as Pull, pullUrl } from "@/lib/content"
import { type DiffFile, parseDiff } from "@/lib/diff"
import { loadFiles } from "@/lib/files"
import { HOME } from "@/lib/shell"

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" })

const Size = ({ added, removed }: { added: number; removed: number }) => (
  <span className="whitespace-nowrap">
    +{added} −{removed}
  </span>
)

/** One pull request with the change itself. GitHub does not let other sites show its pages, so this is drawn here. */
export default function PullRequest({ pr }: { pr: Pull }) {
  const [files, setFiles] = useState<DiffFile[] | "loading" | "failed">("loading")

  useEffect(() => {
    let wanted = true
    loadFiles().then(
      (all) => wanted && setFiles(parseDiff(all[`${HOME}/${diffName(pr)}`] ?? "")),
      () => wanted && setFiles("failed"),
    )
    return () => {
      wanted = false
    }
  }, [pr])

  return (
    <div className="pull">
      <div className="about-pull">
        <div>
          <h3>{pr.text}</h3>
          <p>
            Merged <time dateTime={pr.merged}>{day.format(new Date(pr.merged))}</time>. {pr.files} {pr.files === 1 ? "file" : "files"},{" "}
            <Size {...pr} />
          </p>
        </div>
        <ExternalLink className="btn small" href={pullUrl(pr)}>
          Open on GitHub
        </ExternalLink>
      </div>
      <div role="region" aria-label="Changed code" tabIndex={0} className="sunk scroll diff">
        {files === "loading" ? (
          <p className="note">Loading the code…</p>
        ) : files === "failed" ? (
          <p className="note">The code could not be loaded here. It is on GitHub.</p>
        ) : files.length === 0 ? (
          <p className="note">The code is not shown here. This change has {pr.added + pr.removed} lines; read it on GitHub.</p>
        ) : (
          files.map((file) => (
            <section key={file.path} aria-label={file.path}>
              <h4>
                {file.path} <Size {...file} />
              </h4>
              <pre>
                {file.lines.map(({ kind, text }, at) => {
                  const Line = kind === "added" ? "ins" : kind === "removed" ? "del" : "span"
                  return (
                    <Line key={at} className={kind}>
                      {text}
                      {"\n"}
                    </Line>
                  )
                })}
              </pre>
            </section>
          ))
        )}
      </div>
    </div>
  )
}
