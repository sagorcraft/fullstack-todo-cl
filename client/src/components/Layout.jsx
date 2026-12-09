// Sparkle positions (% of the banner) and delays, so they twinkle out of sync
const SPARKLES = [
  { top: 22, left: 12, delay: 0 },
  { top: 64, left: 24, delay: 1.6 },
  { top: 30, left: 41, delay: 3.1 },
  { top: 78, left: 58, delay: 0.8 },
  { top: 18, left: 72, delay: 2.4 },
  { top: 55, left: 86, delay: 1.2 },
  { top: 40, left: 94, delay: 3.6 },
];

// Calm bubbles drifting up from the water. left = % of the banner, size in px,
// dur/delay in seconds (negative delay = already mid-way when the page opens).
// Kept to the far left/right and kept faint so they never distract from the form.
const BUBBLES = [
  { left: 4, size: 18, dur: 18, delay: -3, tick: true },
  { left: 12, size: 10, dur: 22, delay: -11 },
  { left: 21, size: 24, dur: 26, delay: -17, tick: true },
  { left: 33, size: 12, dur: 20, delay: -6 },
  { left: 47, size: 16, dur: 24, delay: -14 },
  { left: 61, size: 12, dur: 21, delay: -9 },
  { left: 72, size: 22, dur: 27, delay: -20, tick: true },
  { left: 83, size: 10, dur: 19, delay: -1 },
  { left: 92, size: 18, dur: 23, delay: -12 },
];

// One wave shape reused for every layer; each layer is shifted, faded and
// moves at its own speed. Back layers and the front layer are separate SVGs
// so the bubbles can drift between them.
function WaveLayers({ layers, className }) {
  return (
    <svg
      className={`waves ${className}`}
      viewBox="0 24 150 28"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <path
          id={`wave-${className}`}
          d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v44h-352z"
        />
      </defs>
      <g className="wave-layers">
        {layers.map((l) => (
          <use key={l.n} href={`#wave-${className}`} x="48" y={l.y} className={`wave-${l.n}`} />
        ))}
      </g>
    </svg>
  );
}

// Animated gradient banner behind the top of the page + centered content column
export default function Layout({ children }) {
  return (
    <div className="page">
      <div className="hero" aria-hidden="true">
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />
        {SPARKLES.map((s, i) => (
          <span
            key={i}
            className="sparkle"
            style={{ top: `${s.top}%`, left: `${s.left}%`, animationDelay: `${s.delay}s` }}
          />
        ))}

        <WaveLayers
          className="waves-back"
          layers={[
            { n: 1, y: 0 },
            { n: 2, y: 3 },
            { n: 3, y: 5 },
          ]}
        />

        <div className="bubbles">
          {BUBBLES.map((b, i) => (
            <span
              key={i}
              className={`bubble ${b.tick ? 'tick' : ''}`}
              style={{
                left: `${b.left}%`,
                width: b.size,
                height: b.size,
                animationDuration: `${b.dur}s`,
                animationDelay: `${b.delay}s`,
              }}
            />
          ))}
        </div>

        <WaveLayers className="waves-front" layers={[{ n: 4, y: 7 }]} />
      </div>
      <main className="container">{children}</main>
    </div>
  );
}
