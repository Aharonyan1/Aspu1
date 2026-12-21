import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { OpticsDiagram } from './OpticsDiagram';

type LabMode = 'snell' | 'lens';

const MEDIA_PRESETS = [
  { label: 'Օդ', n: 1.0 },
  { label: 'Ջուր', n: 1.33 },
  { label: 'Ապակի', n: 1.5 },
  { label: 'Ադամանդ', n: 2.42 },
];

export const OpticsLab: React.FC = () => {
  const [mode, setMode] = useState<LabMode>('snell');

  // Snell's Law state
  const [n1, setN1] = useState<number>(1.0);
  const [n2, setN2] = useState<number>(1.5);
  const [angleInc, setAngleInc] = useState<number>(40);

  // Thin Lens state
  const [lensType, setLensType] = useState<'converging' | 'diverging'>(
    'converging'
  );
  const [absF, setAbsF] = useState<number>(20);
  const [objectDist, setObjectDist] = useState<number>(40);

  // Live Snell calculations
  const rad1 = (angleInc * Math.PI) / 180;
  const sinB = (n1 / n2) * Math.sin(rad1);
  const isTIR = sinB > 1 + 1e-6;
  const betaDeg = isTIR
    ? null
    : (Math.asin(Math.min(1, sinB)) * 180) / Math.PI;
  const criticalAngle =
    n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;

  // Live Thin Lens calculations
  const signedF = lensType === 'converging' ? absF : -absF;
  const invF = 1 / signedF - 1 / objectDist;
  const imgDist = Math.abs(invF) < 1e-4 ? Infinity : 1 / invF;
  const opticalPower = 100 / signedF; // diopters (since F is in cm)
  const magnification = isFinite(imgDist) ? Math.abs(imgDist / objectDist) : null;

  const imageDescription = !isFinite(imgDist)
    ? 'Պատկեր չի ձևավորվում (ճառագայթները զուգահեռ են)'
    : imgDist > 0
      ? `Իրական, շրջված, ${
          Math.abs((magnification ?? 1) - 1) < 0.04
            ? 'հավասար չափի'
            : (magnification ?? 1) > 1
              ? 'մեծացված'
              : 'փոքրացված'
        }`
      : `Կեղծ, ուղիղ, ${(magnification ?? 1) > 1 ? 'մեծացված' : 'փոքրացված'}`;

  const resetCurrent = () => {
    if (mode === 'snell') {
      setN1(1.0);
      setN2(1.5);
      setAngleInc(40);
    } else {
      setLensType('converging');
      setAbsF(20);
      setObjectDist(40);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">
            Ինտերակտիվ փորձարարական սրահ · 8-րդ դասարան
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Օպտիկական լաբորատորիա
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-2xl">
            Փոխի՛ր պարամետրերը և իրական ժամանակում դիտի՛ր լույսի բեկման ու բարակ
            ոսպնյակների օրենքների աշխատանքը։
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setMode('snell')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'snell'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Սնելի օրենք
          </button>
          <button
            type="button"
            onClick={() => setMode('lens')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'lens'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Բարակ ոսպնյակ
          </button>
        </div>
      </div>

      {/* Two-zone sandbox layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-start">
        {/* Left: Visual stage */}
        <div className="lg:col-span-7 space-y-4">
          {mode === 'snell' ? (
            <OpticsDiagram
              config={{
                type: 'refraction',
                n1,
                n2,
                angleInc,
                medium1Label: `Միջավայր 1 (n₁ = ${n1.toFixed(2)})`,
                medium2Label: `Միջավայր 2 (n₂ = ${n2.toFixed(2)})`,
                showCritical: true,
              }}
              revealResult={true}
            />
          ) : (
            <OpticsDiagram
              config={{
                type: 'thin_lens',
                lensType,
                focalLength: signedF,
                objectDist,
                unitLabel: 'սմ',
              }}
              revealResult={true}
            />
          )}

          {/* Live formula & quantitative readout */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            {mode === 'snell' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Անկման անկյուն</p>
                  <p className="text-lg font-semibold font-mono tabular-nums text-amber-700 mt-0.5">
                    α = {angleInc}°
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Բեկման անկյուն</p>
                  <p className="text-lg font-semibold font-mono tabular-nums text-sky-700 mt-0.5">
                    {isTIR ? 'ԼՆԱ' : `β = ${betaDeg?.toFixed(1)}°`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Սահմանային անկյուն</p>
                  <p className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {criticalAngle ? `${criticalAngle.toFixed(1)}°` : 'Չկա'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Արագությունը (v₂)</p>
                  <p className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                    {(3 / n2).toFixed(2)}×10⁸ մ/վ
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Կիզակետ (F)</p>
                    <p className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                      {signedF > 0 ? `+${signedF}` : signedF} սմ
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Պատկեր (f)</p>
                    <p className="text-lg font-semibold font-mono tabular-nums text-sky-700 mt-0.5">
                      {isFinite(imgDist)
                        ? `${imgDist > 0 ? '+' : ''}${imgDist.toFixed(1)} սմ`
                        : '∞'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Օպտիկական ուժ (D)</p>
                    <p className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                      {opticalPower > 0 ? '+' : ''}
                      {opticalPower.toFixed(2)} դպտր
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Մեծացում (Γ)</p>
                    <p className="text-lg font-semibold font-mono tabular-nums text-emerald-700 mt-0.5">
                      {magnification !== null
                        ? `${magnification.toFixed(2)}×`
                        : '—'}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-700 pt-3 border-t border-slate-100">
                  <span className="font-medium text-slate-900">
                    Պատկերի բնութագիր՝
                  </span>{' '}
                  {imageDescription}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Controls */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              {mode === 'snell' ? 'Կառավարման պարամետրեր' : 'Ոսպնյակի կարգավորումներ'}
            </h2>
            <button
              type="button"
              onClick={resetCurrent}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Վերականգնել
            </button>
          </div>

          {mode === 'snell' ? (
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="lab-angle" className="font-medium text-slate-800">
                    Անկման անկյուն (α)
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-amber-700">
                    {angleInc}°
                  </span>
                </div>
                <input
                  id="lab-angle"
                  type="range"
                  min={0}
                  max={82}
                  step={1}
                  value={angleInc}
                  onChange={(e) => setAngleInc(Number(e.target.value))}
                  className="optics-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="lab-n1" className="font-medium text-slate-800">
                    Առաջին միջավայր (n₁)
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {n1.toFixed(2)}
                  </span>
                </div>
                <input
                  id="lab-n1"
                  type="range"
                  min={1.0}
                  max={2.42}
                  step={0.01}
                  value={n1}
                  onChange={(e) => setN1(Number(e.target.value))}
                  className="optics-slider w-full"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {MEDIA_PRESETS.map((m) => (
                    <button
                      key={`n1-${m.label}`}
                      type="button"
                      onClick={() => setN1(m.n)}
                      className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        Math.abs(n1 - m.n) < 0.01
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="lab-n2" className="font-medium text-slate-800">
                    Երկրորդ միջավայր (n₂)
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-sky-700">
                    {n2.toFixed(2)}
                  </span>
                </div>
                <input
                  id="lab-n2"
                  type="range"
                  min={1.0}
                  max={2.42}
                  step={0.01}
                  value={n2}
                  onChange={(e) => setN2(Number(e.target.value))}
                  className="optics-slider w-full"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {MEDIA_PRESETS.map((m) => (
                    <button
                      key={`n2-${m.label}`}
                      type="button"
                      onClick={() => setN2(m.n)}
                      className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        Math.abs(n2 - m.n) < 0.01
                          ? 'bg-sky-700 text-white border-sky-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 space-y-1.5">
                <p className="font-mono text-xs text-slate-900 font-semibold">
                  n₁ · sin(α) = n₂ · sin(β)
                </p>
                <p>
                  {isTIR
                    ? 'Անկման անկյունը գերազանցել է սահմանային անկյունը, ուստի ճառագայթը ամբողջովին անդրադառնում է։'
                    : n2 > n1
                      ? 'Անցում նոսրից խիտ միջավայր. ճառագայթը մոտենում է նորմալին (β < α)։'
                      : n2 < n1
                        ? 'Անցում խիտից նոսր միջավայր. ճառագայթը հեռանում է նորմալից (β > α)։'
                        : 'Երկու միջավայրերը նույն խտությունն ունեն. ճառագայթը չի բեկվում։'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-sm font-medium text-slate-800 mb-2">
                  Ոսպնյակի տեսակ
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLensType('converging')}
                    className={`py-2.5 px-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      lensType === 'converging'
                        ? 'bg-sky-700 text-white border-sky-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Հավաքող (F &gt; 0)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLensType('diverging')}
                    className={`py-2.5 px-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      lensType === 'diverging'
                        ? 'bg-sky-700 text-white border-sky-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Ցրող (F &lt; 0)
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="lab-f" className="font-medium text-slate-800">
                    Կիզակետային հեռավորություն (|F|)
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {absF} սմ
                  </span>
                </div>
                <input
                  id="lab-f"
                  type="range"
                  min={10}
                  max={35}
                  step={1}
                  value={absF}
                  onChange={(e) => setAbsF(Number(e.target.value))}
                  className="optics-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="lab-d" className="font-medium text-slate-800">
                    Առարկայի հեռավորություն (d)
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-amber-700">
                    {objectDist} սմ
                  </span>
                </div>
                <input
                  id="lab-d"
                  type="range"
                  min={8}
                  max={70}
                  step={1}
                  value={objectDist}
                  onChange={(e) => setObjectDist(Number(e.target.value))}
                  className="optics-slider w-full"
                />
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 space-y-1.5">
                <p className="font-mono text-xs text-slate-900 font-semibold">
                  1/F = 1/d + 1/f · D = 1/F · Γ = |f|/d
                </p>
                <p>
                  {lensType === 'diverging'
                    ? 'Ցրող ոսպնյակը ցանկացած d-ի դեպքում տալիս է կեղծ, ուղիղ և փոքրացված պատկեր։'
                    : objectDist > 2 * absF
                      ? 'Քանի որ d > 2F, պատկերը ստացվում է F-ի և 2F-ի միջև՝ իրական, շրջված և փոքրացված։'
                      : objectDist === 2 * absF
                        ? 'Քանի որ d = 2F, պատկերը ստացվում է 2F-ում՝ իրական, շրջված և նույն չափի։'
                        : objectDist > absF
                          ? 'Քանի որ F < d < 2F, պատկերը ստացվում է 2F-ից այն կողմ՝ իրական, շրջված և մեծացված։'
                          : objectDist === absF
                            ? 'Քանի որ d = F, բեկված ճառագայթները զուգահեռ են և պատկերն անվերջությունում է։'
                            : 'Քանի որ d < F, հավաքող ոսպնյակն աշխատում է որպես խոշորացույց՝ տալով կեղծ, ուղիղ և մեծացված պատկեր։'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
