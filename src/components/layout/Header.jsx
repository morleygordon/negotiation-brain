import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { KeyRound, Settings, Upload } from 'lucide-react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { useClaudeAPI } from '../../hooks/useClaudeAPI'
import { useBrainStore } from '../../hooks/useBrainStore'

const TITLES = {
  '/': 'Command Center',
  '/new': 'New Negotiation',
  '/vault': 'Negotiation Vault',
  '/counterparties': 'Counterparty CRM',
  '/train': 'Training Games',
  '/profile': 'My Profile',
  '/analytics': 'Analytics',
  '/journal': 'Journal',
}

export function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { exportAllData } = useBrainStore()
  const { apiKey, setApiKey, hasApiKey } = useClaudeAPI()
  const [draftKey, setDraftKey] = useState(apiKey)
  const [apiOpen, setApiOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const title = useMemo(() => {
    if (location.pathname.startsWith('/negotiation/')) return 'Negotiation War Room'
    if (location.pathname.startsWith('/counterparties/')) return 'Counterparty Detail'
    if (location.pathname.startsWith('/prep/')) return 'Prep Room'
    if (location.pathname.startsWith('/train/')) return 'Game Play'
    return TITLES[location.pathname] ?? 'Negotiation Brain'
  }, [location.pathname])

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-white/6 bg-[rgba(13,13,13,0.84)] px-5 py-4 backdrop-blur">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Private War Room</p>
            <h1 className="font-display text-4xl text-[var(--nb-text)] md:text-5xl">{title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-full border border-white/8 px-4 py-2 text-sm text-[var(--nb-muted)]">
              <span className={hasApiKey ? 'text-emerald-300' : 'text-amber-200'}>{hasApiKey ? 'Claude connected' : 'Claude key needed'}</span>
            </div>
            <Button variant="secondary" onClick={() => setApiOpen(true)}>
              <KeyRound size={16} />
              API Key
            </Button>
            <Button variant="secondary" onClick={() => setSettingsOpen(true)}>
              <Settings size={16} />
              Settings
            </Button>
            <Button variant="secondary" onClick={exportAllData}>
              <Upload size={16} />
              Export
            </Button>
            <Button onClick={() => navigate('/new')}>New Negotiation</Button>
          </div>
        </div>
      </header>

      <Modal
        open={apiOpen}
        title="Anthropic API Key"
        onClose={() => setApiOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setApiOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setApiKey(draftKey.trim())
                setApiOpen(false)
              }}
            >
              Save Key
            </Button>
          </>
        }
      >
        <p className="mb-4 text-sm leading-7 text-[var(--nb-muted)]">
          For local-only use, you can store a browser key on this machine. For Vercel deployment, set `ANTHROPIC_API_KEY` in project environment variables and leave the browser key blank so requests go through the secure serverless proxy.
        </p>
        <label className="block space-y-2">
          <span className="text-xs uppercase tracking-[0.2em] text-[var(--nb-muted)]">Claude API key</span>
          <input
            value={draftKey}
            onChange={(event) => setDraftKey(event.target.value)}
            placeholder="sk-ant-..."
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[var(--nb-text)] outline-none ring-0"
          />
        </label>
      </Modal>

      <Modal
        open={settingsOpen}
        title="Settings"
        onClose={() => setSettingsOpen(false)}
        footer={
          <Button variant="ghost" onClick={() => setSettingsOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="rounded-[22px] border border-white/8 bg-black/20 p-4">
            <p className="nb-label">Data Export</p>
            <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">
              Export every negotiation, counterparty, profile record, journal entry, and game score as a JSON snapshot.
            </p>
            <Button className="mt-4" variant="secondary" onClick={exportAllData}>
              Export JSON
            </Button>
          </div>
          <div className="rounded-[22px] border border-white/8 bg-black/20 p-4">
            <p className="nb-label">Claude Access</p>
            <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">
              Current status: {hasApiKey ? 'connected' : 'not configured'}.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => {
                setSettingsOpen(false)
                setApiOpen(true)
              }}>
                Edit API Key
              </Button>
              <Button variant="ghost" onClick={() => setApiKey('')}>
                Clear API Key
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}
