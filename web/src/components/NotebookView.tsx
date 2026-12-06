import React, { useState } from 'react';
import { BookOpen, CheckSquare, Square, AlertTriangle } from 'lucide-react';
import { NOTEBOOK_CARDS } from '../data/notebookCards';

interface NotebookViewProps {
  checkedIds: string[];
  onToggle: (id: string) => void;
}

type FilterTab = 'all' | 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4' | 'pending';

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'mundo1', label: 'Bloque 1' },
  { id: 'mundo2', label: 'Bloque 2' },
  { id: 'mundo3', label: 'Bloque 3' },
  { id: 'mundo4', label: 'Bloque 4' },
  { id: 'pending', label: 'Pendientes de copiar' },
];

const WORLD_LABELS: Record<'mundo1' | 'mundo2' | 'mundo3' | 'mundo4', string> = {
  mundo1: 'Bloque 1 · Fundamentos y Flujos',
  mundo2: 'Bloque 2 · Python Base y Examen 1',
  mundo3: 'Bloque 3 · Ficheros y Office',
  mundo4: 'Bloque 4 · Fechas, Odoo e IA',
};

export const NotebookView: React.FC<NotebookViewProps> = ({ checkedIds, onToggle }) => {
  const [filter, setFilter] = useState<FilterTab>('all');

  const copiedCount = NOTEBOOK_CARDS.filter((c) => checkedIds.includes(c.id)).length;
  const percent = Math.round((copiedCount / NOTEBOOK_CARDS.length) * 100);

  const visibleCards = NOTEBOOK_CARDS.filter((card) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !checkedIds.includes(card.id);
    return card.world === filter;
  });

  return (
    <div className="space-y-6">
      {/* Editorial Header + Progress Bar */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <BookOpen className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-extrabold text-[var(--ink-primary)]">
              Tu chuleta legal: 16 fichas clave para copiar a mano
            </h2>
            <p className="text-sm text-[var(--ink-muted)] mt-1.5 max-w-[70ch] leading-relaxed">
              Según la normativa oficial de la UPV, en las pruebas escritas{' '}
              <strong className="text-[var(--ink-primary)]">
                solo puedes llevar tu libreta cosida o de espiral escrita íntegramente a mano
              </strong>{' '}
              (sin hojas sueltas, sin código impreso y sin IA). Copia estas 16 plantillas paso a paso y márcalas conforme las tengas listas en papel (+10 XP cada una).
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[200px] max-w-sm">
                <div className="flex justify-between text-sm font-semibold tabular-nums mb-1.5">
                  <span className="text-[var(--ink-primary)]">Progreso de tu libreta física</span>
                  <span className="text-[var(--accent-primary)]">
                    {copiedCount} / {NOTEBOOK_CARDS.length} ({percent}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--surface-tint)] overflow-hidden">
                  <div
                    className="h-full ui-transition"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: percent === 100 ? 'var(--accent-success)' : 'var(--accent-primary)',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Connected Tab Filter */}
        <div
          role="tablist"
          aria-label="Filtrar fichas de la libreta por bloque"
          className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)] mt-5 -mx-5 sm:-mx-6 px-5 sm:px-6"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`ui-transition px-3.5 py-2 text-sm font-medium border-b-2 -mb-px cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold'
                    : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid */}
      {visibleCards.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-8 text-center text-sm text-[var(--ink-muted)]">
          Ya has marcado todas las fichas como copiadas a mano. Revisa tu libreta antes del examen para asegurarte de que no lleva hojas sueltas.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleCards.map((card) => {
            const checked = checkedIds.includes(card.id);
            return (
              <article
                key={card.id}
                className={`ui-transition rounded-xl border p-5 flex flex-col justify-between ${
                  checked
                    ? 'bg-emerald-500/5 border-emerald-500/40'
                    : 'bg-[var(--surface-panel)] border-[var(--border-hairline)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="text-[13px] font-semibold text-[var(--accent-primary)]">
                        {WORLD_LABELS[card.world]}
                      </div>
                      <h3 className="font-bold text-base text-[var(--ink-primary)] mt-0.5">{card.title}</h3>
                    </div>
                    <button
                      onClick={() => onToggle(card.id)}
                      className={`ui-transition inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg border cursor-pointer shrink-0 ${
                        checked
                          ? 'bg-[var(--accent-success)] text-white border-transparent'
                          : 'bg-[var(--surface-tint)] text-[var(--ink-primary)] border-[var(--border-hairline)] hover:border-[var(--ink-muted)]'
                      }`}
                    >
                      {checked ? (
                        <>
                          <CheckSquare className="w-4 h-4" /> Copiada
                        </>
                      ) : (
                        <>
                          <Square className="w-4 h-4 text-[var(--ink-muted)]" /> Marcar
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-[var(--ink-muted)] mb-3">{card.summary}</p>
                  <pre className="p-3.5 rounded-lg bg-slate-950 text-emerald-200 text-[13px] font-mono overflow-x-auto leading-5 mb-3">
                    <code>{card.codeOrFormula}</code>
                  </pre>
                </div>

                <div className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300 font-medium pt-2 border-t border-[var(--border-hairline)]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{card.examWarning}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
