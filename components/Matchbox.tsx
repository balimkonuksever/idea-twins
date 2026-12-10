// The page's one decorative illustration: a vintage matchbox, drawn in the site palette.
const MATCH_ROWS = [104, 130, 156, 182, 208, 234, 260];

const CORNERS: [number, number][] = [
  [54, 76],
  [332, 76],
  [54, 274],
  [332, 274],
];

export default function Matchbox({ className }: { className?: string }) {
  return (
    <svg
      viewBox="8 40 504 336"
      className={className}
      role="img"
      aria-label="A vintage matchbox labelled The Perfect Match"
    >
      <defs>
        <filter id="mb-shadow" x="-20%" y="-80%" width="140%" height="260%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <pattern
          id="mb-striker"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#8c6b47" />
          <circle cx="3" cy="3" r="1.1" fill="#6f5236" />
        </pattern>
        <path id="mb-arc" d="M121 138 Q193 96 265 138" />
      </defs>

      {/* soft shadow on the table */}
      <ellipse
        cx="262"
        cy="340"
        rx="224"
        ry="16"
        fill="#273d65"
        opacity="0.18"
        filter="url(#mb-shadow)"
      />

      <g transform="rotate(-6 260 200)">
        {/* drawer, slid out to the right */}
        <path d="M274 300 L472 300 L486 316 L288 316 Z" fill="#a88a5e" />
        <rect x="262" y="76" width="210" height="226" rx="4" fill="#c7ab80" stroke="#a88a5e" strokeWidth="2" />
        <rect x="276" y="90" width="182" height="198" rx="2" fill="#b39468" />
        {MATCH_ROWS.map((y) => (
          <g key={y}>
            <rect x="284" y={y} width="150" height="10" rx="2" fill="#ecc993" />
            <rect x="284" y={y + 6} width="150" height="4" rx="2" fill="#d6ad72" opacity="0.8" />
            <ellipse cx="440" cy={y + 5} rx="13" ry="9" fill="#cf4b30" />
            <ellipse cx="436" cy={y + 2} rx="5" ry="3" fill="#e2715a" opacity="0.85" />
          </g>
        ))}

        {/* sleeve: striker side, then the printed label */}
        <path d="M44 286 L344 286 L358 304 L58 304 Z" fill="url(#mb-striker)" />
        <rect x="40" y="62" width="306" height="226" rx="6" fill="#fff4dc" stroke="#273d65" strokeWidth="3" />
        <rect x="54" y="76" width="278" height="198" rx="3" fill="none" stroke="#cf4b30" strokeWidth="2" />
        <rect x="61" y="83" width="264" height="184" rx="2" fill="none" stroke="#cf4b30" strokeWidth="0.8" />
        {CORNERS.map(([cx, cy]) => (
          <rect
            key={`${cx}-${cy}`}
            x={cx - 4}
            y={cy - 4}
            width="8"
            height="8"
            transform={`rotate(45 ${cx} ${cy})`}
            fill="#273d65"
          />
        ))}

        <text
          className="font-display"
          fontSize="17"
          fontWeight="600"
          letterSpacing="4"
          fill="#273d65"
          textAnchor="middle"
        >
          <textPath href="#mb-arc" startOffset="50%">
            THE PERFECT
          </textPath>
        </text>
        <text
          x="193"
          y="180"
          className="font-display"
          fontSize="54"
          fontWeight="800"
          letterSpacing="2"
          fill="#cf4b30"
          textAnchor="middle"
        >
          MATCH
        </text>

        {/* emblem: two crossed matches sharing one flame */}
        <path d="M193 188 C202 198 203 207 193 214 C183 207 184 198 193 188 Z" fill="#e6a03e" />
        <path d="M193 199 C197 203 197 208 193 212 C189 208 189 203 193 199 Z" fill="#cf4b30" />
        <line x1="176" y1="244" x2="203" y2="215" stroke="#273d65" strokeWidth="5" strokeLinecap="round" />
        <line x1="210" y1="244" x2="183" y2="215" stroke="#273d65" strokeWidth="5" strokeLinecap="round" />
        <circle cx="204" cy="214" r="5" fill="#cf4b30" />
        <circle cx="182" cy="214" r="5" fill="#cf4b30" />

        <text
          x="193"
          y="262"
          className="font-display"
          fontSize="13"
          fontStyle="italic"
          fill="#273d65"
          textAnchor="middle"
        >
          Good ideas. Good company.
        </text>
      </g>
    </svg>
  );
}
