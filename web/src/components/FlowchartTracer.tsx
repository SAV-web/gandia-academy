import React, { useState } from 'react';
import { Play, SkipForward, RotateCcw, Bug, CheckCircle2, AlertTriangle } from 'lucide-react';

interface TraceSnapshot {
  stepTitle: string;
  nodeId: string;
  vars: Record<string, string | number>;
  outputLog: string[];
  pseudoLine: number;
  note: string;
}

const PA1_LISTA = [4, 1, 7, 5, 9];

function generatePA1Trace(useBuggyCondition: boolean): TraceSnapshot[] {
  const snaps: TraceSnapshot[] = [];
  const tamaño = PA1_LISTA.length;
  let val_max = 0;
  let pos = 0;
  const log: string[] = [];

  snaps.push({
    stepTitle: 'Inicio y Entrada',
    nodeId: 'start',
    vars: { lista: '[4, 1, 7, 5, 9]', val_max: 0, tamaño, pos: 0 },
    outputLog: [...log],
    pseudoLine: 0,
    note: 'Inicializamos val_max = 0, tamaño = 5 y pos = 0 (primer índice).',
  });

  while (useBuggyCondition ? pos < tamaño - 1 : pos <= tamaño - 1) {
    snaps.push({
      stepTitle: `Rombo bucle: ¿pos (${pos}) ${useBuggyCondition ? '<' : '<='} ${tamaño - 1}? → Sí`,
      nodeId: 'loop_cond',
      vars: { lista: `[..., ${PA1_LISTA[pos]}, ...]`, val_max, tamaño, pos, 'lista[pos]': PA1_LISTA[pos] },
      outputLog: [...log],
      pseudoLine: 1,
      note: `La condición se cumple. Evaluamos el elemento en índice ${pos} (valor ${PA1_LISTA[pos]}).`,
    });

    const curr = PA1_LISTA[pos];
    if (curr > val_max) {
      snaps.push({
        stepTitle: `¿${curr} > ${val_max}? → Sí (Actualiza máximo)`,
        nodeId: 'if_gt',
        vars: { val_max: curr, tamaño, pos, 'lista[pos]': curr },
        outputLog: [...log],
        pseudoLine: 3,
        note: `Como ${curr} > ${val_max}, actualizamos val_max = ${curr}.`,
      });
      val_max = curr;
    } else {
      snaps.push({
        stepTitle: `¿${curr} > ${val_max}? → No (Mantiene máximo)`,
        nodeId: 'if_gt',
        vars: { val_max, tamaño, pos, 'lista[pos]': curr },
        outputLog: [...log],
        pseudoLine: 2,
        note: `Como ${curr} no supera a ${val_max}, no modificamos val_max.`,
      });
    }

    pos = pos + 1;
    snaps.push({
      stepTitle: `Incremento: pos = ${pos}`,
      nodeId: 'inc',
      vars: { val_max, tamaño, pos },
      outputLog: [...log],
      pseudoLine: 4,
      note: `Avanzamos al siguiente índice (pos = ${pos}) y volvemos al rombo del bucle.`,
    });
  }

  log.push(`Salida: val_max = ${val_max}`);
  snaps.push({
    stepTitle: `Rombo bucle: ¿pos (${pos}) ${useBuggyCondition ? '<' : '<='} ${tamaño - 1}? → No (Fin)`,
    nodeId: 'end',
    vars: { val_max, tamaño, pos },
    outputLog: [...log],
    pseudoLine: 5,
    note: useBuggyCondition
      ? `¡ERROR LÓGICO! Se detuvo en pos=4 sin evaluar lista[4]=9. Devolvió ${val_max} en vez de 9.`
      : `¡Correcto! Evaluó los 5 elementos (índices 0 a 4) y devolvió el máximo real: ${val_max}.`,
  });

  return snaps;
}

function generateReverseExam1Trace(): TraceSnapshot[] {
  const lista = ['Factura A', 'Factura B', 'Factura C'];
  const snaps: TraceSnapshot[] = [];
  let pos = lista.length - 1;
  const log: string[] = [];

  snaps.push({
    stepTitle: 'Inicio: pos = len(lista) - 1',
    nodeId: 'start',
    vars: { tamaño: lista.length, pos },
    outputLog: [...log],
    pseudoLine: 0,
    note: 'Para recorrer desde el último elemento hasta el primero, empezamos en índice 2 (tamaño - 1).',
  });

  while (pos >= 0) {
    snaps.push({
      stepTitle: `¿pos (${pos}) >= 0? → Sí`,
      nodeId: 'loop_cond',
      vars: { pos, 'lista[pos]': lista[pos] },
      outputLog: [...log],
      pseudoLine: 1,
      note: `pos=${pos} es >= 0. Entramos al cuerpo del bucle.`,
    });
    log.push(`print(lista[${pos}]) -> "${lista[pos]}"`);
    snaps.push({
      stepTitle: `Salida parcial: muestra "${lista[pos]}"`,
      nodeId: 'if_gt',
      vars: { pos, 'lista[pos]': lista[pos] },
      outputLog: [...log],
      pseudoLine: 2,
      note: `Imprimimos el elemento "${lista[pos]}".`,
    });
    pos = pos - 1;
    snaps.push({
      stepTitle: `Decremento: pos = ${pos}`,
      nodeId: 'inc',
      vars: { pos },
      outputLog: [...log],
      pseudoLine: 3,
      note: `Restamos 1 a pos (ahora pos = ${pos}). Si no restáramos, sería un bucle infinito.`,
    });
  }

  snaps.push({
    stepTitle: `¿pos (${pos}) >= 0? → No (Fin)`,
    nodeId: 'end',
    vars: { pos },
    outputLog: [...log],
    pseudoLine: 4,
    note: 'pos=-1 ya no cumple >= 0. Lista recorrida completa en orden inverso.',
  });

  return snaps;
}

