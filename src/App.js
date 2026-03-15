import { useState, useCallback } from 'react';
import './App.css';
import { WORDS, CAT_COLORS } from './words';

function useStatus() {
  const [status, setStatus] = useState(() => {
    const saved = localStorage.getItem('toeic-status');
    if (saved) return JSON.parse(saved);
    const init = {};
    WORDS.forEach(w => { init[w.en] = 'unseen'; });
    return init;
  });

  const setWordStatus = useCallback((word, value) => {
    setStatus(prev => {
      const next = { ...prev, [word]: value };
      localStorage.setItem('toeic-status', JSON.stringify(next));
      return next;
    });
  }, []);

  return [status, setWordStatus];
}

// ─── Flashcard Tab ─────────────────────────────────────────────
function FlashTab({ status, setWordStatus }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const w = WORDS[idx];
  const cat = CAT_COLORS[w.cat] || { bg: '#ebebeb', color: '#333' };
  const pct = Math.round((idx / WORDS.length) * 100);

  const flip = () => { if (!flipped) setFlipped(true); };

  const answer = (known) => {
    setWordStatus(w.en, known ? 'known' : 'unknown');
    setFlipped(false);
    setIdx(i => (i + 1) % WORDS.length);
  };

  return (
    <>
      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: pct + '%' }} />
      </div>
      <div className="progress-label">{idx + 1} / {WORDS.length}</div>

      <div className="card-scene" onClick={flip}>
        <div className={`card-3d${flipped ? ' flipped' : ''}`}>
          <div className="card-face front">
            <span className="category-chip" style={{ background: cat.bg, color: cat.color }}>{w.cat}</span>
            <div className="card-word">{w.en}</div>
            <div className="card-phonetic">{w.ph}</div>
            <div className="card-pos">{w.pos}</div>
            <div className="card-tap-hint">クリックして意味を確認</div>
          </div>
          <div className="card-face back">
            <div className="card-meaning">{w.jp}</div>
            <div className="card-example">{w.ex}</div>
          </div>
        </div>
      </div>

      {flipped && (
        <div className="answer-btns">
          <button className="btn-unknown" onClick={() => answer(false)}>もう一度</button>
          <button className="btn-know"    onClick={() => answer(true)}>覚えた</button>
        </div>
      )}
    </>
  );
}

// ─── Quiz Tab ──────────────────────────────────────────────────
function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

function QuizTab({ setWordStatus }) {
  const [quizWords] = useState(() => shuffle(WORDS).slice(0, 10));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState(null);
  const [done, setDone] = useState(false);
  const [opts, setOpts] = useState(() => buildOpts(shuffle(WORDS).slice(0, 10), 0));

  function buildOpts(words, i) {
    const w = words[i];
    const wrongs = WORDS.filter(x => x.en !== w.en);
    return shuffle([w, ...shuffle(wrongs).slice(0, 3)]);
  }

  const select = (opt) => {
    if (answered) return;
    setAnswered(true);
    setSelected(opt);
    const correct = opt.en === quizWords[idx].en;
    if (correct) setScore(s => s + 1);
    setWordStatus(quizWords[idx].en, correct ? 'known' : 'unknown');
  };

  const next = () => {
    if (idx + 1 >= quizWords.length) { setDone(true); return; }
    const newIdx = idx + 1;
    setIdx(newIdx);
    setOpts(buildOpts(quizWords, newIdx));
    setAnswered(false);
    setSelected(null);
  };

  if (done) {
    const pct = Math.round((score / quizWords.length) * 100);
    return (
      <div className="quiz-result">
        <div className="quiz-result-score">{score} / {quizWords.length}</div>
        <div className="quiz-result-label">クイズ完了</div>
        <div className="quiz-result-pct">正答率 {pct}%</div>
        <button className="next-btn" onClick={() => window.location.reload()}>もう一度チャレンジ</button>
      </div>
    );
  }

  const w = quizWords[idx];
  const pct = Math.round((idx / quizWords.length) * 100);
  const correctJp = w.jp;

  return (
    <>
      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: pct + '%' }} />
      </div>
      <div className="progress-label">問 {idx + 1} / {quizWords.length}</div>

      <div className="quiz-question">{w.en}</div>

      <div className="quiz-options">
        {opts.map(opt => {
          let cls = 'quiz-opt';
          if (answered) {
            if (opt.jp === correctJp) cls += ' correct';
            else if (selected?.jp === opt.jp) cls += ' wrong';
          }
          return (
            <button key={opt.en} className={cls} disabled={answered} onClick={() => select(opt)}>
              {opt.jp}
            </button>
          );
        })}
      </div>

      <div className="quiz-feedback" style={{ color: answered ? (selected?.en === w.en ? '#1D9E75' : '#E24B4A') : '#888' }}>
        {answered ? (selected?.en === w.en ? '正解！' : '不正解。正解は緑色の選択肢です。') : ''}
      </div>

      {answered && <button className="next-btn" onClick={next}>次の問題 →</button>}
    </>
  );
}

// ─── Stats Tab ─────────────────────────────────────────────────
function StatsTab({ status }) {
  const known   = WORDS.filter(w => status[w.en] === 'known').length;
  const review  = WORDS.filter(w => status[w.en] === 'unknown').length;
  const unseen  = WORDS.filter(w => status[w.en] === 'unseen').length;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-num">{known}</div><div className="stat-label">習得済み</div></div>
        <div className="stat-card"><div className="stat-num">{review}</div><div className="stat-label">要復習</div></div>
        <div className="stat-card"><div className="stat-num">{unseen}</div><div className="stat-label">未学習</div></div>
      </div>
      <div className="section-title">全単語一覧</div>
      <div className="word-list">
        {WORDS.map(w => (
          <div key={w.en} className="word-row">
            <div className="word-row-left">
              <div className={`dot ${status[w.en] || 'unseen'}`} />
              <span className="word-row-en">{w.en}</span>
            </div>
            <span className="word-row-jp">{w.jp}</span>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── Root ──────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('flash');
  const [status, setWordStatus] = useStatus();

  const known = WORDS.filter(w => status[w.en] === 'known').length;

  return (
    <div className="app">
      <div className="header">
        <h1>TOEIC <span>950+</span> 語彙</h1>
        <div className="score-badge">★ {known} / {WORDS.length} 習得</div>
      </div>

      <div className="tabs">
        {[['flash','フラッシュカード'],['quiz','クイズ'],['stats','単語リスト']].map(([id, label]) => (
          <button key={id} className={`tab${tab === id ? ' active' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'flash' && <FlashTab status={status} setWordStatus={setWordStatus} />}
      {tab === 'quiz'  && <QuizTab  setWordStatus={setWordStatus} />}
      {tab === 'stats' && <StatsTab status={status} />}
    </div>
  );
}
