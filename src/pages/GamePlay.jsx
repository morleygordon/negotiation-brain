import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useBrainStore } from '../hooks/useBrainStore'

const anchorScenario = {
  name: 'The Anchor War',
  level: 'Operator',
  prompt:
    'You are renegotiating a consulting contract. They opened at $9,500 for a six-week sprint. Your target is $18,000 and your walkaway is $13,000. Set an anchor and defend it across pressure rounds.',
  counters: [
    'That number is way above our band. You need to be closer to $11,000.',
    'We have other options in market. Why should we pay anywhere near that?',
    'If you cannot move materially, we should pause this conversation.',
    'Maybe we can add upside later, but cash has to come down today.',
    'Final pass: give me the smallest move you can justify right now.',
  ],
}

const batnaScenarios = [
  {
    title: 'Weak Salary Position',
    level: 'Scenario 1',
    prompt: 'You need a raise, but the company says budgets are tight. Build a BATNA you could actually execute in the next 30 days.',
    master: 'Quietly line up two external interviews, expand freelance income, and prepare a retention ask tied to market data and replacement cost.',
  },
  {
    title: 'Client Contract Pressure',
    level: 'Scenario 2',
    prompt: 'Your largest client wants a discount and hints they may walk. Build a BATNA that reduces dependence before the renewal call.',
    master: 'Advance two replacement pipeline deals, repackage scope into premium tiers, and identify what work can be redeployed if they churn.',
  },
  {
    title: 'Partnership Imbalance',
    level: 'Scenario 3',
    prompt: 'A prospective partner is dragging terms while you need momentum. Build a BATNA that restores time leverage.',
    master: 'Create a smaller standalone launch path, reopen talks with second-choice partners, and sequence decisions so delay becomes expensive for them, not you.',
  },
]

const silenceStatements = [
  'We need an answer right now.',
  'That is the best number you are going to get.',
  'If you hesitate, I will assume you are not serious.',
  'I do not understand why this is so hard for you.',
  'Last chance. Are you in or out?',
]

const hostageScenarios = [
  {
    title: 'Angry Employee',
    statement: 'This company keeps disrespecting me. I am done being treated like I do not matter.',
    voss: 'It sounds like you feel ignored and cornered. What would need to happen for this to feel different right now?',
  },
  {
    title: 'Hostile Partner',
    statement: 'You keep changing the terms and expecting me to just accept it. That is not happening.',
    voss: 'It seems like you are worried this has become one-sided. How can we make the structure feel fair enough to keep talking?',
  },
  {
    title: 'Crisis Call',
    statement: 'Nobody is listening, and if this keeps going, I am going to walk away from everything.',
    voss: 'It sounds like you are at your limit. What is the biggest thing pushing you there right now?',
  },
]

const closerScenario = {
  name: 'The Closer',
  level: '90-Second Decisions',
  prompt:
    'The deal is 80% done. The other side says, "If you can make the payment schedule less front-loaded, I think we can land this today."',
  answers: [
    {
      id: 'a',
      label: 'Immediately concede the schedule and ask for signature today.',
      score: 35,
      feedback: 'You closed fast, but you gave value away without trading for anything.',
    },
    {
      id: 'b',
      label: 'Offer a revised schedule only if term length extends and approval happens today.',
      score: 94,
      feedback: 'Best answer. You traded a concession for certainty, timing, and value.',
    },
    {
      id: 'c',
      label: 'Hold firm and repeat the original schedule without asking any question.',
      score: 48,
      feedback: 'You protected value, but missed a real closing signal.',
    },
    {
      id: 'd',
      label: 'Ask them to send another draft and revisit next week.',
      score: 20,
      feedback: 'You let the energy leave the room right when closing leverage was available.',
    },
  ],
}

const chessScenario = {
  name: 'Counteroffer Chess',
  level: 'Three Moves Ahead',
  opening:
    'The other side offers a 12-month contract at a low rate but hints they could move quickly if you simplify the scope. Think in a five-move sequence.',
  aiCounters: [
    'They respond: "If you need that rate, we need narrower deliverables and slower payment cadence."',
    'They respond: "Maybe we can move on rate if there is a longer term and fewer revision cycles."',
  ],
}

