import React from 'react';
import { DiagramConfig } from '../types/optics';

interface OpticsDiagramProps {
  config: DiagramConfig;
  revealResult?: boolean;
  className?: string;
}

const DEG = Math.PI / 180;

export const OpticsDiagram: React.FC<OpticsDiagramProps> = ({
  config,
  revealResult = true,
  className = '',
}) => {
  const showResult = revealResult || !config.hideResultRay;

  return (
    <div
      className={`w-full rounded-xl border border-slate-200 bg-white p-3 sm:p-4 ${className}`}
    >
      {config.type === 'reflection' && (
        <ReflectionSVG
          angleInc={config.angleInc ?? 40}
          showSurfaceAngle={config.showSurfaceAngle}
          showResult={showResult}
        />
      )}
      {config.type === 'corner_mirror' && (
        <CornerMirrorSVG
          angleInc={config.angleInc ?? 35}
          showResult={showResult}
        />
      )}
      {config.type === 'refraction' && (
        <RefractionSVG
          n1={config.n1 ?? 1.0}
          n2={config.n2 ?? 1.5}
          angleInc={config.angleInc ?? 40}
          medium1Label={config.medium1Label}
          medium2Label={config.medium2Label}
          showCritical={config.showCritical}
          showResult={showResult}
        />
      )}
      {config.type === 'plane_mirror' && (
        <PlaneMirrorSVG
          objectDist={config.objectDist ?? 2}
          unitLabel={config.unitLabel ?? 'մ'}
        />
      )}
      {config.type === 'spherical_mirror' && (
        <SphericalMirrorSVG
          mirrorType={config.mirrorType ?? 'concave'}
          focalLength={config.focalLength ?? 15}
          objectDist={config.objectDist ?? 30}
          unitLabel={config.unitLabel ?? 'սմ'}
          showResult={showResult}
        />
      )}
      {config.type === 'thin_lens' && (
        <ThinLensSVG
          lensType={config.lensType ?? 'converging'}
          focalLength={config.focalLength ?? 20}
          objectDist={config.objectDist ?? 40}
          unitLabel={config.unitLabel ?? 'սմ'}
          showResult={showResult}
        />
      )}
    </div>
  );
};

function arcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const s = startDeg * DEG;
  const e = endDeg * DEG;
  const x1 = cx + r * Math.cos(s);
  const y1 = cy + r * Math.sin(s);
  const x2 = cx + r * Math.cos(e);
  const y2 = cy + r * Math.sin(e);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/* ========================= 1. Reflection ========================= */
