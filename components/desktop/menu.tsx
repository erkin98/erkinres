import * as Menu from "@radix-ui/react-dropdown-menu"
import { type ComponentProps, type ReactNode, useRef, useState } from "react"

type Props = {
  /** The button that opens the menu. */
  button: ReactNode
  children: ReactNode
} & Pick<ComponentProps<typeof Menu.Content>, "side" | "className" | "onCloseAutoFocus">

/** A menu button. On top of Radix, Tab leaves the menu, as the W3C's pattern for menus asks. */
export function MenuButton({ button, children, className = "menu", ...content }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <Menu.Root modal={false} open={open} onOpenChange={setOpen}>
      <Menu.Trigger asChild>{button}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className={className} align="start" onKeyDown={(event) => event.key === "Tab" && setOpen(false)} {...content}>
          {children}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

/** A menu inside a menu. Escape closes only this one, which Radix does not do by itself. */
export function Submenu({ label, disabled, children }: { label: string; disabled?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const item = useRef<HTMLDivElement>(null)

  return (
    <Menu.Sub open={open} onOpenChange={setOpen}>
      <Menu.SubTrigger ref={item} className="item more" disabled={disabled}>
        {label}
      </Menu.SubTrigger>
      <Menu.Portal>
        <Menu.SubContent
          className="menu"
          onEscapeKeyDown={(event) => {
            event.preventDefault()
            setOpen(false)
            item.current?.focus()
          }}
        >
          {children}
        </Menu.SubContent>
      </Menu.Portal>
    </Menu.Sub>
  )
}

export const MenuItem = (props: ComponentProps<typeof Menu.Item>) => <Menu.Item className="item" {...props} />

export const MenuRule = () => <Menu.Separator className="rule" />
