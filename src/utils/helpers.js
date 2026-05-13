import { negotiators } from '../data/negotiators'

export const STORAGE_KEYS = {
  negotiations: 'nb_negotiations',
  counterparties: 'nb_counterparties',
  userProfile: 'nb_user_profile',
  journal: 'nb_journal',
  gameScores: 'nb_game_scores',
  apiKey: 'nb_api_key',
  onboarding: 'nb_onboarding',
}

export const NEGOTIATION_TYPES = [
  'salary',
  'contract',
  'partnership',
  'real_estate',
  'personal',
  'legal',
  'creative',
  'other',
]

export const NEGOTIATION_STATUSES = [
  'preparing',
  'active',
  'paused',
  'won',
  'lost',
  'partial',
  'abandoned',
]

export const MOOD_OPTIONS = ['confident', 'nervous', 'angry', 'desperate', 'calm', 'excited']

export const POWER_BALANCE_OPTIONS = ['we_have_more', 'roughly_equal', 'they_have_more']

export const RELATIONSHIP_TYPES = ['partner', 'vendor', 'employer', 'client', 'adversary', 'unknown']

export const JOURNAL_TYPES = ['pre_negotiation', 'mid_negotiation', 'post_negotiation', 'reflection']

export const FEATURED_PERSONA_IDS = [
  'voss',
  'mandela',
  'kissinger',
  'falk',
  'holbrooke',
  'fisher',
  'raiffa',
]

export const TRAINING_GAMES = [
  {
    id: 'anchor-war',
    name: 'The Anchor War',
    level: 'Rookie / Operator / Master',
    concept: 'Practice setting and defending strong anchors under pressure.',
    summary: 'Set an opening anchor, justify it, and protect it across five rounds.',
    status: 'live',
  },
  {
    id: 'batna-builder',
    name: 'BATNA Builder',
    level: 'Scenario Ladder',
    concept: 'Build alternatives when your leverage feels weak.',
    summary: 'Pressure-test the realism, specificity, and strength of your BATNA.',
    status: 'live',
  },
  {
    id: 'silence-game',
    name: 'The Silence Game',
    level: 'Tactical Silence',
    concept: 'Say less, hold stronger, and avoid negotiation leakage.',
    summary: 'Train concise responses and the discipline not to over-explain.',
    status: 'live',
  },
  {
    id: 'hostage-hour',
    name: 'Hostage Hour',
    level: 'Chris Voss Mode',
    concept: 'De-escalate volatile moments with tactical empathy.',
    summary: 'Use mirrors, labels, and calibrated questions to regain control.',
    status: 'live',
  },
  {
    id: 'closer',
    name: 'The Closer',
    level: '90-Second Decisions',
    concept: 'Close or walk in late-stage negotiations.',
    summary: 'Choose the right closing move when the room is nearly decided.',
    status: 'live',
  },
  {
    id: 'counteroffer-chess',
    name: 'Counteroffer Chess',
    level: 'Three Moves Ahead',
    concept: 'Structure creative counters while preserving the relationship.',
    summary: 'Think in sequences, not isolated offers.',
    status: 'live',
  },
]

export const NAV_SECTIONS = [
  {
    title: 'Active',
    items: [
      { label: 'Dashboard', to: '/', icon: 'LayoutDashboard' },
      { label: 'New Negotiation', to: '/new', icon: 'PlusSquare' },
    ],
  },
  {
    title: 'My Work',
    items: [
      { label: 'Vault', to: '/vault', icon: 'Archive' },
      { label: 'Counterparties', to: '/counterparties', icon: 'Users' },
      { label: 'Journal', to: '/journal', icon: 'NotebookPen' },
    ],
  },
  {
    title: 'Train',
    items: [{ label: 'Training Games', to: '/train', icon: 'Sword' }],
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'My Profile', to: '/profile', icon: 'Fingerprint' },
      { label: 'Analytics', to: '/analytics', icon: 'ChartNoAxesCombined' },
    ],
  },
]

