import { UBUNTILS } from '@/lib/work';

// 113 × 11 = 1,243: one mark per finding. The 13 that survived tuning are lit.
const COLS = 113;
const ROWS = 11;
const KEPT = [58, 151, 266, 340, 437, 529, 618, 701, 806, 893, 984, 1077, 1190];

export function NoiseFigure() {
  return (
    <figure data-noise-figure>
      <svg
        viewBox={`0 0 ${COLS} ${ROWS}`}
        role="img"
        aria-label={`${UBUNTILS.before.toLocaleString('en-US')} marks, of which ${UBUNTILS.after} are highlighted`}
        className="block w-full"
      >
        <defs>
          <pattern id="finding" width="1" height="1" patternUnits="userSpaceOnUse">
            <rect x=".3" y=".3" width=".4" height=".4" fill="var(--color-dust)" opacity=".42" />
          </pattern>
        </defs>
        <rect width={COLS} height={ROWS} fill="url(#finding)" />
        {KEPT.map((i) => (
          <rect key={i} x={(i % COLS) + 0.1} y={Math.floor(i / COLS) + 0.1} width=".8" height=".8" fill="var(--color-accent)" />
        ))}
      </svg>
      <figcaption className="mt-5 max-w-[62ch] text-fg-2">
        Findings on a clean Ubuntu VM. The first scan raised {UBUNTILS.before.toLocaleString('en-US')}; after tuning
        in version 2.2, the same scan raises <span className="font-medium text-accent">{UBUNTILS.after}</span>.
      </figcaption>
    </figure>
  );
}
