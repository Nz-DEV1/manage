import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MobileNav } from './MobileNav'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    // Braces matter: scrollTo returns a Promise in recent browsers, and React
    // would try to call a returned value as the effect cleanup.
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="nav:flex-row flex min-h-dvh flex-col">
      <Sidebar />
      <MobileNav />
      <main className="min-w-0 flex-1 px-4 pt-5 pb-16 sm:px-6 lg:px-10">
        <div className="mx-auto w-full max-w-[1240px]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export function PageHeader({
  title,
  sub,
  children,
}: {
  title: string
  sub?: string
  children?: React.ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {sub && <p className="text-subtle text-[13px]">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}
