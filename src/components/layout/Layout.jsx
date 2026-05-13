import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { MobileNav, Sidebar } from './Sidebar'

export function Layout() {
  return (
    <div className="min-h-screen bg-[var(--nb-bg)] text-[var(--nb-text)]">
      <div className="grain-overlay pointer-events-none fixed inset-0 opacity-40" />
      <div className="relative flex min-h-screen">
        <Sidebar />
        <div className="flex min-h-screen flex-1 flex-col">
          <Header />
          <main className="flex-1 px-4 py-5 pb-28 md:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
      <MobileNav />
    </div>
  )
}
