// The paths start beneath the board. A second dashed stroke carries the light pulse.
const traces = [
  'M412 240 H288 L216 168 H150 L84 102 H-12',
  'M387 256 H292 L221 185 H141 L75 119 H-12',
  'M420 274 H291 L267 250 H158 L133 225 H92',
  'M410 289 H233 L192 330 H100 L32 398 H0',
  'M420 311 H243 L201 353 H117 L30 440 H0',
  'M414 321 H304 L214 411 H139',
  'M402 210 L297 105 H263 L189 31 H95',
  'M436 185 L511 110 H600 L675 35 H756',
  'M428 233 H579 L670 142 H738 L781 99 H910',
  'M441 254 H591 L683 162 H750 L794 118 H900',
  'M466 267 H625 L652 240 H738',
  'M441 305 H612 L656 349 H756 L817 410 H895',
  'M440 321 H598 L650 373 H742 L812 443 H889',
  'M428 348 H526 L636 458 H701',
  'M423 353 H503 L632 482 H763 L836 555',
];

export default function Circuit() {
  return (
    <svg className="circuit" aria-hidden="true" viewBox="0 0 860 560" fill="none">
      {traces.map((d, i) => (
        <g key={d}>
          <path d={d} stroke="currentColor" strokeWidth="1.15" pathLength={100} />
          <path
            d={d}
            pathLength={100}
            strokeLinecap="round"
            className="signal"
            style={{ animationDelay: -i * 0.67 + 's', animationDuration: 3 + (i % 4) * 0.62 + 's' }}
          />
        </g>
      ))}
      {[
        [92, 225],
        [139, 411],
        [738, 240],
        [701, 458],
        [263, 105],
        [600, 110],
        [192, 330],
        [656, 349],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={3.3} strokeWidth="1.6" stroke="#83abfa" fill="#edf7ff" />
      ))}
    </svg>
  );
}