interface FlowchartTracerProps {
  pa1Done: boolean;
  bugDone: boolean;
  onCompletePA1: () => void;
  onCompleteBugChallenge: () => void;
}

export const FlowchartTracer: React.FC<FlowchartTracerProps> = ({
  pa1Done,
  bugDone,
  onCompletePA1,
  onCompleteBugChallenge,
}) => {
  const [scenario, setScenario] = useState<'pa1_ok' | 'pa1_bug' | 'exam1_rev'>('pa1_ok');
  const [stepIdx, setStepIdx] = useState(0);
  const [bugAnswer, setBugAnswer] = useState<string | null>(null);

  const snaps =
    scenario === 'pa1_ok'
      ? generatePA1Trace(false)
      : scenario === 'pa1_bug'
      ? generatePA1Trace(true)
      : generateReverseExam1Trace();

  const current = snaps[Math.min(stepIdx, snaps.length - 1)];

  const switchScenario = (next: 'pa1_ok' | 'pa1_bug' | 'exam1_rev') => {
    setScenario(next);
    setStepIdx(0);
  };

  const handleNext = () => {
    const nextIdx = Math.min(stepIdx + 1, snaps.length - 1);
    setStepIdx(nextIdx);
    if (nextIdx === snaps.length - 1 && scenario === 'pa1_ok') {
      onCompletePA1();
    }
  };

  const handleFinishAll = () => {
    setStepIdx(snaps.length - 1);
    if (scenario === 'pa1_ok') {
      onCompletePA1();
    }
  };

  const pseudoLines =
    scenario === 'exam1_rev'
      ? [
          'pos <- tamaño(lista) - 1',
          'mientras pos >= 0',
          '    mostrar lista[pos]',
          '    pos <- pos - 1',
          'Fin',
        ]
      : [
          'val_max <- 0; pos <- 0; tamaño <- 5',
          `mientras pos ${scenario === 'pa1_bug' ? '<' : '<='} tamaño - 1`,
          '    si lista[pos] > val_max',
          '        val_max <- lista[pos]',
          '    pos <- pos + 1',
          'devolver val_max',
        ];

  const boxStyle = (id: string) =>
    current.nodeId === id
      ? 'stroke-blue-500 fill-blue-500/20 stroke-[2.5]'
      : 'stroke-slate-400 dark:stroke-slate-600 fill-white dark:fill-slate-800 stroke-[1.5]';

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Simulador de Diagramas de Flujo UPV (PA1 y Examen 1)
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Ejecuta la Traza Paso a Paso
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {pa1Done && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Traza PA1
            </span>
          )}
          {bugDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Bug Off-by-One
            </span>
          )}
        </div>
      </div>

      {/* Scenario Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => switchScenario('pa1_ok')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
            scenario === 'pa1_ok'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          1. PA1 Máximo (pos &lt;= tamaño - 1)
        </button>
        <button
          onClick={() => switchScenario('pa1_bug')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition inline-flex items-center gap-1.5 ${
            scenario === 'pa1_bug'
              ? 'bg-rose-600 text-white'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
          }`}
        >
          <Bug className="w-3.5 h-3.5" /> 2. Trampa PA1 (pos &lt; tamaño - 1)
        </button>
        <button
          onClick={() => switchScenario('exam1_rev')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
            scenario === 'exam1_rev'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          3. EXAMEN 1 P1 (Lista al revés con while)
        </button>
      </div>

      {/* Visual Diagram + Live Trace Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* SVG Diagram */}
        <div className="lg:col-span-6 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <svg viewBox="0 0 420 310" className="w-full h-auto">
            {/* Inicio */}
            <rect x="145" y="10" width="130" height="32" rx="16" className={boxStyle('start')} />
            <text x="210" y="30" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">
              {scenario === 'exam1_rev' ? 'Inicio (pos=n-1)' : 'Inicio (val_max=0, pos=0)'}
            </text>
            <line x1="210" y1="42" x2="210" y2="62" stroke="#94a3b8" strokeWidth="1.5" />

            {/* Rombo Bucle */}
            <polygon points="210,62 300,100 210,138 120,100" className={boxStyle('loop_cond')} />
            <text x="210" y="104" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-semibold">
              {scenario === 'exam1_rev'
                ? '¿pos >= 0?'
                : scenario === 'pa1_bug'
                ? '¿pos < tam - 1?'
                : '¿pos <= tam - 1?'}
            </text>

            {/* Rama Sí -> Evaluación */}
            <line x1="210" y1="138" x2="210" y2="162" stroke="#10b981" strokeWidth="1.5" />
            <text x="220" y="154" className="fill-emerald-600 text-[10px] font-bold">Sí</text>

            {scenario === 'exam1_rev' ? (
              <>
                <polygon points="145,162 285,162 275,198 135,198" className={boxStyle('if_gt')} />
                <text x="210" y="184" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">
                  Salida: lista[pos]
                </text>
              </>
            ) : (
              <>
                <polygon points="210,158 300,192 210,226 120,192" className={boxStyle('if_gt')} />
                <text x="210" y="196" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-semibold">
                  ¿lista[pos] &gt; val_max?
                </text>
              </>
            )}

            {/* Actualización índice */}
            <line x1="210" y1={scenario === 'exam1_rev' ? 198 : 226} x2="210" y2="246" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="145" y="246" width="130" height="32" rx="4" className={boxStyle('inc')} />
            <text x="210" y="266" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">
              {scenario === 'exam1_rev' ? 'pos = pos - 1' : 'pos = pos + 1'}
            </text>

            {/* Flecha retorno bucle */}
            <polyline
              points="145,262 65,262 65,100 120,100"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.5"
              strokeDasharray="4 2"
            />
            <text x="45" y="185" className="fill-blue-600 dark:fill-blue-400 text-[9px] font-bold">Bucle</text>

            {/* Rama No -> Salida / Fin */}
            <polyline points="300,100 355,100 355,250" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
            <text x="315" y="94" className="fill-rose-500 text-[10px] font-bold">No</text>
            <rect x="305" y="250" width="100" height="34" rx="17" className={boxStyle('end')} />
            <text x="355" y="271" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-semibold">
              Fin / Salida
            </text>
          </svg>
        </div>

        {/* Trace & Pseudocode */}
        <div className="lg:col-span-6 space-y-3">
          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleNext}
              disabled={stepIdx >= snaps.length - 1}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white cursor-pointer"
            >
              <SkipForward className="w-4 h-4" /> Siguiente Paso ({stepIdx + 1}/{snaps.length})
            </button>
            <button
              onClick={handleFinishAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> Ejecutar Traza
            </button>
            <button
              onClick={() => setStepIdx(0)}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-200 dark:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
            </button>
          </div>

          {/* Step explanation */}
          <div
            className={`p-3 rounded-xl border text-xs ${
              scenario === 'pa1_bug' && current.nodeId === 'end'
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                : 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="font-bold mb-1">{current.stepTitle}</div>
            <div>{current.note}</div>
          </div>

          {/* Variables table */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
              Tabla de Traza (Memoria en Vivo)
            </div>
            <div className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              {Object.entries(current.vars).map(([k, v]) => (
                <div key={k} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-500">{k}</div>
                  <div className="font-bold text-slate-900 dark:text-white">{String(v)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Pseudocode sync */}
          <div className="rounded-xl bg-slate-950 p-3 text-xs font-mono space-y-1">
            <div className="text-[10px] uppercase text-slate-400 mb-1">Pseudocódigo UPV sincronizado:</div>
            {pseudoLines.map((line, i) => (
              <div
                key={i}
                className={`px-2 py-0.5 rounded ${
                  current.pseudoLine === i ? 'bg-blue-600/40 text-white font-bold' : 'text-slate-400'
                }`}
              >
                {line}
              </div>
            ))}
          </div>

          {current.outputLog.length > 0 && (
            <div className="p-2.5 rounded-xl bg-slate-900 text-emerald-300 text-xs font-mono">
              {current.outputLog.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Micro-challenge off-by-one */}
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
        <div className="flex items-center gap-2 font-bold text-sm text-amber-900 dark:text-amber-200 mb-2">
          <AlertTriangle className="w-4 h-4" />
          Pregunta de Examen PA1: Si cambiamos `pos &lt;= tamaño - 1` por `pos &lt; tamaño - 1` en `[4, 1, 7, 5, 9]`, ¿qué devuelve el algoritmo?
        </div>
        <div className="flex flex-wrap gap-2">
          {['9 (el máximo real)', '7 (se salta el último elemento)', 'Error IndexError'].map((opt) => (
            <button
              key={opt}
              onClick={() => {
                setBugAnswer(opt);
                if (opt.startsWith('7')) onCompleteBugChallenge();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                bugAnswer === opt
                  ? opt.startsWith('7')
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {bugAnswer && (
          <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            {bugAnswer.startsWith('7')
              ? '¡Exacto! El índice 4 (valor 9) nunca se evalúa. Ese error lógico ("off-by-one") es clásico en examen.'
              : 'Pruébalo en la pestaña "2. Trampa PA1 (pos < tamaño - 1)" arriba y observa en qué índice se detiene.'}
          </p>
        )}
      </div>
    </div>
  );
};