const ReflectionSVG: React.FC<{
  angleInc: number;
  showSurfaceAngle?: boolean;
  showResult: boolean;
}> = ({ angleInc, showSurfaceAngle, showResult }) => {
  const clamped = Math.max(5, Math.min(82, angleInc));
  const cx = 240;
  const cy = 176;
  const rayLen = 135;

  const incRad = clamped * DEG;
  const ix = cx - rayLen * Math.sin(incRad);
  const iy = cy - rayLen * Math.cos(incRad);
  const rx = cx + rayLen * Math.sin(incRad);
  const ry = cy - rayLen * Math.cos(incRad);

  // Midpoint arrow heads
  const imx = cx - rayLen * 0.52 * Math.sin(incRad);
  const imy = cy - rayLen * 0.52 * Math.cos(incRad);
  const rmx = cx + rayLen * 0.52 * Math.sin(incRad);
  const rmy = cy - rayLen * 0.52 * Math.cos(incRad);

  const labelAlphaDeg = -90 - clamped / 2;
  const labelBetaDeg = -90 + clamped / 2;
  const surfAngle = 90 - clamped;

  return (
    <svg
      viewBox="0 0 480 220"
      className="w-full h-auto max-h-[240px] select-none"
      role="img"
      aria-label="Լույսի անդրադարձման սխեմա"
    >
      <defs>
        <marker
          id="ray-arrow-amber"
          viewBox="0 0 10 10"
          refX="6"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
        </marker>
        <marker
          id="ray-arrow-sky"
          viewBox="0 0 10 10"
          refX="6"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0369A1" />
        </marker>
      </defs>

      {/* Subtle grid background */}
      <rect x="0" y="0" width="480" height="220" fill="#FAFCFF" rx="8" />

      {/* Mirror hatch */}
      {Array.from({ length: 24 }).map((_, i) => (
        <line
          key={i}
          x1={60 + i * 16}
          y1={cy + 2}
          x2={50 + i * 16}
          y2={cy + 14}
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
      ))}
      {/* Mirror surface */}
      <line
        x1="50"
        y1={cy}
        x2="430"
        y2={cy}
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text
        x="426"
        y={cy + 30}
        textAnchor="end"
        className="fill-slate-500 text-[12px]"
      >
        Հարթ հայելի
      </text>

      {/* Normal line */}
      <line
        x1={cx}
        y1={24}
        x2={cx}
        y2={cy}
        stroke="#64748B"
        strokeWidth="1.5"
        strokeDasharray="5 5"
      />
      <text
        x={cx}
        y="16"
        textAnchor="middle"
        className="fill-slate-600 text-[12px] font-medium"
      >
        Նորմալ
      </text>

      {/* Incident ray */}
      <line
        x1={ix}
        y1={iy}
        x2={cx}
        y2={cy}
        stroke="#D97706"
        strokeWidth="2.5"
      />
      <line
        x1={ix}
        y1={iy}
        x2={imx}
        y2={imy}
        stroke="#D97706"
        strokeWidth="2.5"
        markerEnd="url(#ray-arrow-amber)"
      />

      {/* Reflected ray */}
      {showResult ? (
        <>
          <line
            x1={cx}
            y1={cy}
            x2={rx}
            y2={ry}
            stroke="#0369A1"
            strokeWidth="2.5"
          />
          <line
            x1={cx}
            y1={cy}
            x2={rmx}
            y2={rmy}
            stroke="#0369A1"
            strokeWidth="2.5"
            markerEnd="url(#ray-arrow-sky)"
          />
          <path
            d={arcPath(cx, cy, 46, -90, -90 + clamped)}
            fill="none"
            stroke="#0369A1"
            strokeWidth="1.6"
          />
          <text
            x={cx + 64 * Math.cos(labelBetaDeg * DEG)}
            y={cy + 64 * Math.sin(labelBetaDeg * DEG)}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-sky-700 text-[12px] font-semibold font-mono tabular-nums"
          >
            β = {clamped}°
          </text>
        </>
      ) : (
        <>
          <line
            x1={cx}
            y1={cy}
            x2={rx}
            y2={ry}
            stroke="#94A3B8"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <text
            x={cx + 60 * Math.cos(labelBetaDeg * DEG)}
            y={cy + 60 * Math.sin(labelBetaDeg * DEG)}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-slate-500 text-[13px] font-semibold font-mono"
          >
            β = ?
          </text>
        </>
      )}

      {/* Angle alpha or surface angle */}
      {showSurfaceAngle ? (
        <>
          <path
            d={arcPath(cx, cy, 48, -180, -90 - clamped)}
            fill="none"
            stroke="#D97706"
            strokeWidth="1.8"
          />
          <text
            x={cx - 72}
            y={cy - 18}
            textAnchor="middle"
            className="fill-amber-700 text-[12px] font-semibold font-mono tabular-nums"
          >
            {surfAngle}°
          </text>
          {showResult && (
            <>
              <path
                d={arcPath(cx, cy, 58, -90 - clamped, -90)}
                fill="none"
                stroke="#D97706"
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />
              <text
                x={cx + 72 * Math.cos(labelAlphaDeg * DEG)}
                y={cy + 72 * Math.sin(labelAlphaDeg * DEG)}
                textAnchor="middle"
                className="fill-amber-700 text-[11px] font-semibold font-mono tabular-nums"
              >
                α = {clamped}°
              </text>
            </>
          )}
        </>
      ) : (
        <>
          <path
            d={arcPath(cx, cy, 46, -90 - clamped, -90)}
            fill="none"
            stroke="#D97706"
            strokeWidth="1.6"
          />
          <text
            x={cx + 64 * Math.cos(labelAlphaDeg * DEG)}
            y={cy + 64 * Math.sin(labelAlphaDeg * DEG)}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-amber-700 text-[12px] font-semibold font-mono tabular-nums"
          >
            α = {clamped}°
          </text>
        </>
      )}

      <circle cx={cx} cy={cy} r="3.5" fill="#0F172A" />
    </svg>
  );
};

