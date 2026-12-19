import type { ReactNode } from "react"

export function Container({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto ps-4 pe-4 sm:ps-6 sm:pe-6 lg:ps-8 lg:pe-8">
      {children}
    </div>
  )
}
