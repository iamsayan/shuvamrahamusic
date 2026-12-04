/**
 * Decorative guitar-themed SVG art for MusicBackdrop. Drawn with
 * `currentColor`, so callers control colour/opacity via Tailwind text classes.
 */

const round = (n: number) => Math.round(n * 100) / 100;

const polar = (radius: number, deg: number, c = 200) => {
  const rad = (deg * Math.PI) / 180;
  return {
    x: round(c + radius * Math.cos(rad)),
    y: round(c + radius * Math.sin(rad)),
  };
};

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/** Acoustic guitar sound-hole rosette, drawn like a mandala */
export function GuitarRosette({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className={className}
    >
      {/* Outer binding with a ring of ticks */}
      <circle cx="200" cy="200" r="196" />
      {range(96).map((i) => {
        const a = polar(184, i * 3.75);
        const b = polar(194, i * 3.75);
        return <line key={`t${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
      })}
      <circle cx="200" cy="200" r="182" />

      {/* Petal ring */}
      {range(24).map((i) => {
        const p = polar(156, i * 15);
        return (
          <ellipse
            key={`p${i}`}
            cx={p.x}
            cy={p.y}
            rx="9"
            ry="22"
            transform={`rotate(${i * 15 + 90} ${p.x} ${p.y})`}
          />
        );
      })}

      {/* Herringbone-style zig-zag band */}
      <polyline
        points={range(73)
          .map((i) => {
            const p = polar(i % 2 ? 118 : 130, i * 5);
            return `${p.x},${p.y}`;
          })
          .join(' ')}
      />
      <circle cx="200" cy="200" r="134" />
      <circle cx="200" cy="200" r="114" />

      {/* Dot ring */}
      {range(36).map((i) => {
        const p = polar(104, i * 10 + 5);
        return (
          <circle
            key={`d${i}`}
            cx={p.x}
            cy={p.y}
            r="2"
            fill="currentColor"
            stroke="none"
          />
        );
      })}

      {/* Sound hole */}
      <circle cx="200" cy="200" r="94" />
      <circle cx="200" cy="200" r="88" strokeDasharray="2 6" />
    </svg>
  );
}

// Fret spacing follows the guitar "rule of 18": each fret is ~5.6% closer
const FRET_COUNT = 15;
const FRETS = range(FRET_COUNT).reduce<number[]>((acc, i) => {
  const prev = acc[i - 1] ?? 12;
  const gap = 70 * Math.pow(0.944, i);
  acc.push(round(prev + gap));
  return acc;
}, []);
const INLAYS = [3, 5, 7, 9, 15];

/** Vertical guitar fretboard with frets, strings and inlay dots */
export function Fretboard({ className }: { className?: string }) {
  const bottom = FRETS[FRET_COUNT - 1] + 20;
  const fretY = (n: number) => (FRETS[n - 1] + FRETS[n - 2]) / 2;

  return (
    <svg
      viewBox={`0 0 90 ${round(bottom)}`}
      fill="none"
      stroke="currentColor"
      className={className}
    >
      {/* Nut and neck edges */}
      <line x1="5" y1="12" x2="85" y2="12" strokeWidth="4" />
      <line x1="5" y1="12" x2="5" y2={bottom} strokeWidth="1" />
      <line x1="85" y1="12" x2="85" y2={bottom} strokeWidth="1" />

      {/* Frets */}
      {FRETS.map((y) => (
        <line key={y} x1="5" y1={y} x2="85" y2={y} strokeWidth="1.5" />
      ))}

      {/* Strings, thicker towards the low E */}
      {range(6).map((i) => (
        <line
          key={`s${i}`}
          x1={14 + i * 12.4}
          y1="12"
          x2={14 + i * 12.4}
          y2={bottom}
          strokeWidth={round(0.5 + (5 - i) * 0.25)}
        />
      ))}

      {/* Inlay dots, double dot at the 12th fret */}
      {INLAYS.map((n) => (
        <circle
          key={`i${n}`}
          cx="45"
          cy={round(fretY(n))}
          r="4"
          fill="currentColor"
          stroke="none"
        />
      ))}
      <circle
        cx="30"
        cy={round(fretY(12))}
        r="4"
        fill="currentColor"
        stroke="none"
      />
      <circle
        cx="60"
        cy={round(fretY(12))}
        r="4"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}
