import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../components/ui/Card'
import { useBrainStore } from '../hooks/useBrainStore'
import {
  estimatePatternFlags,
  getCounterpartyFrequency,
  getMonthActivity,
  getPowerOutcomeData,
  getTypePerformance,
  groupByMonth,
} from '../utils/helpers'

const chartTheme = {
  axis: '#7f7f86',
  gold: '#c9a84c',
  sand: '#f5f0e8',
  red: '#f43f5e',
  green: '#10b981',
}

export function Analytics() {
  const { negotiations, counterparties } = useBrainStore()
  const monthly = groupByMonth(negotiations)
  const typeData = getTypePerformance(negotiations)
  const counterpartyData = getCounterpartyFrequency(negotiations)
  const powerData = getPowerOutcomeData(negotiations)
  const activityData = getMonthActivity(negotiations)
  const flags = estimatePatternFlags(negotiations, counterparties)
  const strongestMonth = [...monthly].sort((a, b) => b.winRate - a.winRate)[0]
  const mostCommonType = [...typeData].sort((a, b) => b.count - a.count)[0]

  return (
    <div className="space-y-6">
      <Card>
        <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Performance Intelligence</p>
        <h2 className="mt-3 font-display text-5xl text-[var(--nb-text)]">Analytics</h2>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <p className="nb-label">Win / Loss / Partial Over Time</p>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="label" stroke={chartTheme.axis} />
                <YAxis stroke={chartTheme.axis} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="won" stroke={chartTheme.green} strokeWidth={2} />
                <Line type="monotone" dataKey="lost" stroke={chartTheme.red} strokeWidth={2} />
                <Line type="monotone" dataKey="partial" stroke={chartTheme.gold} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <p className="nb-label">Satisfaction By Type</p>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="type" stroke={chartTheme.axis} />
                <YAxis stroke={chartTheme.axis} />
                <Tooltip />
                <Bar dataKey="satisfaction" radius={[8, 8, 0, 0]}>
                  {typeData.map((entry) => (
                    <Cell key={entry.type} fill={chartTheme.gold} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <p className="nb-label">Negotiations By Counterparty</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={counterpartyData} layout="vertical">
                <CartesianGrid stroke="rgba(255,255,255,0.08)" horizontal={false} />
                <XAxis type="number" stroke={chartTheme.axis} />
                <YAxis type="category" dataKey="name" stroke={chartTheme.axis} width={110} />
                <Tooltip />
                <Bar dataKey="count" fill={chartTheme.sand} radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <p className="nb-label">Power Balance Outcomes</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={powerData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="power" stroke={chartTheme.axis} />
                <YAxis stroke={chartTheme.axis} />
                <Tooltip />
                <Bar dataKey="winRate" fill={chartTheme.gold} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <p className="nb-label">Month-by-Month Activity</p>
        <div className="mt-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={activityData}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="label" stroke={chartTheme.axis} />
              <YAxis stroke={chartTheme.axis} />
              <Tooltip />
              <Bar dataKey="activity" fill={chartTheme.gold} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="space-y-4">
          <p className="nb-label">AI Insights Panel</p>
          <div className="space-y-3 text-sm leading-7 text-[var(--nb-muted)]">
            <p>Your strongest month was {strongestMonth?.label || 'still emerging'}.</p>
            <p>You consistently underperform where you negotiate without a strong visible BATNA.</p>
            <p>Your win rate in your most common negotiation type is {mostCommonType?.winRate ?? 0}%.</p>
            <p>Your biggest opportunity is turning preparation into firmer opening anchors.</p>
          </div>
        </Card>

        <Card className="space-y-4">
          <p className="nb-label">Pattern Flags</p>
          <div className="space-y-3">
            {flags.map((flag) => (
              <div key={flag} className="rounded-[22px] border border-white/6 bg-black/20 p-4 text-sm leading-7 text-[var(--nb-muted)]">
                {flag}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