export const DEFAULT_PROFILE = {
  naturalStyle: 'Measured strategist with a bias toward preparation.',
  strengths: ['Preparation', 'Structured thinking', 'Composure'],
  blindSpots: ['Pushing too late', 'Under-anchoring', 'Needing more alternatives'],
  tendencies: ['Collects context before moving', 'Protects the relationship', 'Values clarity'],
  signatureMoves: ['Preparation before contact', 'Relationship-aware framing', 'Calm information gathering'],
  closestNegotiator: 'Roger Fisher',
  studyRecommendations: ['Chris Voss', 'Howard Raiffa', 'Margaret Neale'],
  bookRecommendations: ['Getting to Yes', 'Never Split the Difference', 'Negotiation Genius'],
  focusSkill: 'Stronger anchoring without sacrificing rapport',
  optimalEmotionalState: 'Calm, prepared, and low-need',
  aiFullProfile: '',
  totalNegotiations: 0,
  winRate: 0,
  avgSatisfaction: 0,
  lastProfileUpdate: new Date().toISOString(),
}

export const DEFAULT_ONBOARDING = {
  completed: false,
  name: '',
  contexts: 'all',
}

export function cn(...values) {
  return values.filter(Boolean).join(' ')
}

export function createId() {
  return crypto.randomUUID()
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function formatDate(value, options = {}) {
  if (!value) return 'Unknown'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown'

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  }).format(date)
}

export function formatShortDate(value) {
  return formatDate(value, { month: 'short', day: 'numeric' })
}

export function formatRelativeDays(value) {
  if (!value) return '0d'
  const start = new Date(value).getTime()
  const now = Date.now()
  const diff = Math.max(1, Math.round((now - start) / 86400000))
  return `${diff}d`
}

