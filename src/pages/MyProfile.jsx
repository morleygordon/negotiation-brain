import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useBrainStore } from '../hooks/useBrainStore'
import { useClaudeAPI } from '../hooks/useClaudeAPI'
import {
  buildProfileFromNegotiations,
  formatDate,
  getAverageDealDuration,
  getNotableMilestones,
  getSatisfactionTimeline,
  getTypePerformance,
  groupByMonth,
} from '../utils/helpers'

export function MyProfile() {
  const { negotiations, userProfile, regenerateProfile, exportAllData } = useBrainStore()
  const { generateProfile, isLoading } = useClaudeAPI()
  const [profileText, setProfileText] = useState(userProfile.naturalStyle)
  const heuristic = buildProfileFromNegotiations(negotiations)
  const performance = getTypePerformance(negotiations)
  const monthly = groupByMonth(negotiations)
  const satisfactionTimeline = getSatisfactionTimeline(negotiations)
  const milestones = getNotableMilestones(negotiations)
  const bestType = [...performance].sort((a, b) => b.winRate - a.winRate)[0]
  const weakestType = [...performance].sort((a, b) => a.winRate - b.winRate)[0]
  const avgDuration = getAverageDealDuration(negotiations)

  async function handleRefresh() {
    const nextText = await generateProfile(negotiations)
    setProfileText(nextText)
    regenerateProfile(nextText)
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Negotiation DNA</p>
            <h2 className="mt-3 font-display text-5xl text-[var(--nb-text)]">My Profile</h2>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={exportAllData}>
              Export Data
            </Button>
            <Button onClick={handleRefresh} disabled={!negotiations.length || isLoading}>
              Update Profile
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card className="space-y-4">
          <p className="nb-label">Natural style</p>
          <p className="text-sm leading-8 text-[var(--nb-muted)]">{profileText}</p>
          <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
            <p className="nb-label">Closest negotiator</p>
            <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{userProfile.closestNegotiator}</p>
          </div>
          <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
            <p className="nb-label">Signature moves</p>
            <div className="mt-3 space-y-2 text-sm text-[var(--nb-muted)]">
              {(heuristic.signatureMoves || []).map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
          </div>
          <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
            <p className="nb-label">Optimal emotional state</p>
            <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">{heuristic.optimalEmotionalState}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[['Strengths', userProfile.strengths], ['Blind spots', userProfile.blindSpots], ['Tendencies', heuristic.tendencies]].map(
              ([label, items]) => (
                <div key={label} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                  <p className="nb-label">{label}</p>
                  <div className="mt-3 space-y-2 text-sm text-[var(--nb-muted)]">
                    {items.map((item) => (
                      <p key={item}>{item}</p>
                    ))}
                  </div>
                </div>
              ),
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="nb-label">The Numbers</p>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ['Total negotiations', userProfile.totalNegotiations],
              ['Win rate', `${userProfile.winRate}%`],
              ['Avg satisfaction', userProfile.avgSatisfaction || 'n/a'],
              ['Average deal duration', avgDuration ? `${avgDuration} days` : 'n/a'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                <p className="nb-label">{label}</p>
                <p className="mt-2 font-display text-3xl text-[var(--nb-text)]">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Study recommendations</p>
              <div className="mt-3 space-y-2 text-sm text-[var(--nb-muted)]">
                {heuristic.studyRecommendations.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </div>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Books + Skill</p>
              <div className="mt-3 space-y-2 text-sm text-[var(--nb-muted)]">
                {(heuristic.bookRecommendations || []).map((item) => (
                  <p key={item}>{item}</p>
                ))}
                <p className="pt-2 text-[var(--nb-text)]">This month: {heuristic.focusSkill}</p>
                <p>Last updated: {formatDate(userProfile.lastProfileUpdate)}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <p className="nb-label">Best / Weakest Types</p>
          <div className="mt-4 space-y-3">
            {performance.length ? (
              performance.map((item) => (
                <div key={item.type} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                  <p className="font-medium text-[var(--nb-text)]">{item.type}</p>
                  <p className="mt-2 text-sm text-[var(--nb-muted)]">
                    {item.winRate}% win rate · {item.satisfaction || 0} satisfaction
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--nb-muted)]">Log negotiations to unlock type performance.</p>
            )}
          </div>
        </Card>

        <Card>
          <p className="nb-label">Your Evolution</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Best negotiation type</p>
              <p className="mt-2 text-sm text-[var(--nb-muted)]">
                {bestType ? `${bestType.type} · ${bestType.winRate}% win rate` : 'Not enough data yet.'}
              </p>
            </div>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Weakest negotiation type</p>
              <p className="mt-2 text-sm text-[var(--nb-muted)]">
                {weakestType ? `${weakestType.type} · ${weakestType.winRate}% win rate` : 'Not enough data yet.'}
              </p>
            </div>
          </div>
          <div className="mt-4 h-72">
            {satisfactionTimeline.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={satisfactionTimeline}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis dataKey="label" stroke="#7f7f86" />
                  <YAxis stroke="#7f7f86" />
                  <Tooltip />
                  <Line type="monotone" dataKey="satisfaction" stroke="#c9a84c" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-[var(--nb-muted)]">Your timeline will appear after the first few scored negotiations.</p>
            )}
          </div>
          <div className="mt-4 h-72">
            {monthly.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis dataKey="label" stroke="#7f7f86" />
                  <YAxis stroke="#7f7f86" />
                  <Tooltip />
                  <Line type="monotone" dataKey="winRate" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </Card>
      </div>

      <Card>
        <p className="nb-label">Notable Milestones</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {milestones.map((item) => (
            <div key={item} className="rounded-[22px] border border-white/6 bg-black/20 p-4 text-sm leading-7 text-[var(--nb-muted)]">
              {item}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