/* ========================= 2. Corner Mirror (90°) ========================= */
const CornerMirrorSVG: React.FC<{ angleInc: number; showResult: boolean }> = ({
  angleInc,
  showResult,
}) => {
  const a1 = angleInc * DEG;
  const cornerX = 330;
  const cornerY = 178;
  // First hit on horizontal mirror
  const p1x = 185;
  const p1y = cornerY;
  // Distance along x to corner
  const dx = cornerX - p1x;
  const dy = dx / Math.tan(a1); // height on vertical mirror
  const p2x = cornerX;
  const p2y = cornerY - Math.min(dy, 130);
  // Adjust actual p1 based on clamped p2y if needed
  const actualDy = cornerY - p2y;
  const actualP1x = cornerX - actualDy * Math.tan(a1);
  // Incoming ray endpoint
  const startLen = 120;
  const sX = actualP1x - startLen * Math.sin(a1);
  const sY = cornerY - startLen * Math.cos(a1);
  // Outgoing ray (antiparallel to incoming ray)
  const outX = p2x - startLen * Math.sin(a1);
  const outY = p2y - startLen * Math.cos(a1);
  const a2Deg = 90 - angleInc;

  return (
    <svg
      viewBox="0 0 480 220"
      className="w-full h-auto max-h-[240px] select-none"
      role="img"
      aria-label="Ուղիղ անկյան տակ տեղադրված երկու հայելիներ"
    >
      <rect x="0" y="0" width="480" height="220" fill="#FAFCFF" rx="8" />
      {/* Mirrors */}
      <line
        x1="80"
        y1={cornerY}
        x2={cornerX}
        y2={cornerY}
        stroke="#0F172A"
        strokeWidth="3"
      />
      <line
        x1={cornerX}
        y1="30"
        x2={cornerX}
        y2={cornerY}
        stroke="#0F172A"
        strokeWidth="3"
      />
      {/* Right angle symbol */}
      <path
        d={`M ${cornerX - 14} ${cornerY} L ${cornerX - 14} ${cornerY - 14} L ${cornerX} ${cornerY - 14}`}
        fill="none"
        stroke="#475569"
        strokeWidth="1.4"
      />
      <text x={cornerX - 24} y={cornerY - 22} className="fill-slate-600 text-[11px] font-mono">
        90°
      </text>

      {/* Normals */}
      <line
        x1={actualP1x}
        y1={cornerY - 90}
        x2={actualP1x}
        y2={cornerY}
        stroke="#64748B"
        strokeDasharray="4 4"
        strokeWidth="1.3"
      />
      <line
        x1={cornerX - 110}
        y1={p2y}
        x2={cornerX}
        y2={p2y}
        stroke="#64748B"
        strokeDasharray="4 4"
        strokeWidth="1.3"
      />

      {/* Incoming ray */}
      <line x1={sX} y1={sY} x2={actualP1x} y2={cornerY} stroke="#D97706" strokeWidth="2.4" />
      <text x={actualP1x - 24} y={cornerY - 56} className="fill-amber-700 text-[11px] font-mono font-semibold">
        α₁={angleInc}°
      </text>

      {/* Between mirrors */}
      <line x1={actualP1x} y1={cornerY} x2={p2x} y2={p2y} stroke="#0369A1" strokeWidth="2.4" />

      {/* Second reflected ray */}
      {showResult ? (
        <>
          <line x1={p2x} y1={p2y} x2={outX} y2={outY} stroke="#059669" strokeWidth="2.4" />
          <text x={cornerX - 68} y={p2y - 16} className="fill-emerald-700 text-[11px] font-mono font-semibold">
            β₂={a2Deg}°
          </text>
        </>
      ) : (
        <>
          <line
            x1={p2x}
            y1={p2y}
            x2={outX}
            y2={outY}
            stroke="#94A3B8"
            strokeDasharray="5 5"
            strokeWidth="2"
          />
          <text x={cornerX - 66} y={p2y - 14} className="fill-slate-500 text-[12px] font-mono font-semibold">
            β₂ = ?
          </text>
        </>
      )}

      <text x="112" y={cornerY + 20} className="fill-slate-500 text-[11px]">
        Հայելի 1
      </text>
      <text x={cornerX + 10} y="108" className="fill-slate-500 text-[11px]">
        Հայելի 2
      </text>
      <circle cx={actualP1x} cy={cornerY} r="3" fill="#0F172A" />
      <circle cx={p2x} cy={p2y} r="3" fill="#0F172A" />
    </svg>
  );
};

