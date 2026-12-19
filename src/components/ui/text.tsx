import type { HTMLAttributes } from "react"

interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode
  as?: "p" | "span" | "div"
  variant?: "body" | "muted" | "heading"
}

export function Text({
  children,
  as: Component = "p",
  variant = "body",
  className,
  ...props
}: TextProps) {
  const variants: Record<string, string> = {
    body: "text-slate-900",
    muted: "text-slate-600",
    heading: "text-slate-900 font-semibold",
  }

  return (
    <Component
      className={[
        variants[variant],
        "text-start",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </Component>
  )
}
