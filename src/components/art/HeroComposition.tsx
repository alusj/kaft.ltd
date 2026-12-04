import type { CSSProperties, ReactNode } from "react";

/**
 * Hero visual: three blueprint-style panels drawn in code (built environment,
 * digital network, global outlook). Each panel accepts an optional photo —
 * pass real KAFT photography via `images` when it becomes available.
 */
interface HeroCompositionProps {
  images?: { built?: string; network?: string; global?: string };
}

const line = "rgb(255 255 255 / 0.42)";
const faint = "rgb(255 255 255 / 0.14)";

const d = (len: number, delay: number) => ({ "--len": len, "--d": `${delay}s` }) as CSSProperties;

export function HeroComposition({ images = {} }: HeroCompositionProps) {
  return (
    <div className="grid h-full grid-cols-5 grid-rows-2 gap-3" aria-hidden="true">
      <Panel className="col-span-3 row-span-2" caption="Built environment" index="A" image={images.built}>
        <BuiltEnvironment />
      </Panel>
      <Panel className="col-span-2" caption="Digital infrastructure" index="B" image={images.network}>
        <Network />
      </Panel>
      <Panel className="col-span-2" caption="Global outlook" index="C" image={images.global}>
        <Globe />
      </Panel>
    </div>
  );
}

function Panel({ className, caption, index, image, children }: { className: string; caption: string; index: string; image?: string; children: ReactNode }) {
  return (
    <figure
      className={`relative overflow-hidden rounded-[6px] border border-white/10 bg-gradient-to-b from-navy-800 to-navy-900 ${className}`}
    >
      {image ? (
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="eager" decoding="async" />
      ) : (
        <>
          <div className="grid-lines absolute inset-0" />
          <div className="absolute inset-0">{children}</div>
        </>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-navy-950/90 to-transparent px-4 pb-3 pt-8">
        <span className="eyebrow text-[0.62rem] text-white/70">{caption}</span>
        <span className="font-mono text-[0.62rem] text-white/35">{index}</span>
      </figcaption>
    </figure>
  );
}

function BuiltEnvironment() {
  const floors = Array.from({ length: 14 }, (_, i) => 92 + i * 20);
  return (
    <svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" strokeWidth="1">
      {/* dimension line */}
      <g stroke={faint}>
        <path d="M40 80v300M34 80h12M34 380h12" />
      </g>
      <text x="22" y="234" fill="rgb(255 255 255 / 0.35)" fontFamily="IBM Plex Mono, monospace" fontSize="8" transform="rotate(-90 22 234)">
        ELEV. 01
      </text>
      {/* main tower */}
      <rect x="70" y="80" width="110" height="300" stroke={line} className="draw" style={d(820, 0.1)} />
      {floors.map((y, i) => (
        <path key={y} d={`M70 ${y}h110`} stroke={faint} className="draw" style={d(110, 0.3 + i * 0.05)} />
      ))}
      {[97.5, 125, 152.5].map((x, i) => (
        <path key={x} d={`M${x} 80v300`} stroke={faint} className="draw" style={d(300, 0.5 + i * 0.1)} />
      ))}
      {/* lit windows */}
      {[
        [80, 136], [134, 176], [107, 236], [161, 276], [80, 316], [134, 116],
      ].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="12" height="8" fill="var(--color-electric)" className="pulse" style={{ "--d": `${i * 0.5}s` } as CSSProperties} />
      ))}
      {/* secondary building */}
      <rect x="194" y="210" width="62" height="170" stroke={line} className="draw" style={d(470, 0.6)} />
      {[240, 270, 300, 330, 360].map((y, i) => (
        <path key={y} d={`M194 ${y}h62`} stroke={faint} className="draw" style={d(62, 0.9 + i * 0.05)} />
      ))}
      {/* crane */}
      <g stroke="var(--color-gold)" className="draw" style={d(600, 1)}>
        <path d="M232 210V44M224 210V44M224 60l8-8M224 90l8-8M224 120l8-8M224 150l8-8M224 180l8-8" />
        <path d="M150 50h140M228 36l-78 14M228 36l62 14" />
        <path d="M176 50v44" strokeDasharray="2 3" />
      </g>
      <rect x="170" y="94" width="12" height="9" stroke="var(--color-gold)" />
      {/* ground */}
      <path d="M0 380h300" stroke={line} />
      <path d="M0 388h300" stroke={faint} strokeDasharray="3 5" />
    </svg>
  );
}

function Network() {
  const nodes: [number, number][] = [
    [40, 60], [110, 34], [180, 70], [255, 40], [70, 130], [150, 120], [230, 130], [120, 170],
  ];
  const links: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 2], [5, 6], [6, 3], [5, 7], [4, 7], [1, 5],
  ];
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none">
      {links.map(([a, b], i) => {
        const [x1, y1] = nodes[a];
        const [x2, y2] = nodes[b];
        const len = Math.hypot(x2 - x1, y2 - y1);
        return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={line} className="draw" style={d(Math.ceil(len), 0.2 + i * 0.07)} />;
      })}
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="9" fill="var(--color-electric)" opacity="0.14" />
          <circle cx={x} cy={y} r={i === 5 ? 4.5 : 3} fill={i === 5 ? "var(--color-electric)" : "#fff"} className="pulse" style={{ "--d": `${i * 0.35}s` } as CSSProperties} />
        </g>
      ))}
    </svg>
  );
}

function Globe() {
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none">
      <g transform="translate(150 98)">
        <circle r="70" stroke={line} className="draw" style={d(440, 0.3)} />
        {[22, 46].map((rx, i) => (
          <ellipse key={rx} rx={rx} ry="70" stroke={faint} className="draw" style={d(400, 0.6 + i * 0.15)} />
        ))}
        {[-42, -14, 14, 42].map((y) => {
          const half = Math.sqrt(70 * 70 - y * y);
          return <path key={y} d={`M${-half} ${y}H${half}`} stroke={faint} />;
        })}
        <ellipse rx="108" ry="30" stroke="var(--color-gold)" strokeDasharray="2 5" transform="rotate(-16)" />
        <circle cx="-26" cy="8" r="3.5" fill="var(--color-gold)" />
        <circle cx="-26" cy="8" r="9" stroke="var(--color-gold)" opacity="0.5" className="pulse" />
      </g>
    </svg>
  );
}