/* ========================= 3. Refraction / Snell ========================= */
const RefractionSVG: React.FC<{
  n1: number;
  n2: number;
  angleInc: number;
  medium1Label?: string;
  medium2Label?: string;
  showCritical?: boolean;
  showResult: boolean;
}> = ({
  n1,
  n2,
  angleInc,
  medium1Label,
  medium2Label,
  showCritical,
  showResult,
}) => {
  const cx = 240;
  const cy = 120;
  const rayLen = 104;
  const clamped = Math.max(0, Math.min(84, angleInc));
  const rad1 = clamped * DEG;

  const ix = cx - rayLen * Math.sin(rad1);
  const iy = cy - rayLen * Math.cos(rad1);
  const imx = cx - rayLen * 0.5 * Math.sin(rad1);
  const imy = cy - rayLen * 0.5 * Math.cos(rad1);

  // Snell's law: n1 * sin(a) = n2 * sin(b)
  const sinB = (n1 / n2) * Math.sin(rad1);
  const isTIR = sinB > 1 + 1e-6;
  const isCritical = Math.abs(sinB - 1) <= 0.015;
  const betaDeg = isTIR
    ? 90
    : isCritical
      ? 90
      : Math.asin(Math.min(1, sinB)) / DEG;
  const rad2 = betaDeg * DEG;

  const bx = cx + rayLen * Math.sin(rad2);
  const by = cy + rayLen * Math.cos(rad2);
  const rx = cx + rayLen * Math.sin(rad1);
  const ry = cy - rayLen * Math.cos(rad1);

  // Color shading proportional to optical density
  const m1Fill = n1 > 1.15 ? '#E0F2FE' : '#FAFCFF';
  const m2Fill = n2 > 1.15 ? '#DBEAFE' : '#FAFCFF';

  return (
    <svg
      viewBox="0 0 480 240"
      className="w-full h-auto max-h-[260px] select-none"
      role="img"
      aria-label="Լույսի բեկման և Սնելի օրենքի սխեմա"
    >
      <defs>
        <marker
          id="ref-amber"
          viewBox="0 0 10 10"
          refX="6"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
        </marker>
        <marker
          id="ref-sky"
          viewBox="0 0 10 10"
          refX="6"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0369A1" />
        </marker>
        <marker
          id="ref-rose"
          viewBox="0 0 10 10"
          refX="6"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
        </marker>
      </defs>

      {/* Media regions */}
      <rect x="0" y="0" width="480" height={cy} fill={m1Fill} />
      <rect x="0" y={cy} width="480" height={240 - cy} fill={m2Fill} />

      {/* Interface */}
      <line x1="0" y1={cy} x2="480" y2={cy} stroke="#334155" strokeWidth="2" />

      {/* Normal */}
      <line
        x1={cx}
        y1="14"
        x2={cx}
        y2="226"
        stroke="#64748B"
        strokeWidth="1.4"
        strokeDasharray="5 5"
      />
      <text x={cx + 8} y="24" className="fill-slate-500 text-[11px]">
        Նորմալ
      </text>

      {/* Media labels */}
      <text x="16" y="24" className="fill-slate-700 text-[12px] font-medium">
        {medium1Label ?? `Միջավայր 1 (n₁ = ${n1.toFixed(2)})`}
      </text>
      <text x="16" y="224" className="fill-slate-700 text-[12px] font-medium">
        {medium2Label ?? `Միջավայր 2 (n₂ = ${n2.toFixed(2)})`}
      </text>

      {/* Incident ray */}
      <line x1={ix} y1={iy} x2={cx} y2={cy} stroke="#D97706" strokeWidth="2.5" />
      {clamped > 0 && (
        <line
          x1={ix}
          y1={iy}
          x2={imx}
          y2={imy}
          stroke="#D97706"
          strokeWidth="2.5"
          markerEnd="url(#ref-amber)"
        />
      )}

      {/* Alpha arc */}
      {clamped > 4 && (
        <>
          <path
            d={arcPath(cx, cy, 40, -90 - clamped, -90)}
            fill="none"
            stroke="#D97706"
            strokeWidth="1.6"
          />
          <text
            x={cx - 46 * Math.sin(rad1 / 2) - 10}
            y={cy - 46 * Math.cos(rad1 / 2) - 6}
            textAnchor="middle"
            className="fill-amber-700 text-[11px] font-mono font-semibold tabular-nums"
          >
            α={clamped.toFixed(0)}°
          </text>
        </>
      )}

      {/* Weak reflected ray during refraction or strong during TIR */}
      {isTIR && showResult && (
        <>
          <line
            x1={cx}
            y1={cy}
            x2={rx}
            y2={ry}
            stroke="#DC2626"
            strokeWidth="2.6"
            markerEnd="url(#ref-rose)"
          />
          <text
            x={cx + 88}
            y={cy - 54}
            textAnchor="middle"
            className="fill-rose-700 text-[11px] font-semibold"
          >
            Լրիվ ներքին
          </text>
          <text
            x={cx + 88}
            y={cy - 39}
            textAnchor="middle"
            className="fill-rose-700 text-[11px] font-semibold"
          >
            անդրադարձում
          </text>
        </>
      )}

      {/* Refracted ray */}
      {showResult ? (
        !isTIR && (
          <>
            <line
              x1={cx}
              y1={cy}
              x2={bx}
              y2={by}
              stroke="#0369A1"
              strokeWidth="2.6"
              markerEnd="url(#ref-sky)"
            />
            {betaDeg > 4 && (
              <>
                <path
                  d={arcPath(cx, cy, 40, 90 - betaDeg, 90)}
                  fill="none"
                  stroke="#0369A1"
                  strokeWidth="1.6"
                />
                <text
                  x={cx + 50 * Math.sin(rad2 / 2) + 14}
                  y={cy + 50 * Math.cos(rad2 / 2) + 6}
                  textAnchor="middle"
                  className="fill-sky-700 text-[11px] font-mono font-semibold tabular-nums"
                >
                  β={betaDeg.toFixed(1).replace(/\.0$/, '')}°
                </text>
              </>
            )}
            {showCritical && isCritical && (
              <text
                x="464"
                y={cy - 10}
                textAnchor="end"
                className="fill-sky-700 text-[11px] font-semibold"
              >
                Սահմանային անկյուն (β = 90°)
              </text>
            )}
          </>
        )
      ) : (
        <>
          <line
            x1={cx}
            y1={cy}
            x2={cx + 68}
            y2={cy + 68}
            stroke="#94A3B8"
            strokeDasharray="5 5"
            strokeWidth="2"
          />
          <text
            x={cx + 78}
            y={cy + 80}
            className="fill-slate-500 text-[12px] font-mono font-semibold"
          >
            β = ?
          </text>
        </>
      )}

      <circle cx={cx} cy={cy} r="3.5" fill="#0F172A" />
    </svg>
  );
};

