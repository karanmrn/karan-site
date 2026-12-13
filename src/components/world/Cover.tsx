import { chapters } from "@/data/chapters";
export function Cover({ index: i, title }: { index: number; title?: string }) {
  const { name, ink, tint } = chapters[i];
  const seq = (n: number) => Array.from({ length: n }, (_, j) => j);
  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden="true"
      className="cover"
      style={{ backgroundColor: tint, color: ink }}
    >
      <defs>
        <filter id={"noise" + i}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".61"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <linearGradient id={"wash" + i} x2="0%" y2="100%">
          <stop stopColor={tint} />
          <stop offset="1" stopColor="#fff1c8" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill={"url(#wash" + i + ")"} />
      <g fill={ink}>
        {i === 0 && (
          <>
            <circle cx="236" cy="201" r="90" fill="#ffe67a" />
            {seq(17).map((j) => (
              <path
                key={j}
                d={`M0 ${286 + j * 7} q70 -20 140 0t140 0t140 0`}
                stroke={ink}
                fill="none"
                strokeWidth={1 + j * 0.31}
              />
            ))}
            <path d="M56 289Q10 180 109 127Q36 185 77 289Z" />
            {seq(11).map((j) => (
              <path
                d="M106 130Q140 64 220 127Q162 102 106 130"
                key={j}
                transform={`rotate(${34 * j} 106 130) scale(1)`}
              />
            ))}
            <path d="M275 281l48-65-3 65ZM264 287h92l-16 9h-65z" />
          </>
        )}
        {i === 1 && (
          <>
            {seq(22).map((j) => (
              <path
                key={j}
                d={`M${j * 10} 400V210a${200 - j * 10} ${180 - j * 8} 0 0 1 ${400 - j * 20} 0V400`}
                fill="none"
                stroke={ink}
                strokeWidth={4}
              />
            ))}
            <path d="M0 320H400V400H0Z" />
            <circle cx="200" cy="154" r="52" fill="#ffe4b2" />
          </>
        )}
        {i === 2 && (
          <g>
            <circle cx="200" cy="154" r="83" fill="#fff493" />
            {seq(20).map((j) => (
              <path
                key={j}
                d={`M18 ${308 - j * 4} L104 ${243 - j * 5} L140 ${264 - j * 5} L216 ${217 - j * 8} L300 ${270 - j * 4} L382 ${224 - j * 6}`}
                stroke={ink}
                strokeWidth={2.5}
                fill="none"
              />
            ))}
            <path d="M18 316L104 248L140 269L216 222L300 275L382 229V322H18Z" />
          </g>
        )}
        {i === 3 && (
          <>
            <circle cx="200" cy="210" r="130" fill={ink} />
            {seq(24).map((j) => (
              <path
                key={j}
                d={`M-20 ${162 + j * 10} Q90 ${80 + j * 11} 195 ${170 + j * 10}T430 ${166 + j * 8}`}
                fill="none"
                stroke={j < 12 ? tint : ink}
                strokeWidth="5"
              />
            ))}
            <path d="M157 201l42-92 45 92z" fill="#fff6e0" />
          </>
        )}
        {i === 4 && (
          <>
            <circle cx="280" cy="164" r="76" fill="#ffdc9d" />
            {seq(24).map((j) => (
              <rect
                key={j}
                x={j * 18}
                y={240 + 41 * Math.sin(j * 18.2)}
                width="19"
                height="139"
              />
            ))}
            {[87, 288].map((x) => (
              <g key={x} transform={`translate(${x},0)`}>
                <path d="M-27 270V160L-20 120L-13 156L0 91L13 156L20 120L27 160V270Z" />
                <path fill={tint} d="M-13 252V208Q0 184 13 208V252Z" />
              </g>
            ))}
            <rect x="90" y="165" width="190" height="10" />
            <path
              d="M0 239Q40 226 87 158M288 156Q345 242 400 249"
              stroke={ink}
              fill="none"
              strokeWidth="6"
            />
            {seq(12).map((j) => (
              <path
                key={j}
                d={`M0 ${306 + j * 8}H400`}
                stroke={tint}
                strokeWidth={1 + j * 0.32}
              />
            ))}
          </>
        )}
        {i === 5 && (
          <>
            {seq(39).map((j) => (
              <ellipse
                key={j}
                cx="200"
                cy="200"
                rx="181"
                ry={42 + j * 1.15}
                transform={`rotate(${j * 4.65} 200 200)`}
                stroke={ink}
                strokeWidth="2"
                fill="none"
              />
            ))}
            <circle cx="200" cy="200" r="40" />
            <circle cx="211" cy="182" r="13" fill="#fff" />
          </>
        )}
        {i === 6 && (
          <g transform="rotate(-11,200,200)">
            <circle cx="200" cy="200" r="151" fill="#a43234" />
            <path
              d="M134 88Q114 128 131 163L149 306Q200 326 251 306L269 163Q286 128 266 88Z"
              fill="#ffefc3"
            />
            <path d="M137 153H263L242 300Q200 312 158 300Z" fill="#0a4236" />
            <image
              href="/images/pubmaxx-x.svg"
              x="159"
              y="177"
              width="82"
              height="82"
              style={{ filter: "invert(1)" }}
            />
          </g>
        )}
        {i === 7 && (
          <>
            {seq(16).map((j) => (
              <rect
                key={j}
                x={20 + j * 11}
                y={20 + j * 11}
                width={360 - j * 22}
                height={360 - j * 22}
                fill="none"
                stroke={ink}
                strokeWidth="4"
                transform={`rotate(${j * 5} 200 200)`}
              />
            ))}
            <circle cx="200" cy="200" r="53" fill="#ff5b42" />
          </>
        )}
        <rect
          x="12"
          y="12"
          width="376"
          height="376"
          fill="none"
          stroke={ink}
          strokeWidth="1.1"
        />
        <rect x="18" y="18" width="364" height="28" fill={ink} />
        <text
          x="27"
          y="37"
          fill={tint}
          fontFamily="monospace"
          fontSize="13"
          letterSpacing="3"
        >
          KARAN / SZN
        </text>
        <text
          x="369"
          textAnchor="end"
          y="38"
          fill={tint}
          fontFamily="monospace"
          fontSize="15"
        >
          N° 0{i + 1}
        </text>
        <rect x="18" y="322" width="364" height="60" fill={ink} />
        <text
          x="28"
          y="369"
          fill={tint}
          fontSize={i === 5 ? 47 : 56}
          fontStyle="italic"
          fontFamily="var(--font-instrument-serif),serif"
          letterSpacing="-1"
        >
          {title ?? name}
        </text>
        {seq(12).map((j) => (
          <rect
            key={j}
            x={317 + j * 4.4}
            y="338"
            width={(j % 3) + 1.1}
            height="31"
            fill={tint}
          />
        ))}
      </g>
      <rect
        width="400"
        height="400"
        filter={"url(#noise" + i + ")"}
        opacity=".23"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}
