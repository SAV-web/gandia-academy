import React, { useState } from 'react';
import { CheckCircle2, ArrowRight, Sparkles, XCircle } from 'lucide-react';

interface EPSCase {
  id: string;
  title: string;
  prompt: string;
  expectedEntrada: string;
  expectedProceso: string;
  expectedSalida: string;
  entradaOptions: string[];
  procesoOptions: string[];
  salidaOptions: string[];
}

const EPS_CASES: EPSCase[] = [
  {
    id: 'eps_descanso',
    title: 'Práctica 1 (Guiado A): Días de Descanso',
    prompt: 'La empresa asigna 0, 1 o 2 días extra de descanso revisando las horas semanales y la edad de cada empleado.',
    expectedEntrada: 'edad, horas',
    expectedProceso: 'calcular_dias_descanso()',
    expectedSalida: 'dias',
    entradaOptions: ['edad, horas', 'dias, salario', 'lista_empleados'],
    procesoOptions: ['calcular_dias_descanso()', 'enviar_nomina()', 'ordenar_horas()'],
    salidaOptions: ['dias', 'horas_extra', 'edad'],
  },
  {
    id: 'eps_compras',
    title: 'Práctica 1 (Guiado B): Compras > 1.000€',
    prompt: 'Dada una lista con todas las compras del año, determinar cuántas superan los 1.000€.',
    expectedEntrada: 'lista_compras',
    expectedProceso: 'contar_compras_importantes()',
    expectedSalida: 'cuantas',
    entradaOptions: ['compra_unica', 'lista_compras', 'cuantas, umbral'],
    procesoOptions: ['contar_compras_importantes()', 'sumar_iva()', 'borrar_compras()'],
    salidaOptions: ['lista_compras', 'cuantas', 'mayor_compra'],
  },
  {
    id: 'eps_vip',
    title: 'Práctica 1 (Ej.1): Descuento y Beneficio VIP',
    prompt: 'Recibe el monto de compra y si el cliente es VIP. Aplica 10% si supera 100€, avisa por correo si además es VIP y devuelve el monto final.',
    expectedEntrada: 'monto_compra, es_vip',
    expectedProceso: 'procesar_compra_vip()',
    expectedSalida: 'monto_final',
    entradaOptions: ['monto_final', 'monto_compra, es_vip', 'correo_cliente'],
    procesoOptions: ['procesar_compra_vip()', 'contar_clientes()', 'listar_vip()'],
    salidaOptions: ['es_vip', 'monto_final', 'descuento_fijo'],
  },
];

interface EPSBuilderProps {
  isCompleted: boolean;
  onComplete: () => void;
}

export const EPSBuilder: React.FC<EPSBuilderProps> = ({ isCompleted, onComplete }) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [entrada, setEntrada] = useState('');
  const [proceso, setProceso] = useState('');
  const [salida, setSalida] = useState('');
  const [solvedCases, setSolvedCases] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const current = EPS_CASES[caseIdx];

  const handleSelectCase = (idx: number) => {
    setCaseIdx(idx);
    setEntrada('');
    setProceso('');
    setSalida('');
    setFeedback(null);
  };

  const handleCheck = () => {
    if (
      entrada === current.expectedEntrada &&
      proceso === current.expectedProceso &&
      salida === current.expectedSalida
    ) {
      const updated = solvedCases.includes(current.id)
        ? solvedCases
        : [...solvedCases, current.id];
      setSolvedCases(updated);
      setFeedback({
        ok: true,
        msg: `¡Exacto! Notación UPV perfecta: ${entrada} -> ${proceso} -> ${salida}`,
      });
      if (updated.length === EPS_CASES.length) {
        onComplete();
      }
    } else {
      setFeedback({
        ok: false,
        msg: 'Revisa qué datos entran al sistema (E), qué acción los transforma (P) y qué resultado devuelve (S).',
      });
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Laboratorio Interactivo · Modelo E.P.S.
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Constructor de Caja Negra UPV ({solvedCases.length}/{EPS_CASES.length})
          </h3>
        </div>
        {isCompleted && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
            <CheckCircle2 className="w-4 h-4" /> Reto Completado
          </span>
        )}
      </div>

      {/* Selector de casos */}
      <div className="flex flex-wrap gap-2 mb-4">
        {EPS_CASES.map((c, idx) => {
          const done = solvedCases.includes(c.id);
          return (
            <button
              key={c.id}
              onClick={() => handleSelectCase(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition flex items-center gap-1.5 ${
                idx === caseIdx
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              Caso {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 mb-5">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">{current.title}</p>
        <p className="text-sm text-slate-800 dark:text-slate-200">{current.prompt}</p>
      </div>

      {/* Visual E -> P -> S Diagram */}
      <div className="grid grid-cols-1 md:grid-cols-5 items-center gap-3 mb-5">
        <div className="md:col-span-1 p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
          <div className="text-[11px] font-bold uppercase text-sky-700 dark:text-sky-300 mb-2">
            1. Entrada (E)
          </div>
          <select
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            aria-label="Seleccionar Entrada"
            className="w-full text-xs font-mono p-2 rounded-lg bg-white dark:bg-slate-900 border border-sky-300 dark:border-sky-700"
          >
            <option value="">Elige entrada...</option>
            {current.entradaOptions.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        <div className="hidden md:flex justify-center">
          <ArrowRight className="w-5 h-5 text-slate-400" />
        </div>

        <div className="md:col-span-1 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
          <div className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300 mb-2">
            2. Proceso (P)
          </div>
          <select
            value={proceso}
            onChange={(e) => setProceso(e.target.value)}
            aria-label="Seleccionar Proceso"
            className="w-full text-xs font-mono p-2 rounded-lg bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700"
          >
            <option value="">Elige función...</option>
            {current.procesoOptions.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        <div className="hidden md:flex justify-center">
          <ArrowRight className="w-5 h-5 text-slate-400" />
        </div>

        <div className="md:col-span-1 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
          <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300 mb-2">
            3. Salida (S)
          </div>
          <select
            value={salida}
            onChange={(e) => setSalida(e.target.value)}
            aria-label="Seleccionar Salida"
            className="w-full text-xs font-mono p-2 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700"
          >
            <option value="">Elige salida...</option>
            {current.salidaOptions.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Preview line */}
      <div className="p-3 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs mb-4 flex items-center justify-between flex-wrap gap-2">
        <span>
          # {entrada || '???'} → {proceso || '???()'} → {salida || '???'}
        </span>
        <button
          onClick={handleCheck}
          className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-sans font-semibold cursor-pointer inline-flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" /> Comprobar E.P.S.
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};