/* ========================= 4. Plane Mirror ========================= */
const PlaneMirrorSVG: React.FC<{ objectDist: number; unitLabel: string }> = ({
  objectDist,
  unitLabel,
}) => {
  const mx = 240;
  const distPx = 110;
  const ox = mx - distPx;
  const ix = mx + distPx;
  const baseY = 162;
  const topY = 82;

  return (
    <svg
      viewBox="0 0 480 220"
      className="w-full h-auto max-h-[240px] select-none"
      role="img"
      aria-label="Հարթ հայելում պատկերի կառուցումը"
    >
      <rect x="0" y="0" width="480" height="220" fill="#FAFCFF" rx="8" />

      {/* Optical axis */}
      <line
        x1="40"
        y1={baseY}
        x2="440"
        y2={baseY}
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />

      {/* Mirror */}
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1={mx + 2}
          y1={36 + i * 13}
          x2={mx + 12}
          y2={28 + i * 13}
          stroke="#CBD5E1"
          strokeWidth="1.4"
        />
      ))}
      <line
        x1={mx}
        y1="32"
        x2={mx}
        y2="184"
        stroke="#0F172A"
        strokeWidth="3"
      />
      <text
        x={mx}
        y="22"
        textAnchor="middle"
        className="fill-slate-600 text-[12px] font-medium"
      >
        Հարթ հայելի
      </text>

      {/* Ray 1: horizontal to mirror and virtual extension */}
      <line x1={ox} y1={topY} x2={mx} y2={topY} stroke="#D97706" strokeWidth="1.8" />
      <line
        x1={mx}
        y1={topY}
        x2={ix}
        y2={topY}
        stroke="#0369A1"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />

      {/* Ray 2: slanted ray to base of mirror */}
      <line x1={ox} y1={topY} x2={mx} y2={baseY} stroke="#D97706" strokeWidth="1.6" opacity="0.8" />
      <line
        x1={mx}
        y1={baseY}
        x2={ix}
        y2={topY}
        stroke="#0369A1"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />

      {/* Object */}
      <line x1={ox} y1={baseY} x2={ox} y2={topY} stroke="#0F172A" strokeWidth="3" />
      <polygon points={`${ox},${topY - 6} ${ox - 6},${topY + 6} ${ox + 6},${topY + 6}`} fill="#0F172A" />
      <text x={ox} y={topY - 14} textAnchor="middle" className="fill-slate-800 text-[12px] font-medium">
        Առարկա
      </text>

      {/* Virtual Image */}
      <line
        x1={ix}
        y1={baseY}
        x2={ix}
        y2={topY}
        stroke="#0369A1"
        strokeWidth="2.6"
        strokeDasharray="5 4"
      />
      <polygon points={`${ix},${topY - 6} ${ix - 6},${topY + 6} ${ix + 6},${topY + 6}`} fill="#0369A1" />
      <text x={ix} y={topY - 14} textAnchor="middle" className="fill-sky-700 text-[12px] font-medium">
        Կեղծ պատկեր
      </text>

      {/* Distance markers */}
      <line x1={ox} y1={182} x2={mx} y2={182} stroke="#475569" strokeWidth="1.4" />
      <text
        x={(ox + mx) / 2}
        y={200}
        textAnchor="middle"
        className="fill-slate-700 text-[12px] font-mono tabular-nums"
      >
        d = {objectDist} {unitLabel}
      </text>

      <line x1={mx} y1={182} x2={ix} y2={182} stroke="#0369A1" strokeWidth="1.4" strokeDasharray="3 3" />
      <text
        x={(mx + ix) / 2}
        y={200}
        textAnchor="middle"
        className="fill-sky-700 text-[12px] font-mono tabular-nums"
      >
        f = {objectDist} {unitLabel}
      </text>
    </svg>
  );
};