export function titleCase(value = '') {
  return value
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function getStatusTone(status) {
  return {
    preparing: 'bg-sky-500/15 text-sky-200',
    active: 'bg-amber-500/15 text-amber-200',
    paused: 'bg-zinc-500/15 text-zinc-200',
    won: 'bg-emerald-500/15 text-emerald-200',
    lost: 'bg-rose-500/15 text-rose-200',
    partial: 'bg-orange-500/15 text-orange-200',
    abandoned: 'bg-zinc-700/40 text-zinc-300',
  }[status] ?? 'bg-zinc-500/15 text-zinc-200'
}

export function getPowerAlignment(powerBalance) {
  return {
    we_have_more: 25,
    roughly_equal: 50,
    they_have_more: 75,
  }[powerBalance] ?? 50
}

export function getEquityTone(equity) {
  return {
    positive: 'bg-emerald-400',
    neutral: 'bg-amber-400',
    negative: 'bg-rose-400',
  }[equity] ?? 'bg-zinc-500'
}

export function getAverage(values = []) {
  if (!values.length) return 0
  return values.reduce((total, value) => total + value, 0) / values.length
}

export function getClosedNegotiations(negotiations = []) {
  return negotiations.filter((item) => ['won', 'lost', 'partial', 'abandoned'].includes(item.status))
}

export function getWinRate(negotiations = []) {
  const closed = getClosedNegotiations(negotiations)
  if (!closed.length) return 0
  const wins = closed.filter((item) => item.status === 'won').length
  return Math.round((wins / closed.length) * 100)
}

export function getAvgSatisfaction(negotiations = []) {
  const scores = negotiations
    .map((item) => Number(item.outcomeSatisfaction))
    .filter((value) => Number.isFinite(value) && value > 0)

  return Number(getAverage(scores).toFixed(1))
}

export function getMostFrequent(items = []) {
  const counts = items.reduce((accumulator, item) => {
    accumulator[item] = (accumulator[item] ?? 0) + 1
    return accumulator
  }, {})

  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

export function getNegotiationStats(negotiations = []) {
  return {
    total: negotiations.length,
    active: negotiations.filter((item) => ['preparing', 'active', 'paused'].includes(item.status)).length,
    winRate: getWinRate(negotiations),
    avgSatisfaction: getAvgSatisfaction(negotiations),
    mostNegotiatedType: getMostFrequent(negotiations.map((item) => item.type)) ?? 'n/a',
  }
}

export function groupByMonth(negotiations = []) {
  const buckets = new Map()

  negotiations.forEach((item) => {
    const date = new Date(item.updatedAt || item.createdAt)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const label = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    const current = buckets.get(key) ?? {
      key,
      label,
      count: 0,
      won: 0,
      lost: 0,
      partial: 0,
      satisfaction: [],
    }

    current.count += 1
    if (item.status === 'won') current.won += 1
    if (item.status === 'lost') current.lost += 1
    if (item.status === 'partial') current.partial += 1
    if (item.outcomeSatisfaction) current.satisfaction.push(Number(item.outcomeSatisfaction))
    buckets.set(key, current)
  })

  return [...buckets.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((item) => ({
      ...item,
      avgSatisfaction: Number(getAverage(item.satisfaction).toFixed(1)),
      winRate: item.count ? Math.round((item.won / item.count) * 100) : 0,
    }))
}

export function getTypePerformance(negotiations = []) {
  return NEGOTIATION_TYPES.map((type) => {
    const items = negotiations.filter((item) => item.type === type)
    return {
      type: titleCase(type),
      count: items.length,
      satisfaction: getAvgSatisfaction(items),
      winRate: getWinRate(items),
    }
  }).filter((item) => item.count > 0)
}

export function getAverageDealDuration(negotiations = []) {
  const durations = negotiations
    .filter((item) => item.createdAt && item.updatedAt)
    .map((item) => Math.max(1, Math.round((new Date(item.updatedAt) - new Date(item.createdAt)) / 86400000)))

  return Number(getAverage(durations).toFixed(1))
}

export function getSatisfactionTimeline(negotiations = []) {
  return negotiations
    .filter((item) => Number(item.outcomeSatisfaction) > 0)
    .slice()
    .sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt))
    .map((item, index) => ({
      index: index + 1,
      label: formatShortDate(item.updatedAt),
      title: item.title,
      satisfaction: Number(item.outcomeSatisfaction),
    }))
}

export function getMonthActivity(negotiations = []) {
  return groupByMonth(negotiations).map((item) => ({
    label: item.label,
    activity: item.count,
    winRate: item.winRate,
  }))
}

export function getCounterpartyFrequency(negotiations = []) {
  const counts = negotiations.reduce((accumulator, item) => {
    const label = item.counterparty?.name || 'Unknown'
    accumulator[label] = (accumulator[label] ?? 0) + 1
    return accumulator
  }, {})

  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
}

export function getPowerOutcomeData(negotiations = []) {
  return POWER_BALANCE_OPTIONS.map((powerBalance) => {
    const items = negotiations.filter((item) => item.powerBalance === powerBalance)
    return {
      power: titleCase(powerBalance),
      winRate: getWinRate(items),
      count: items.length,
    }
  }).filter((item) => item.count > 0)
}

export function parseLines(text = '') {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function extractQuestions(strategy = '') {
  return parseLines(strategy)
    .filter((line) => /^\d+[).\s]/.test(line) || line.includes('?'))
    .slice(0, 10)
}

export function extractSection(strategy = '', heading) {
  if (!strategy) return ''
  const normalized = strategy.replace(/\r/g, '')
  const regex = new RegExp(`${heading}[\\s\\S]*?(?=\\n\\d+\\.|\\n[A-Z][A-Z\\s']{4,}|$)`, 'i')
  return normalized.match(regex)?.[0]?.trim() ?? ''
}

export function buildStrategySnapshot(negotiation) {
  const sections = [
    {
      title: 'Situation Analysis',
      body:
        extractSection(negotiation.aiStrategy, 'Situation Analysis') ||
        'Clarify leverage, likely ZOPA, and where patience matters most.',
    },
    {
      title: 'Opening Move',
      body:
        extractSection(negotiation.aiStrategy, 'Opening Move') ||
        negotiation.aiScript ||
        'Lead with composure, a high-level framing statement, and one calibrated question.',
    },
    {
      title: 'Questions To Ask',
      body: negotiation.aiQuestions?.join('\n') || extractSection(negotiation.aiStrategy, 'Questions') || '',
    },
    {
      title: 'Landmines To Avoid',
      body:
        extractSection(negotiation.aiStrategy, 'Landmines') ||
        "Avoid signaling desperation, debating every detail too early, or showing your walkaway before you've tested theirs.",
    },
    {
      title: 'Historical Parallel',
      body:
        extractSection(negotiation.aiStrategy, 'Historical Parallel') ||
        `${negotiation.selectedPersona || 'The council'} would likely frame this as a leverage-and-information problem first.`,
    },
    {
      title: "Devil's Advocate",
      body:
        extractSection(negotiation.aiStrategy, "Devil's Advocate") ||
        'This fails if you anchor without evidence or react to pressure before testing what is driving it.',
    },
  ]

  return sections
}

export function getFeaturedPersonas() {
  const featured = negotiators.filter((item) => FEATURED_PERSONA_IDS.includes(item.id))
  return [
    ...featured,
    {
      id: 'full-council',
      name: 'Full Council',
      category: 'council',
      era: 'all eras',
      style: 'Synthesized wisdom across diplomacy, business, crisis, and academia.',
      corePhilosophy: 'Use the right tool for the moment. Win the value, protect the position, and preserve clarity.',
      signatureMoves: ['Synthesis', 'Scenario planning', 'Pressure testing', 'Counterfactuals'],
      bestFor: ['High-stakes complex negotiations', 'Ambiguous leverage', 'Preparation and debrief'],
      keyQuote: 'When the stakes rise, widen the lens before you narrow the move.',
      books: ['The council archive'],
    },
  ]
}

export function getDailyTipFallback(dateSeed = new Date().toDateString()) {
  const pool = negotiators
  const hash = [...dateSeed].reduce((total, char) => total + char.charCodeAt(0), 0)
  const persona = pool[hash % pool.length]
  return {
    persona: persona.name,
    quote: `${persona.name}: ${persona.corePhilosophy} Today, use ${persona.signatureMoves[0].toLowerCase()} before making your next move.`,
  }
}

export function buildProfileFromNegotiations(negotiations = []) {
  if (!negotiations.length) return DEFAULT_PROFILE

  const typePerformance = getTypePerformance(negotiations)
  const strongestType = typePerformance.sort((a, b) => b.winRate - a.winRate)[0]?.type
  const weakestType = [...typePerformance].sort((a, b) => a.winRate - b.winRate)[0]?.type
  const mostUsedMood = getMostFrequent(negotiations.map((item) => item.moodOnEntry).filter(Boolean))
  const needAverage = getAverage(negotiations.map((item) => Number(item.needLevel) || 0))
  const energyAverage = getAverage(negotiations.map((item) => Number(item.energyLevel) || 0))

  const style =
    needAverage > 3.5
      ? 'You negotiate with urgency when stakes are high, which can create strong energy but also leakage.'
      : 'You tend to enter negotiations composed and analytical, building a picture before you move.'

  const strengths = [
    'Context gathering before commitment',
    strongestType ? `Strongest performance in ${strongestType.toLowerCase()} negotiations` : 'Disciplined pattern spotting',
    'Clear reflection after the fact',
  ]

  const blindSpots = [
    needAverage > 3.5 ? 'Need pressure may telegraph urgency' : 'May wait too long to press advantage',
    weakestType ? `Results lag in ${weakestType.toLowerCase()} negotiations` : 'Could sharpen BATNA framing',
    'More explicit anchoring would improve value capture',
  ]

  const closestNegotiator = needAverage > 3.5 ? 'Chris Voss' : 'Roger Fisher'
  const signatureMoves = [
    'Arrives with context and contingencies',
    'Protects the relationship while probing constraints',
    strongestType ? `Shows unusual confidence in ${strongestType.toLowerCase()} settings` : 'Builds leverage by preparing options',
  ]
  const optimalEmotionalState =
    energyAverage >= 3.5
      ? 'Calm but assertive, with enough energy to press when the signal appears'
      : 'Calm, deliberate, and patient enough to diagnose before moving'

  return {
    naturalStyle: style,
    strengths,
    blindSpots,
    tendencies: [
      `Most common entry mood: ${mostUsedMood ?? 'calm'}`,
      'Balances relationship and leverage considerations',
      'Benefits from stronger first anchors',
    ],
    closestNegotiator,
    studyRecommendations: ['Chris Voss', 'Roger Fisher', 'Deepak Malhotra'],
    bookRecommendations: ['Getting to Yes', 'Never Split the Difference', 'Negotiation Genius'],
    focusSkill:
      weakestType
        ? `Improve performance in ${weakestType.toLowerCase()} negotiations by strengthening alternatives and early anchors`
        : 'Strengthen early anchoring while keeping the relationship intact',
    signatureMoves,
    optimalEmotionalState,
    aiFullProfile: '',
    totalNegotiations: negotiations.length,
    winRate: getWinRate(negotiations),
    avgSatisfaction: getAvgSatisfaction(negotiations),
    lastProfileUpdate: new Date().toISOString(),
  }
}

export function getRelationshipHealth(counterparty, negotiations = []) {
  const history = negotiations.filter((item) => item.counterparty?.profileId === counterparty.id)
  const scoreBase =
    counterparty.relationshipEquity === 'positive' ? 82 : counterparty.relationshipEquity === 'neutral' ? 61 : 38

  return clamp(scoreBase + history.length * 2, 10, 98)
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function summarizeForProfile(negotiations = []) {
  return negotiations
    .slice(-12)
    .map(
      (item) =>
        `${item.title} | ${item.type} | ${item.status} | satisfaction ${item.outcomeSatisfaction || 'n/a'} | lesson: ${
          item.lessonsLearned || 'none logged'
        }`,
    )
    .join('\n')
}

export function getUpcomingNegotiations(negotiations = []) {
  return negotiations
    .filter((item) => item.upcomingDate || item.tags?.some((tag) => tag.startsWith('date:')))
    .map((item) => {
      const raw = item.upcomingDate || item.tags.find((tag) => tag.startsWith('date:'))?.replace('date:', '')
      return { ...item, upcomingDate: raw }
    })
    .sort((a, b) => new Date(a.upcomingDate) - new Date(b.upcomingDate))
    .slice(0, 4)
}

export function getCounterpartyList(negotiations = []) {
  return Array.from(new Set(negotiations.map((item) => item.counterparty?.name).filter(Boolean))).sort()
}

export function getDateRangeMatch(value, range) {
  if (range === 'all' || !value) return true
  const target = new Date(value).getTime()
  const now = Date.now()
  const windows = {
    '30d': 30 * 86400000,
    '90d': 90 * 86400000,
    '1y': 365 * 86400000,
  }

  return now - target <= (windows[range] ?? Infinity)
}

export function getRelationshipTimeline(counterparty, negotiations = []) {
  return negotiations
    .filter((item) => item.counterparty?.profileId === counterparty.id)
    .slice()
    .sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt))
    .map((item) => ({
      date: formatShortDate(item.updatedAt),
      title: item.title,
      outcome: item.outcome || item.status,
      equity: counterparty.relationshipEquity,
      satisfaction: item.outcomeSatisfaction || 0,
    }))
}

