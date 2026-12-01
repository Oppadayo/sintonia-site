import { Compass, Heart, House, Library, Pause, Play, Plus, Repeat, Shuffle, SkipBack, SkipForward, Volume2 } from 'lucide-react'
import { Bar, Roll, Stage, Window, type Act } from '../kit'
import './demo.css'

// Sintonia, dark, as the app ships. A hero under the page's copy.
//
// Story (plays once, about 4.5s, then holds): a playlist is open and
// "Maré baixa" is playing (its row is current, the player bar shows it).
// The cursor presses play on "Luz de neon" two rows down: the current row
// moves, the player bar crossfades art, title and artist, and the progress
// starts again. Then the cursor likes it from its row: the heart fills in
// the row and in the player bar together, the one change landing in two
// places. The result holds; a Replay button on the page restarts it.
//
// Real strings: the playlist title, the two songs and their artists, their
// times, the two buttons of the header. Everything else is a bar or a sleeve.
// Icons: lucide, the app's own icon pack (src/components uses it).

type Id = 'a' | 'b'
type S = { playing: Id; liked: boolean; elapsed: number }

const initial: S = { playing: 'a', liked: false, elapsed: 47 }
const poster: S = { playing: 'b', liked: true, elapsed: 3 }

const SONGS: Record<Id, { title: string; artist: string; art: number; dur: number }> = {
  a: { title: 'Maré baixa', artist: 'Lia Moreno', art: 2, dur: 196 },
  b: { title: 'Luz de neon', artist: 'Os Vales', art: 4, dur: 168 },
}

const ROWS: { id?: Id; art: number; t: number; ar: number }[] = [
  { id: 'a', art: 2, t: 0, ar: 0 },
  { art: 3, t: 92, ar: 58 },
  { id: 'b', art: 4, t: 0, ar: 0 },
  { art: 1, t: 110, ar: 64 },
  { art: 5, t: 84, ar: 50 },
]

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

async function script(a: Act<S>) {
  // The song keeps playing under the cursor; the ticker stops with the story
  let live = true
  ;(async () => {
    try {
      while (live) {
        await a.wait(1000)
        if (live) a.put((s) => ({ elapsed: s.elapsed + 1 }))
      }
    } catch {
      /* stopped */
    }
  })()

  await a.wait(700)

  a.mark('play')
  await a.move({ at: 'art-b', x: 0.62, y: 0.7 })
  await a.wait(220)
  await a.click()
  await a.set({ playing: 'b', elapsed: 0 })
  await a.wait(900)

  a.mark('like')
  await a.move({ at: 'like-b', x: 0.78, y: 0.72 })
  await a.wait(200)
  await a.click()
  await a.set({ liked: true })
  await a.wait(1400)

  // Off the row to empty surface, so the heart reads uncovered
  await a.move({ at: 'rest', x: 0.5, y: 0.5 })
  live = false
}

function Art({ n, className = '' }: { n: number; className?: string }) {
  return <span className={`stn-art stn-art--${n} ${className}`} />
}

function Logo() {
  // The app's own mark (src/components/layout/Logo.tsx): a disc with a sound wave
  return (
    <span className="stn-logo">
      <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="var(--stn-accent)" />
        <path d="M7 17c2-5 4-5 6 0s4 5 6 0 4-5 6 0" fill="none" stroke="var(--stn-accent-ink)" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className="stn-logo__name">Sintonia</span>
    </span>
  )
}

