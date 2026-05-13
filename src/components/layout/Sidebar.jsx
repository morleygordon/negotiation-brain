import { NavLink } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { NAV_SECTIONS, cn } from '../../utils/helpers'

function NavItem({ item, compact = false }) {
  const Icon = Icons[item.icon] ?? Icons.Circle

  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-full px-4 py-3 text-sm transition',
          compact && 'justify-center px-3',
          isActive ? 'bg-white/[0.08] text-[var(--nb-text)]' : 'text-[var(--nb-muted)] hover:bg-white/5 hover:text-[var(--nb-text)]',
        )
      }
    >
      <Icon size={18} />
      {!compact ? <span>{item.label}</span> : null}
    </NavLink>
  )
}

export function Sidebar() {
  return (
    <aside className="hidden w-[280px] shrink-0 border-r border-white/6 bg-black/25 px-5 py-8 lg:block">
      <div className="mb-10">
        <p className="font-display text-3xl tracking-[0.2em] text-[var(--nb-text)]">NEGOTIATION</p>
        <p className="font-display text-3xl tracking-[0.2em] text-[var(--nb-gold)]">BRAIN</p>
      </div>

      <div className="space-y-7">
        {NAV_SECTIONS.map((section) => (
          <section key={section.title}>
            <p className="mb-3 px-4 text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">{section.title}</p>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavItem key={item.to} item={item} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </aside>
  )
}

export function MobileNav() {
  const items = NAV_SECTIONS.flatMap((section) => section.items).slice(0, 5)

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/8 bg-[#0d0d0d]/95 px-3 py-2 backdrop-blur lg:hidden">
      <div className="grid grid-cols-5 gap-2">
        {items.map((item) => (
          <NavItem key={item.to} item={item} compact />
        ))}
      </div>
    </nav>
  )
}