/* ========================= 5. Spherical Mirror ========================= */
const SphericalMirrorSVG: React.FC<{
  mirrorType: 'concave' | 'convex';
  focalLength: number;
  objectDist: number;
  unitLabel: string;
  showResult: boolean;
}> = ({ mirrorType, focalLength, objectDist, unitLabel, showResult }) => {
  const vx = 340;
  const cy = 116;
  const absF = Math.abs(focalLength);
  // Fit cleanly within viewBox
  const scale = Math.min(4.2, 160 / Math.max(objectDist, absF * 2.2));
  const fPx = absF * scale;
  const cPx = 2 * fPx;
  const objX = Math.max(46, vx - objectDist * scale);
  const objH = 44;
  const objTopY = cy - objH;

  // Signed focal length for mirror formula 1/F = 1/d + 1/f
  const F = mirrorType === 'concave' ? absF : -absF;
  const invF = 1 / F - 1 / objectDist;
  const imgDist = Math.abs(invF) < 1e-4 ? Infinity : 1 / invF;
  const mag = isFinite(imgDist) ? -imgDist / objectDist : 0;
  const imgX = isFinite(imgDist) ? vx - imgDist * scale : -999;
  const imgH = isFinite(mag) ? mag * objH : 0;
  const focusX = mirrorType === 'concave' ? vx - fPx : vx + fPx;
  const centerX = mirrorType === 'concave' ? vx - cPx : vx + cPx;

  const mirrorCurve =
    mirrorType === 'concave'
      ? `M ${vx - 18} 34 Q ${vx + 18} ${cy} ${vx - 18} 198`
      : `M ${vx + 18} 34 Q ${vx - 18} ${cy} ${vx + 18} 198`;

  const imgVisible = isFinite(imgX) && imgX > 18 && imgX < 462 && Math.abs(imgH) < 92;

  return (
    <svg
      viewBox="0 0 480 230"
      className="w-full h-auto max-h-[250px] select-none"
      role="img"
      aria-label={
        mirrorType === 'concave'
          ? 'Գոգավոր գնդաձև հայելի'
          : 'Ուռուցիկ գնդաձև հայելի'
      }
    >
      <rect x="0" y="0" width="480" height="230" fill="#FAFCFF" rx="8" />

      {/* Principal optical axis */}
      <line x1="20" y1={cy} x2="460" y2={cy} stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="6 4" />

      {/* Spherical mirror */}
      <path d={mirrorCurve} fill="none" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />

      {/* Focus and Center markers */}
      {focusX > 20 && focusX < 460 && (
        <>
          <circle cx={focusX} cy={cy} r="3.5" fill="#0369A1" />
          <text x={focusX} y={cy + 18} textAnchor="middle" className="fill-sky-700 text-[12px] font-mono font-semibold">
            F
          </text>
        </>
      )}
      {centerX > 20 && centerX < 460 && (
        <>
          <circle cx={centerX} cy={cy} r="3" fill="#475569" />
          <text x={centerX} y={cy + 18} textAnchor="middle" className="fill-slate-600 text-[11px] font-mono">
            C (2F)
          </text>
        </>
      )}

      {/* Object */}
      <line x1={objX} y1={cy} x2={objX} y2={objTopY} stroke="#0F172A" strokeWidth="3" />
      <polygon
        points={`${objX},${objTopY - 6} ${objX - 5},${objTopY + 5} ${objX + 5},${objTopY + 5}`}
        fill="#0F172A"
      />
      <text x={objX} y={objTopY - 12} textAnchor="middle" className="fill-slate-800 text-[11px] font-medium">
        d = {objectDist} {unitLabel}
      </text>

      {/* Principal rays */}
      <line x1={objX} y1={objTopY} x2={vx} y2={objTopY} stroke="#D97706" strokeWidth="1.8" />
      {showResult && imgVisible && (
        <>
          {/* Reflected ray through focus/image */}
          <line
            x1={vx}
            y1={objTopY}
            x2={imgX}
            y2={cy - imgH}
            stroke="#0369A1"
            strokeWidth="1.8"
            strokeDasharray={imgDist < 0 ? '4 4' : undefined}
          />
          {/* Ray to vertex */}
          <line x1={objX} y1={objTopY} x2={vx} y2={cy} stroke="#D97706" strokeWidth="1.4" opacity="0.7" />
          <line
            x1={vx}
            y1={cy}
            x2={imgX}
            y2={cy - imgH}
            stroke="#0369A1"
            strokeWidth="1.4"
            strokeDasharray={imgDist < 0 ? '4 4' : undefined}
            opacity="0.8"
          />
          {/* Image arrow */}
          <line
            x1={imgX}
            y1={cy}
            x2={imgX}
            y2={cy - imgH}
            stroke={imgDist > 0 ? '#059669' : '#0369A1'}
            strokeWidth="2.8"
            strokeDasharray={imgDist < 0 ? '5 3' : undefined}
          />
          <text
            x={imgX}
            y={imgH < 0 ? cy - imgH + 18 : cy - imgH - 10}
            textAnchor="middle"
            className="fill-emerald-700 text-[11px] font-semibold"
          >
            {imgDist > 0 ? 'Իրական պատկեր' : 'Կեղծ պատկեր'}
          </text>
        </>
      )}

      <text x="16" y="22" className="fill-slate-600 text-[12px] font-medium">
        {mirrorType === 'concave' ? 'Գոգավոր հայելի' : 'Ուռուցիկ հայելի'} · F ={' '}
        {absF} {unitLabel}
      </text>
    </svg>
  );
};

