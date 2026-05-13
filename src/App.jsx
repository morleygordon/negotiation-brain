import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { BrainStoreProvider } from './hooks/useBrainStore'
import { LoadingPulse } from './components/ui/LoadingPulse'

const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })))
const NewNegotiation = lazy(() => import('./pages/NewNegotiation').then((module) => ({ default: module.NewNegotiation })))
const NegotiationDetail = lazy(() =>
  import('./pages/NegotiationDetail').then((module) => ({ default: module.NegotiationDetail })),
)
const NegotiationVault = lazy(() =>
  import('./pages/NegotiationVault').then((module) => ({ default: module.NegotiationVault })),
)
const CounterpartyCRM = lazy(() =>
  import('./pages/CounterpartyCRM').then((module) => ({ default: module.CounterpartyCRM })),
)
const CounterpartyDetail = lazy(() =>
  import('./pages/CounterpartyDetail').then((module) => ({ default: module.CounterpartyDetail })),
)
const TrainingGames = lazy(() =>
  import('./pages/TrainingGames').then((module) => ({ default: module.TrainingGames })),
)
const GamePlay = lazy(() => import('./pages/GamePlay').then((module) => ({ default: module.GamePlay })))
const MyProfile = lazy(() => import('./pages/MyProfile').then((module) => ({ default: module.MyProfile })))
const PrepRoom = lazy(() => import('./pages/PrepRoom').then((module) => ({ default: module.PrepRoom })))
const Journal = lazy(() => import('./pages/Journal').then((module) => ({ default: module.Journal })))
const Analytics = lazy(() => import('./pages/Analytics').then((module) => ({ default: module.Analytics })))

function App() {
  return (
    <BrainStoreProvider>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[var(--nb-bg)] p-6">
            <div className="mx-auto max-w-3xl pt-20">
              <LoadingPulse label="Opening the war room..." />
            </div>
          </div>
        }
      >
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/new" element={<NewNegotiation />} />
            <Route path="/negotiation/:id" element={<NegotiationDetail />} />
            <Route path="/vault" element={<NegotiationVault />} />
            <Route path="/counterparties" element={<CounterpartyCRM />} />
            <Route path="/counterparties/:id" element={<CounterpartyDetail />} />
            <Route path="/train" element={<TrainingGames />} />
            <Route path="/train/:gameId" element={<GamePlay />} />
            <Route path="/profile" element={<MyProfile />} />
            <Route path="/prep/:id" element={<PrepRoom />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrainStoreProvider>
  )
}

export default App
