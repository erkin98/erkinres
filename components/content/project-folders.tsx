"use client"

import { type ReactNode, useState } from "react"

import { useHashTarget, useReady } from "@/components/client-hooks"
import Icon from "@/components/icon"

type Folder = { id: string; name: string; status?: string; pane: ReactNode }

/** Folders with the chosen one's contents below. Without JavaScript the #address does the choosing. */
export default function ProjectFolders({ folders }: { folders: Folder[] }) {
  const ready = useReady()
  const [chosen, setChosen] = useState(folders[0]?.id)

  useHashTarget((target) => {
    if (folders.some((folder) => folder.id === target)) setChosen(target)
  })

  return (
    <div className="projects">
      <ul className="folders sunk">
        {folders.map(({ id, name, status }) => {
          const label = (
            <>
              <Icon name="projects" className="folder" />
              <span>{name}</span>
            </>
          )

          return (
            <li key={id}>
              {ready ? (
                <button
                  type="button"
                  className="pick"
                  aria-controls={id}
                  aria-pressed={id === chosen}
                  onClick={() => setChosen(id)}
                >
                  {label}
                </button>
              ) : (
                <a className="pick" href={`#${id}`} aria-current={id === chosen || undefined}>
                  {label}
                </a>
              )}
              <span className="st">{status}</span>
            </li>
          )
        })}
      </ul>

      <div className="panes sunk scroll" data-chosen={ready ? chosen : undefined}>
        {folders.map(({ id, pane }) => (
          <article key={id} id={id} className={ready && id === chosen ? "pane chosen" : "pane"}>
            {pane}
          </article>
        ))}
      </div>
    </div>
  )
}
