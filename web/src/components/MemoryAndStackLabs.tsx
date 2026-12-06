import React, { useState } from 'react';
import { Layers, ArrowRightLeft, Cpu, CheckCircle2, Play, RotateCcw } from 'lucide-react';

interface Mundo2LabsProps {
  memoryDone: boolean;
  callstackDone: boolean;
  bubbleDone: boolean;
  onCompleteMemory: () => void;
  onCompleteCallstack: () => void;
  onCompleteBubble: () => void;
}

export const MemoryAndStackLabs: React.FC<Mundo2LabsProps> = ({
  memoryDone,
  callstackDone,
  bubbleDone,
  onCompleteMemory,
  onCompleteCallstack,
  onCompleteBubble,
}) => {
  // 1. Memory Aliasing Lab
  const [copyMode, setCopyMode] = useState<'ref' | 'slice'>('ref');
  const [mutated, setMutated] = useState(false);

  const handleMutate = (mode: 'ref' | 'slice') => {
    setCopyMode(mode);
    setMutated(true);
    onCompleteMemory();
  };

  // 2. Call Stack Lab (P4 actividades_1.py)
  const STACK_STEPS = [
    { line: 'nombre = "Global"', stack: ['Global (nombre="Global")'], out: ['1. En ambito global: nombre = Global'] },
    { line: 'funcion_principal()', stack: ['Global (nombre="Global")', 'funcion_principal (nombre="Principal")'], out: ['1. En ambito global: nombre = Global', '2. Inicio de funcion_principal: nombre = Principal'] },
    { line: 'funcion_interna()', stack: ['Global (nombre="Global")', 'funcion_principal (nombre="Principal")', 'funcion_interna (nombre="Interno")'], out: ['1. En ambito global: nombre = Global', '2. Inicio de funcion_principal: nombre = Principal', '3. Dentro de funcion_interna: nombre = Interno'] },
    { line: 'Fin funcion_interna -> desapila', stack: ['Global (nombre="Global")', 'funcion_principal (nombre="Principal")'], out: ['1. En ambito global: nombre = Global', '2. Inicio de funcion_principal: nombre = Principal', '3. Dentro de funcion_interna: nombre = Interno', '4. Fin de funcion_principal: nombre = Principal'] },
    { line: 'Fin funcion_principal -> vuelve a Global', stack: ['Global (nombre="Global")'], out: ['1. En ambito global: nombre = Global', '2. Inicio de funcion_principal: nombre = Principal', '3. Dentro de funcion_interna: nombre = Interno', '4. Fin de funcion_principal: nombre = Principal', '5. De vuelta al ambito global: nombre = Global'] },
  ];
  const [stackStep, setStackStep] = useState(0);

  // 3. Bubble Sort Visualizer
  const [arr, setArr] = useState<number[]>([8, 3, 5, 1, 9]);
  const [passIdx, setPassIdx] = useState(0);
  const [compareIdx, setCompareIdx] = useState(0);
  const [bubbleOrder, setBubbleOrder] = useState<'creciente' | 'decreciente'>('creciente');
  const [sortedDone, setSortedDone] = useState(false);

  const resetBubble = (ord: 'creciente' | 'decreciente' = bubbleOrder) => {
    setBubbleOrder(ord);
    setArr([8, 3, 5, 1, 9]);
    setPassIdx(0);
    setCompareIdx(0);
    setSortedDone(false);
  };

  const stepBubble = () => {
    if (sortedDone) return;
    const nextArr = [...arr];
    const n = nextArr.length;
    const shouldSwap =
      bubbleOrder === 'creciente'
        ? nextArr[compareIdx] > nextArr[compareIdx + 1]
        : nextArr[compareIdx] < nextArr[compareIdx + 1];

    if (shouldSwap) {
      [nextArr[compareIdx], nextArr[compareIdx + 1]] = [
        nextArr[compareIdx + 1],
        nextArr[compareIdx],
      ];
    }
    setArr(nextArr);

    let nextJ = compareIdx + 1;
    let nextI = passIdx;
    if (nextJ >= n - 1 - passIdx) {
      nextJ = 0;
      nextI = passIdx + 1;
    }
    if (nextI >= n - 1) {
      setSortedDone(true);
      onCompleteBubble();
    } else {
      setPassIdx(nextI);
      setCompareIdx(nextJ);
    }
  };

  return (
    <div className="space-y-6">
      {/* LAB 1: Memoria y Referencias */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Tema 2.1 &amp; 2.4 · Gestión de Memoria
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-500" />
              Etiquetas vs Objetos: `eggs = spam` frente a `eggs = spam[:]`
            </h3>
          </div>
          {memoryDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
          En Python, una variable es una <strong>etiqueta</strong> que apunta a un objeto en memoria. Prueba ambos botones para ver qué ocurre cuando modificas <code>eggs[1] = "VIP"</code>:
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => handleMutate('ref')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${
              copyMode === 'ref' && mutated
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            Probar `eggs = spam` (Copia referencia)
          </button>
          <button
            onClick={() => handleMutate('slice')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${
              copyMode === 'slice' && mutated
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            Probar `eggs = spam[:]` / `.copy()` (Copia real)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs">
          <div>
            <div className="text-slate-500 mb-1">Código ejecutado:</div>
            <pre className="text-slate-800 dark:text-slate-200 leading-5">
{`spam = ["Ana", "Luis", "Pedro"]
eggs = ${copyMode === 'ref' ? 'spam' : 'spam[:]'}
${mutated ? 'eggs[1] = "VIP"' : '# Pulsa un botón arriba para mutar eggs[1]'}`}
            </pre>
          </div>
          <div className="space-y-2">
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="font-bold text-blue-600 dark:text-blue-400">spam → </span>
              <span>
                {!mutated
                  ? '["Ana", "Luis", "Pedro"]'
                  : copyMode === 'ref'
                  ? '["Ana", "VIP", "Pedro"]  ⚠️ ¡Cambió también!'
                  : '["Ana", "Luis", "Pedro"]  ✅ Intacta'}
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="font-bold text-indigo-600 dark:text-indigo-400">eggs → </span>
              <span>{mutated ? '["Ana", "VIP", "Pedro"]' : '["Ana", "Luis", "Pedro"]'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* LAB 2: Pila de Llamadas (Call Stack) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Tema 2.3 &amp; Práctica 4 · Ámbitos Local vs Global
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-500" />
              Simulador de Pila de Llamadas (Call Stack)
            </h3>
          </div>
          {callstackDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            onClick={() => {
              const next = Math.min(stackStep + 1, STACK_STEPS.length - 1);
              setStackStep(next);
              if (next === STACK_STEPS.length - 1) onCompleteCallstack();
            }}
            disabled={stackStep >= STACK_STEPS.length - 1}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Siguiente llamada ({stackStep + 1}/{STACK_STEPS.length})
          </button>
          <button
            onClick={() => setStackStep(0)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-slate-200 dark:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reiniciar pila
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-500 mb-2">
              Pila de Ejecución (el último en entrar es el primero en salir):
            </div>
            <div className="flex flex-col-reverse gap-2 min-h-[140px]">
              {STACK_STEPS[stackStep].stack.map((frame, i) => (
                <div
                  key={i}
                  className={`p-2.5 rounded-lg text-xs font-mono border ${
                    i === STACK_STEPS[stackStep].stack.length - 1
                      ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {frame}
                </div>
              ))}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs">
            <div className="text-slate-400 mb-2">Salida en consola (P4 Actividad 1):</div>
            {STACK_STEPS[stackStep].out.map((line, i) => (
              <div key={i} className="leading-6">{line}</div>
            ))}
          </div>
        </div>
      </div>

      {/* LAB 3: Bubble Sort Visualizer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Actividad Práctica · Algoritmo de Burbuja
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-amber-500" />
              Visualizador Paso a Paso de Bubble Sort
            </h3>
          </div>
          {bubbleDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            onClick={() => resetBubble('creciente')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              bubbleOrder === 'creciente' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            Orden Creciente
          </button>
          <button
            onClick={() => resetBubble('decreciente')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              bubbleOrder === 'decreciente' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            Orden Decreciente
          </button>
          <button
            onClick={stepBubble}
            disabled={sortedDone}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Comparar / Intercambiar
          </button>
          <button
            onClick={() => resetBubble(bubbleOrder)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs bg-slate-200 dark:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
          </button>
        </div>

        <div className="flex items-end justify-center gap-3 h-36 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          {arr.map((val, idx) => {
            const isComparing = !sortedDone && (idx === compareIdx || idx === compareIdx + 1);
            const isLocked = sortedDone || idx >= arr.length - passIdx;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div
                  style={{ height: `${val * 10 + 18}px` }}
                  className={`w-11 rounded-t-lg flex items-start justify-center pt-1.5 text-xs font-bold transition-all ${
                    isComparing
                      ? 'bg-amber-500 text-white scale-105 shadow-md'
                      : isLocked
                      ? 'bg-emerald-500 text-white'
                      : 'bg-blue-500 text-white'
                  }`}
                >
                  {val}
                </div>
                <span className="text-[10px] font-mono text-slate-500">[{idx}]</span>
              </div>
            );
          })}
        </div>

        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
          {sortedDone
            ? `¡Lista ordenada (${bubbleOrder}): [${arr.join(', ')}]! Ahora impleméntalo abajo sin usar .sort() ni sorted().`
            : `Pasada ${passIdx + 1} · Comparando índices [${compareIdx}] (${arr[compareIdx]}) y [${compareIdx + 1}] (${arr[compareIdx + 1]}).`}
        </p>
      </div>
    </div>
  );
};
