import type { AnchorHTMLAttributes } from "react"

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode
}

export function Link({ children, className, ...props }: LinkProps) {
  return (
    <a
      className={[
        "text-slate-600 hover:text-slate-900 underline",
        "text-start",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </a>
  )
}
