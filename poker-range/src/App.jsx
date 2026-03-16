import { useProgress } from './useProgress'
import './App.css'

const RANGES = [
  'AA', 'KK', 'QQ', 'JJ', 'TT',
  'AKs', 'AQs', 'AJs', 'ATs', 'KQs',
  'AKo', 'AQo', '99', '88', '77',
  'AJo', 'KJs', 'QJs', 'JTs', 'T9s',
]

function App() {
  const { userId, progress, loading, error, markLearned, markUnlearned } = useProgress()
  const learnedCount = Object.values(progress).filter(Boolean).length

  return (
    <div className="app">
      <h1>Poker Range Trainer</h1>
      <p className="user-id">User ID: <code>{userId}</code></p>

      {error && <p className="error">Error: {error}</p>}

      <div className="stats">
        <span>{learnedCount} / {RANGES.length} learned</span>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${(learnedCount / RANGES.length) * 100}%` }}
          />
        </div>
      </div>

      {loading ? (
        <p>Loading progress...</p>
      ) : (
        <div className="range-grid">
          {RANGES.map((hand) => {
            const learned = progress[hand] === true
            return (
              <button
                key={hand}
                className={`hand-btn ${learned ? 'learned' : ''}`}
                onClick={() => learned ? markUnlearned(hand) : markLearned(hand)}
              >
                {hand}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default App