export function getNotableMilestones(negotiations = []) {
  if (!negotiations.length) return []

  const ordered = negotiations.slice().sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  const best = negotiations
    .filter((item) => Number(item.outcomeSatisfaction) > 0)
    .slice()
    .sort((a, b) => Number(b.outcomeSatisfaction) - Number(a.outcomeSatisfaction))[0]
  const biggestLesson = negotiations.find((item) => item.lessonsLearned)?.lessonsLearned

  return [
    `First logged negotiation: ${ordered[0]?.title || 'n/a'}`,
    best ? `Best outcome: ${best.title} (${best.outcomeSatisfaction}/10 satisfaction)` : 'Best outcome will appear once you score negotiations.',
    biggestLesson ? `Biggest lesson: ${biggestLesson}` : 'Biggest lesson will appear once you write one down.',
  ]
}

export function getRelationshipBriefFallback(counterparty, negotiations = []) {
  const history = negotiations.filter((item) => item.counterparty?.profileId === counterparty.id)
  const leverage = history.length >= 2 ? 'There is usable history here, which means pattern memory is leverage.' : 'This relationship is still lightly mapped, so observation matters more than assumptions.'

  return `State of relationship: ${counterparty.relationshipEquity}.\n\n${leverage}\n\nWhat works with ${counterparty.name}: ${counterparty.whatWorked || 'Stay calm, ask for specifics, and avoid over-explaining.'}\n\nWhat to avoid: ${counterparty.whatFailed || 'Do not rush, assume intent, or make untraded concessions.'}`
}

