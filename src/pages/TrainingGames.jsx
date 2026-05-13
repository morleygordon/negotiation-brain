import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { useBrainStore } from '../hooks/useBrainStore'
import { TRAINING_GAMES } from '../utils/helpers'

export function TrainingGames() {
  const { gameScores } = useBrainStore()

  return (
    <div className="space-y-6">
      <Card>
        <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Training Games</p>
        <h2 className="mt-3 font-display text-5xl text-[var(--nb-text)]">Sharpen the Craft</h2>
        <p className="mt-4 max-w-3xl text-sm leading-8 text-[var(--nb-muted)]">
          Use short, high-pressure drills to rehearse anchoring, closing, silence, BATNAs, and multi-move thinking.
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {TRAINING_GAMES.map((game) => (
          <Link key={game.id} to={`/train/${game.id}`}>
            <Card className="h-full transition hover:border-[var(--nb-gold)]/30">
              <div className="flex items-start justify-between gap-4">
                <p className="font-display text-3xl text-[var(--nb-text)]">{game.name}</p>
                <Badge className={game.status === 'live' ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/[0.06] text-[var(--nb-muted)]'}>
                  {game.status}
                </Badge>
              </div>
              <p className="mt-3 text-sm leading-7 text-[var(--nb-muted)]">{game.concept}</p>
              <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[var(--nb-gold)]">{game.level}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--nb-muted)]">Recent Scores</p>
        <div className="mt-4 space-y-3">
          {gameScores.length ? (
            gameScores.slice(0, 6).map((score) => (
              <div key={`${score.gameId}-${score.playedAt}`} className="rounded-[22px] border border-white/6 bg-black/20 p-4">
                <p className="font-medium text-[var(--nb-text)]">{score.gameName}</p>
                <p className="mt-2 text-sm text-[var(--nb-muted)]">
                  {score.score}/100 · {score.level} · {score.feedback}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-[var(--nb-muted)]">No training scores logged yet.</p>
          )}
        </div>
      </Card>
    </div>
  )
}