/* ========================= 6. Thin Lens ========================= */
export const ThinLensSVG: React.FC<{
  lensType: 'converging' | 'diverging';
  focalLength: number;
  objectDist: number;
  unitLabel: string;
  showResult: boolean;
}> = ({ lensType, focalLength, objectDist, unitLabel, showResult }) => {
  const ox = 240;
  const cy = 122;
  const absF = Math.max(5, Math.abs(focalLength));
  const F = lensType === 'converging' ? absF : -absF;

  const invF = 1 / F - 1 / objectDist;
  const imgDist = Math.abs(invF) < 1e-4 ? Infinity : 1 / invF;
  const mag = isFinite(imgDist) ? -imgDist / objectDist : 0;

  // Dynamic scale to comfortably show F, object, and image when possible
  const maxReach = Math.max(
    absF * 2.1,
    objectDist * 1.15,
    isFinite(imgDist) && Math.abs(imgDist) < absF * 4.2 ? Math.abs(imgDist) * 1.12 : absF * 2.4
  );
  const scale = Math.min(4.8, 195 / maxReach);

  const fPx = absF * scale;
  const objX = ox - objectDist * scale;
  const objH = Math.min(44, Math.max(24, 38 / Math.max(1, Math.abs(mag) * 0.45)));
  const objTopY = cy - objH;

  const imgX = isFinite(imgDist) ? ox + imgDist * scale : -999;
  const imgH = isFinite(mag) ? mag * objH : 0;
  const imgTopY = cy - imgH;
  const imgInBounds =
    isFinite(imgX) && imgX > 20 && imgX < 460 && Math.abs(imgH) < 98;

  const leftFX = ox - fPx;
  const rightFX = ox + fPx;
  const left2FX = ox - 2 * fPx;
  const right2FX = ox + 2 * fPx;

  return (
    <svg
      viewBox="0 0 480 244"
      className="w-full h-auto max-h-[280px] select-none"
      role="img"
      aria-label={
        lensType === 'converging' ? 'Հավաքող բարակ ոսպնյակ' : 'Ցրող բարակ ոսպնյակ'
      }
    >
      <rect x="0" y="0" width="480" height="244" fill="#FAFCFF" rx="8" />

      {/* Optical axis */}
      <line x1="16" y1={cy} x2="464" y2={cy} stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="6 4" />

      {/* Thin lens symbol */}
      <line x1={ox} y1="30" x2={ox} y2="214" stroke="#0369A1" strokeWidth="2.8" />
      {lensType === 'converging' ? (
        <>
          <path d={`M ${ox - 7} 40 L ${ox} 28 L ${ox + 7} 40`} fill="none" stroke="#0369A1" strokeWidth="2.4" />
          <path d={`M ${ox - 7} 204 L ${ox} 216 L ${ox + 7} 204`} fill="none" stroke="#0369A1" strokeWidth="2.4" />
        </>
      ) : (
        <>
          <path d={`M ${ox - 8} 28 L ${ox} 39 L ${ox + 8} 28`} fill="none" stroke="#0369A1" strokeWidth="2.4" />
          <path d={`M ${ox - 8} 216 L ${ox} 205 L ${ox + 8} 216`} fill="none" stroke="#0369A1" strokeWidth="2.4" />
        </>
      )}

      {/* Optical center & F / 2F markers */}
      <circle cx={ox} cy={cy} r="3" fill="#0F172A" />
      <text x={ox + 8} y={cy + 15} className="fill-slate-600 text-[11px] font-mono">
        O
      </text>

      {[
        { x: leftFX, label: 'F' },
        { x: rightFX, label: 'F' },
        { x: left2FX, label: '2F' },
        { x: right2FX, label: '2F' },
      ].map(
        (m, i) =>
          m.x > 18 &&
          m.x < 462 && (
            <g key={i}>
              <circle cx={m.x} cy={cy} r="2.8" fill="#0369A1" />
              <text
                x={m.x}
                y={cy + 17}
                textAnchor="middle"
                className="fill-sky-700 text-[11px] font-mono font-medium"
              >
                {m.label}
              </text>
            </g>
          )
      )}

      {/* Ray 1: parallel to axis from object to lens */}
      <line x1={objX} y1={objTopY} x2={ox} y2={objTopY} stroke="#D97706" strokeWidth="1.9" />

      {/* Ray 2: through optical center O */}
      {showResult && imgInBounds ? (
        <>
          <line x1={objX} y1={objTopY} x2={ox} y2={cy} stroke="#D97706" strokeWidth="1.6" />
          <line
            x1={ox}
            y1={cy}
            x2={imgX}
            y2={imgTopY}
            stroke={imgDist > 0 ? '#0369A1' : '#0369A1'}
            strokeWidth="1.6"
            strokeDasharray={imgDist < 0 ? '4 4' : undefined}
          />
          {/* Ray 1 after lens */}
          {lensType === 'converging' ? (
            <line
              x1={ox}
              y1={objTopY}
              x2={imgX}
              y2={imgTopY}
              stroke="#0369A1"
              strokeWidth="1.9"
              strokeDasharray={imgDist < 0 ? '4 4' : undefined}
            />
          ) : (
            <>
              <line
                x1={ox}
                y1={objTopY}
                x2={leftFX}
                y2={cy}
                stroke="#0369A1"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <line
                x1={ox}
                y1={objTopY}
                x2={450}
                y2={objTopY + ((objTopY - cy) / (ox - leftFX)) * (450 - ox)}
                stroke="#0369A1"
                strokeWidth="1.8"
              />
            </>
          )}
        </>
      ) : (
        <line
          x1={objX}
          y1={objTopY}
          x2={ox + (ox - objX) * 0.6}
          y2={cy + (cy - objTopY) * 0.6}
          stroke="#94A3B8"
          strokeWidth="1.4"
          strokeDasharray="5 5"
        />
      )}

      {/* Object Arrow */}
      <line x1={objX} y1={cy} x2={objX} y2={objTopY} stroke="#0F172A" strokeWidth="3" />
      <polygon
        points={`${objX},${objTopY - 6} ${objX - 5},${objTopY + 5} ${objX + 5},${objTopY + 5}`}
        fill="#0F172A"
      />
      <text
        x={Math.max(36, objX)}
        y={objTopY - 11}
        textAnchor="middle"
        className="fill-slate-800 text-[11px] font-medium tabular-nums"
      >
        d = {objectDist}
      </text>

      {/* Image Arrow */}
      {showResult && imgInBounds && (
        <>
          <line
            x1={imgX}
            y1={cy}
            x2={imgX}
            y2={imgTopY}
            stroke={imgDist > 0 ? '#059669' : '#0369A1'}
            strokeWidth="2.8"
            strokeDasharray={imgDist < 0 ? '5 3' : undefined}
          />
          <polygon
            points={
              imgH >= 0
                ? `${imgX},${imgTopY - 6} ${imgX - 5},${imgTopY + 5} ${imgX + 5},${imgTopY + 5}`
                : `${imgX},${imgTopY + 6} ${imgX - 5},${imgTopY - 5} ${imgX + 5},${imgTopY - 5}`
            }
            fill={imgDist > 0 ? '#059669' : '#0369A1'}
          />
          <text
            x={imgX}
            y={imgH >= 0 ? imgTopY - 11 : imgTopY + 18}
            textAnchor="middle"
            className={`text-[11px] font-semibold tabular-nums ${
              imgDist > 0 ? 'fill-emerald-700' : 'fill-sky-700'
            }`}
          >
            {imgDist > 0 ? 'Իրական' : 'Կեղծ'} (f ={' '}
            {imgDist.toFixed(1).replace(/\.0$/, '')})
          </text>
        </>
      )}

      {showResult && !isFinite(imgDist) && (
        <text
          x="456"
          y={cy - 12}
          textAnchor="end"
          className="fill-amber-700 text-[11px] font-semibold"
        >
          Պատկերն անվերջությունում է (d = F)
        </text>
      )}

      <text x="16" y="20" className="fill-slate-600 text-[12px] font-medium">
        {lensType === 'converging' ? 'Հավաքող ոսպնյակ' : 'Ցրող ոսպնյակ'} · F ={' '}
        {lensType === 'converging' ? `+${absF}` : `−${absF}`} {unitLabel}
      </text>
    </svg>
  );
};