export default function SintoniaDemo() {
  return (
    <Stage<S>
      width={1080}
      height={540}
      compact={{ below: 665, width: 358, height: 320 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      fill
      theme="dark"
      accent="#ffb547"
      cursor={{ at: { wide: { at: 'rest', x: 0.3, y: 0.2 }, compact: { at: 'rest', x: 0.3, y: 0.2 } }, style: 'real' }}
      className="stn"
    >
      {(s, _rect, layout) => {
        const compact = layout === 'compact'
        const song = SONGS[s.playing]
        return (
          <Window className="stn-win" data-layout={layout}>
            <div className="stn-shell">
              {!compact && (
                <aside className="stn-side">
                  <Logo />
                  <nav className="stn-nav">
                    {[House, Compass, Library].map((I, i) => (
                      <span key={i} className="stn-nav__item" data-active={i === 2 || undefined}>
                        <I size={16} strokeWidth={2} />
                        <Bar w={[44, 58, 62][i]} h={6} tone={i === 2 ? 5 : 3} />
                      </span>
                    ))}
                  </nav>
                  <span className="stn-new">
                    <Plus size={16} strokeWidth={2} />
                    <Bar w={74} h={6} tone={4} />
                  </span>
                  <div className="stn-lists">
                    {[[96, 40], [70, 46], [84, 36], [62, 44]].map(([t, m], i) => (
                      <span key={i} className="stn-list" data-active={i === 1 || undefined}>
                        <Bar w={t} h={6} tone={i === 1 ? 5 : 3} />
                        <Bar w={m} h={5} tone={2} />
                      </span>
                    ))}
                  </div>
                </aside>
              )}

              <main className="stn-main">
                <header className="stn-head">
                  <span className="stn-mosaic" aria-hidden>
                    <Art n={2} />
                    <Art n={3} />
                    <Art n={4} />
                    <Art n={1} />
                  </span>
                  <span className="stn-info">
                    <Bar w={46} h={6} tone={3} />
                    <span className="stn-title">Para a estrada</span>
                    <Bar w={compact ? 80 : 120} h={6} tone={2} />
                    <span className="stn-actions">
                      <span className="stn-btn stn-btn--primary">
                        <Play size={14} strokeWidth={0} fill="currentColor" />
                        Tocar
                      </span>
                      {!compact && (
                        <span className="stn-btn">
                          <Shuffle size={14} strokeWidth={2} />
                          Aleatório
                        </span>
                      )}
                    </span>
                  </span>
                </header>

                <div className="stn-rows">
                  {(compact ? [ROWS[0], ROWS[2], ROWS[1], ROWS[3]] : ROWS).map((r, i) => {
                    const real = r.id ? SONGS[r.id] : null
                    const current = r.id === s.playing
                    const liked = r.id === 'b' && s.liked
                    return (
                      <div
                        key={i}
                        className="stn-row"
                        data-target={r.id ? `row-${r.id}` : undefined}
                        data-current={current || undefined}
                      >
                        <span className="stn-row__art" data-target={r.id ? `art-${r.id}` : undefined}>
                          <Art n={r.art} className="stn-art--row" />
                          {/* Both glyphs stay mounted and crossfade in one cell */}
                          <span className="stn-row__play">
                            <Play size={14} strokeWidth={0} fill="currentColor" className="stn-glyph" data-on={!current || undefined} />
                            <Pause size={14} strokeWidth={0} fill="currentColor" className="stn-glyph stn-glyph--pause" data-on={current || undefined} />
                          </span>
                        </span>
                        {real ? (
                          <span className="stn-row__text">
                            <span className="stn-row__title">{real.title}</span>
                            <span className="stn-row__artist">{real.artist}</span>
                          </span>
                        ) : (
                          <span className="stn-row__text stn-row__text--bars">
                            <Bar w={r.t} h={6} tone={4} />
                            <Bar w={r.ar} h={5} tone={2} />
                          </span>
                        )}
                        <span className="stn-like" data-target={r.id ? `like-${r.id}` : undefined} data-on={liked || undefined}>
                          <Heart size={16} strokeWidth={2} fill={liked ? 'currentColor' : 'none'} />
                        </span>
                        <span className="stn-row__time">{real ? fmt(real.dur) : <Bar w={26} h={5} tone={2} />}</span>
                      </div>
                    )
                  })}
                </div>
                <span className="stn-rest" data-target="rest" />
              </main>
            </div>

            <footer className="stn-player">
              <span className="stn-progress">
                <span className="stn-progress__fill" key={s.playing} style={{ transform: `scaleX(${s.elapsed / song.dur})` }} />
              </span>

              {!compact && (
                <span className="stn-controls">
                  <SkipBack size={16} strokeWidth={0} fill="currentColor" />
                  <span className="stn-playbtn">
                    <Pause size={16} strokeWidth={0} fill="currentColor" />
                  </span>
                  <SkipForward size={16} strokeWidth={0} fill="currentColor" />
                  <span className="stn-time">
                    <span>{fmt(s.elapsed)}</span>/<Roll>{fmt(song.dur)}</Roll>
                  </span>
                </span>
              )}

              <span className="stn-now">
                <span className="stn-now__art">
                  {(['a', 'b'] as Id[]).map((id) => (
                    <Art key={id} n={SONGS[id].art} className={`stn-art--now${s.playing === id ? ' is-on' : ''}`} />
                  ))}
                </span>
                <span className="stn-now__text">
                  <Roll className="stn-now__title">{song.title}</Roll>
                  <Roll className="stn-now__artist" delay={60}>{song.artist}</Roll>
                </span>
                <span className="stn-like stn-like--player" data-on={(s.playing === 'b' && s.liked) || undefined}>
                  <Heart size={16} strokeWidth={2} fill={s.playing === 'b' && s.liked ? 'currentColor' : 'none'} />
                </span>
              </span>

              {!compact && (
                <span className="stn-extras">
                  <Repeat size={16} strokeWidth={2} />
                  <Shuffle size={16} strokeWidth={2} />
                  <Volume2 size={16} strokeWidth={2} />
                  <span className="stn-volume">
                    <span />
                  </span>
                </span>
              )}
            </footer>
          </Window>
        )
      }}
    </Stage>
  )
}