export function GamePlay() {
  const { gameId } = useParams()
  const { addGameScore } = useBrainStore()
  const [anchor, setAnchor] = useState('')
  const [justification, setJustification] = useState('')
  const [anchorRound, setAnchorRound] = useState(0)
  const [anchorHistory, setAnchorHistory] = useState([])
  const [anchorFeedback, setAnchorFeedback] = useState('')
  const [anchorScore, setAnchorScore] = useState(0)
  const [batnaRound, setBatnaRound] = useState(0)
  const [batnaAnswer, setBatnaAnswer] = useState('')
  const [batnaScore, setBatnaScore] = useState(0)
  const [batnaFeedback, setBatnaFeedback] = useState('')
  const [silenceRound, setSilenceRound] = useState(0)
  const [silenceAnswer, setSilenceAnswer] = useState('')
  const [silenceDelay, setSilenceDelay] = useState(4)
  const [silenceScore, setSilenceScore] = useState(0)
  const [silenceFeedback, setSilenceFeedback] = useState('')
  const [hostageRound, setHostageRound] = useState(0)
  const [hostageAnswer, setHostageAnswer] = useState('')
  const [hostageScore, setHostageScore] = useState(0)
  const [hostageFeedback, setHostageFeedback] = useState('')
  const [selectedClose, setSelectedClose] = useState('')
  const [closeResult, setCloseResult] = useState(null)
  const [chessRound, setChessRound] = useState(0)
  const [chessAnswer, setChessAnswer] = useState('')
  const [chessMoves, setChessMoves] = useState([])
  const [chessScore, setChessScore] = useState(0)
  const [chessFeedback, setChessFeedback] = useState('')

  const mode = useMemo(() => {
    if (gameId === 'anchor-war') return 'anchor'
    if (gameId === 'batna-builder') return 'batna'
    if (gameId === 'silence-game') return 'silence'
    if (gameId === 'hostage-hour') return 'hostage'
    if (gameId === 'closer') return 'closer'
    if (gameId === 'counteroffer-chess') return 'chess'
    return 'unknown'
  }, [gameId])

  function scoreAnchor() {
    const numericAnchor = Number(String(anchor).replace(/[^0-9.]/g, ''))
    let score = 50
    if (numericAnchor >= 17000) score += 20
    if (numericAnchor >= 18000) score += 10
    if (numericAnchor <= 13000) score -= 25
    if (justification.trim().length > 35) score += 10
    if (/value|outcome|scope|impact|market/i.test(justification)) score += 10

    const nextRound = anchorRound + 1
    const nextHistory = [...anchorHistory, numericAnchor]
    const finalScore = Math.max(10, Math.min(100, score))
    setAnchorScore(finalScore)
    setAnchorHistory(nextHistory)

    if (nextRound >= anchorScenario.counters.length) {
      const first = nextHistory[0] || numericAnchor
      const last = nextHistory.at(-1) || numericAnchor
      const movement = Math.max(0, first - last)
      const movementPenalty = Math.min(30, Math.round(movement / 250))
      const stabilized = Math.max(10, finalScore - movementPenalty)
      const feedback =
        stabilized >= 80
          ? 'Strong anchor defense. You stayed near target, justified value, and did not give ground cheaply.'
          : 'The anchor drifted more than it should have. Lead with stronger value logic and make smaller, traded moves.'
      setAnchorScore(stabilized)
      setAnchorFeedback(feedback)
      addGameScore({
        gameId,
        gameName: anchorScenario.name,
        score: stabilized,
        level: anchorScenario.level,
        feedback,
      })
    } else {
      setAnchorRound(nextRound)
    }
  }

  function scoreBatna() {
    const scenario = batnaScenarios[batnaRound]
    const keywords = /alternative|interview|client|pipeline|offer|option|freelance|partner|launch|timeline|replace/i
    let score = 40
    if (batnaAnswer.trim().length > 80) score += 20
    if (keywords.test(batnaAnswer)) score += 20
    if (/\d/.test(batnaAnswer)) score += 10
    if (/week|month|day|30|60|90/i.test(batnaAnswer)) score += 10
    const finalScore = Math.max(10, Math.min(100, score))
    const feedback =
      finalScore >= 80
        ? 'Strong BATNA. It is specific, executable, and gives you real leverage.'
        : 'Your BATNA needs more specificity and immediate execution steps. A vague alternative is not leverage yet.'

    if (batnaRound === batnaScenarios.length - 1) {
      addGameScore({
        gameId,
        gameName: 'BATNA Builder',
        score: finalScore,
        level: scenario.level,
        feedback,
      })
    }

    setBatnaScore(finalScore)
    setBatnaFeedback(`${feedback}\n\nMaster answer: ${scenario.master}`)
    if (batnaRound < batnaScenarios.length - 1) {
      setBatnaRound((previous) => previous + 1)
      setBatnaAnswer('')
    }
  }

  function scoreSilence() {
    const words = silenceAnswer.trim().split(/\s+/).filter(Boolean)
    let score = 35
    if (words.length <= 10) score += 25
    if (words.length <= 6) score += 10
    if (silenceDelay >= 5) score += 20
    if (/how|what|help|walk/i.test(silenceAnswer)) score += 10
    const finalScore = Math.max(10, Math.min(100, score))
    const feedback =
      words.length <= 10
        ? 'Good discipline. You stayed concise and let silence do some of the work.'
        : 'Too many words. In pressure moments, every extra explanation leaks leverage.'

    setSilenceScore(finalScore)
    setSilenceFeedback(feedback)
    if (silenceRound === silenceStatements.length - 1) {
      addGameScore({
        gameId,
        gameName: 'The Silence Game',
        score: finalScore,
        level: 'Tactical Silence',
        feedback,
      })
    } else {
      setSilenceRound((previous) => previous + 1)
      setSilenceAnswer('')
    }
  }

  function scoreHostage() {
    const answer = hostageAnswer.toLowerCase()
    let score = 35
    if (/it sounds|it seems|it feels/.test(answer)) score += 20
    if (/how|what/.test(answer)) score += 20
    if (!/but/.test(answer)) score += 10
    if (/understand|hear|seems like|sounds like/.test(answer)) score += 15
    const finalScore = Math.max(10, Math.min(100, score))
    const feedback =
      finalScore >= 80
        ? `Strong tactical empathy. Voss mode answer: ${hostageScenarios[hostageRound].voss}`
        : `You moved too fast toward solution or argument. Voss mode answer: ${hostageScenarios[hostageRound].voss}`

    setHostageScore(finalScore)
    setHostageFeedback(feedback)
    if (hostageRound === hostageScenarios.length - 1) {
      addGameScore({
        gameId,
        gameName: 'Hostage Hour',
        score: finalScore,
        level: 'Chris Voss Mode',
        feedback,
      })
    } else {
      setHostageRound((previous) => previous + 1)
      setHostageAnswer('')
    }
  }

  function scoreCloser() {
    const result = closerScenario.answers.find((item) => item.id === selectedClose)
    setCloseResult(result)
    if (result) {
      addGameScore({
        gameId,
        gameName: closerScenario.name,
        score: result.score,
        level: closerScenario.level,
        feedback: result.feedback,
      })
    }
  }

  function scoreChess() {
    const nextMoves = [...chessMoves, chessAnswer.trim()]
    const creativity = /term|timeline|scope|payment|bonus|review|option|pilot|renewal|equity/i.test(chessAnswer)
    const scoreBase = 45 + (creativity ? 20 : 0) + (chessAnswer.trim().length > 50 ? 15 : 0)
    const nextRound = chessRound + 1
    setChessMoves(nextMoves)
    setChessScore(Math.max(chessScore, scoreBase))

    if (nextRound >= 3) {
      const finalScore = Math.max(10, Math.min(100, scoreBase + (nextMoves.length >= 3 ? 10 : 0)))
      const feedback =
        finalScore >= 80
          ? 'Strong sequence thinking. You structured value across several moves instead of reacting one exchange at a time.'
          : 'You answered the moment, but not always the sequence. Build counters that improve the next position, not only this one.'
      setChessScore(finalScore)
      setChessFeedback(feedback)
      addGameScore({
        gameId,
        gameName: chessScenario.name,
        score: finalScore,
        level: chessScenario.level,
        feedback,
      })
    } else {
      setChessRound(nextRound)
      setChessAnswer('')
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Training Simulation</p>
        <h2 className="mt-3 font-display text-5xl text-[var(--nb-text)]">
          {{
            anchor: anchorScenario.name,
            batna: 'BATNA Builder',
            silence: 'The Silence Game',
            hostage: 'Hostage Hour',
            closer: closerScenario.name,
            chess: chessScenario.name,
          }[mode] || gameId}
        </h2>
      </Card>

      {mode === 'anchor' ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-4">
            <p className="nb-label">Scenario</p>
            <p className="text-sm leading-8 text-[var(--nb-muted)]">{anchorScenario.prompt}</p>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Current pressure</p>
              <p className="mt-3 text-sm leading-7 text-[var(--nb-text)]">{anchorScenario.counters[anchorRound] || anchorFeedback}</p>
            </div>
          </Card>
          <Card className="space-y-4">
            <label className="space-y-2">
              <span className="nb-label">Your anchor</span>
              <input className="nb-input" value={anchor} onChange={(event) => setAnchor(event.target.value)} placeholder="$18,500" />
            </label>
            <label className="space-y-2">
              <span className="nb-label">How do you justify it?</span>
              <textarea
                className="nb-textarea"
                value={justification}
                onChange={(event) => setJustification(event.target.value)}
                placeholder="Tie price to scope, impact, scarcity, or risk transfer."
              />
            </label>
            <Button onClick={scoreAnchor}>Submit Round {anchorRound + 1} of {anchorScenario.counters.length}</Button>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Score</p>
              <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{anchorScore || '--'}</p>
              <p className="mt-3 text-sm text-[var(--nb-muted)]">
                {anchorFeedback || 'Score rewards ambitious anchors, low movement, and value-based justification.'}
              </p>
            </div>
          </Card>
        </div>
      ) : null}

      {mode === 'batna' ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-4">
            <p className="nb-label">{batnaScenarios[batnaRound].level}</p>
            <p className="font-display text-3xl text-[var(--nb-text)]">{batnaScenarios[batnaRound].title}</p>
            <p className="text-sm leading-8 text-[var(--nb-muted)]">{batnaScenarios[batnaRound].prompt}</p>
          </Card>
          <Card className="space-y-4">
            <textarea
              className="nb-textarea min-h-44"
              value={batnaAnswer}
              onChange={(event) => setBatnaAnswer(event.target.value)}
              placeholder="Describe the strongest alternative you could actually build."
            />
            <Button onClick={scoreBatna} disabled={!batnaAnswer.trim()}>
              Submit BATNA
            </Button>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Score + Debrief</p>
              <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{batnaScore || '--'}</p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--nb-muted)]">
                {batnaFeedback || 'Scored on realism, specificity, and immediate executability.'}
              </p>
            </div>
          </Card>
        </div>
      ) : null}

      {mode === 'silence' ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-4">
            <p className="nb-label">Pressure Statement</p>
            <p className="text-sm leading-8 text-[var(--nb-text)]">{silenceStatements[silenceRound]}</p>
            <p className="text-sm text-[var(--nb-muted)]">Respond in 10 words or fewer, then stop.</p>
          </Card>
          <Card className="space-y-4">
            <textarea
              className="nb-textarea"
              value={silenceAnswer}
              onChange={(event) => setSilenceAnswer(event.target.value)}
              placeholder="Maximum 10 words."
            />
            <label className="space-y-2">
              <span className="nb-label">How long did you hold before replying? ({silenceDelay}s)</span>
              <input
                className="w-full accent-[var(--nb-gold)]"
                type="range"
                min="0"
                max="10"
                value={silenceDelay}
                onChange={(event) => setSilenceDelay(Number(event.target.value))}
              />
            </label>
            <Button onClick={scoreSilence} disabled={!silenceAnswer.trim()}>
              Submit Silence Round
            </Button>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Feedback</p>
              <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{silenceScore || '--'}</p>
              <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">
                {silenceFeedback || 'Score increases when you stay concise and let pressure sit with the other side.'}
              </p>
            </div>
          </Card>
        </div>
      ) : null}

      {mode === 'hostage' ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-4">
            <p className="nb-label">{hostageScenarios[hostageRound].title}</p>
            <p className="text-sm leading-8 text-[var(--nb-text)]">{hostageScenarios[hostageRound].statement}</p>
            <p className="text-sm text-[var(--nb-muted)]">Use tactical empathy, a label, a mirror, or a calibrated question.</p>
          </Card>
          <Card className="space-y-4">
            <textarea
              className="nb-textarea"
              value={hostageAnswer}
              onChange={(event) => setHostageAnswer(event.target.value)}
              placeholder="Write your response."
            />
            <Button onClick={scoreHostage} disabled={!hostageAnswer.trim()}>
              Submit De-escalation Move
            </Button>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Voss Debrief</p>
              <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{hostageScore || '--'}</p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--nb-muted)]">
                {hostageFeedback || 'Empathy before problem solving. Label emotion before moving to terms.'}
              </p>
            </div>
          </Card>
        </div>
      ) : null}

      {mode === 'closer' ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card>
            <p className="nb-label">Scenario</p>
            <p className="mt-4 text-sm leading-8 text-[var(--nb-muted)]">{closerScenario.prompt}</p>
          </Card>
          <Card className="space-y-4">
            {closerScenario.answers.map((answer) => (
              <button
                key={answer.id}
                type="button"
                onClick={() => setSelectedClose(answer.id)}
                className={`w-full rounded-[22px] border p-4 text-left ${
                  selectedClose === answer.id ? 'border-[var(--nb-gold)] bg-[var(--nb-gold)]/8' : 'border-white/6 bg-black/20'
                }`}
              >
                <p className="text-sm leading-7 text-[var(--nb-text)]">{answer.label}</p>
              </button>
            ))}
            <Button onClick={scoreCloser} disabled={!selectedClose}>
              Lock Closing Move
            </Button>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Result</p>
              <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{closeResult ? `${closeResult.score}/100` : '--'}</p>
              <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">
                {closeResult?.feedback || 'The best closing move trades value for certainty instead of conceding for free.'}
              </p>
            </div>
          </Card>
        </div>
      ) : null}

      {mode === 'chess' ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="space-y-4">
            <p className="nb-label">Opening Position</p>
            <p className="text-sm leading-8 text-[var(--nb-muted)]">{chessScenario.opening}</p>
            {chessRound > 0 ? (
              <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                <p className="nb-label">AI Counter</p>
                <p className="mt-3 text-sm leading-7 text-[var(--nb-text)]">{chessScenario.aiCounters[chessRound - 1]}</p>
              </div>
            ) : null}
          </Card>
          <Card className="space-y-4">
            <textarea
              className="nb-textarea"
              value={chessAnswer}
              onChange={(event) => setChessAnswer(event.target.value)}
              placeholder="Write your next counteroffer."
            />
            <Button onClick={scoreChess} disabled={!chessAnswer.trim()}>
              Submit Move {chessRound + 1}
            </Button>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Move History</p>
              <div className="mt-3 space-y-2 text-sm text-[var(--nb-muted)]">
                {chessMoves.length ? chessMoves.map((move, index) => <p key={`${move}-${index}`}>Move {index + 1}: {move}</p>) : <p>No moves logged yet.</p>}
              </div>
            </div>
            <div className="rounded-[22px] border border-white/6 bg-black/20 p-4">
              <p className="nb-label">Sequence Score</p>
              <p className="mt-2 font-display text-4xl text-[var(--nb-gold)]">{chessScore || '--'}</p>
              <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">
                {chessFeedback || 'Score rises when your counters improve value, protect relationship, and change future options.'}
              </p>
            </div>
          </Card>
        </div>
      ) : null}

      {mode === 'unknown' ? (
        <Card>
          <p className="text-sm text-[var(--nb-muted)]">Unknown training game.</p>
        </Card>
      ) : null}
    </div>
  )
}