export function getJournalMonthlySummaryFallback(entries = []) {
  if (!entries.length) return 'No journal entries yet for this month.'

  const themes = getMostFrequent(entries.map((item) => item.type))
  return `This month you captured ${entries.length} journal entries. Your dominant reflection mode was ${titleCase(themes || 'reflection')}. The repeated opportunity is to turn insight into a preplanned move before the next negotiation starts.`
}

export function estimatePatternFlags(negotiations = [], counterparties = []) {
  const flags = []
  const highNeedCount = negotiations.filter((item) => Number(item.needLevel) >= 4).length
  const lowSatisfaction = negotiations.filter((item) => Number(item.outcomeSatisfaction) > 0 && Number(item.outcomeSatisfaction) <= 5)
  const relationshipsAtRisk = counterparties.filter((item) => item.relationshipEquity === 'negative')

  if (highNeedCount >= 3) flags.push('High-need entries are recurring. Protect leverage by strengthening BATNAs before live conversations.')
  if (lowSatisfaction.length >= 2) flags.push('Several outcomes feel acceptable but not strong. You may be settling without fully testing the zone.')
  if (relationshipsAtRisk.length) flags.push('Some counterparties are trending negative. A repair conversation may preserve future leverage.')

  return flags.length ? flags : ['Your data set is still early. Log more negotiations to surface durable patterns.']
}
