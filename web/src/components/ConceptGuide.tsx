import React, { useState, useEffect } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Lightbulb, ShieldCheck } from 'lucide-react';
import type { ConceptLesson } from '../data/concepts';

interface ConceptGuideProps {
  lessons: ConceptLesson[];
  worldKey: string;
}

export const ConceptGuide: React.FC<ConceptGuideProps> = ({ lessons, worldKey }) => {
  const [openId, setOpenId] = useState<string | null>(lessons[0]?.id ?? null);

  useEffect(() => {
    setOpenId(lessons[0]?.id ?? null);
  }, [worldKey, lessons]);

  if (lessons.length === 0) return null;

  return (
    <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-[var(--accent-primary)]" />
          <h3 className="text-base font-bold text-[var(--ink-primary)]">
            Explicación paso a paso desde cero
          </h3>
        </div>
        <span className="text-sm text-[var(--ink-muted)]">
          Haz clic en cada punto antes de pasar a los ejercicios
        </span>
      </div>

      <div className="divide-y divide-[var(--border-hairline)]">
        {lessons.map((lesson, idx) => {
          const isOpen = openId === lesson.id;
          return (
            <div key={lesson.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : lesson.id)}
                className="ui-transition w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[var(--surface-tint)]/50 cursor-pointer"
              >
                <span className="font-semibold text-sm sm:text-base text-[var(--ink-primary)] tabular-nums">
                  {idx + 1}. {lesson.title}
                </span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 space-y-4">
                  {/* Analogía rápida */}
                  <div className="rounded-lg bg-[var(--surface-tint)] px-4 py-3 text-sm text-[var(--ink-primary)] flex items-start gap-2.5 max-w-[68ch]">
                    <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold">Idea sencilla: </strong>
                      <span className="text-[var(--ink-muted)]">{lesson.analogy}</span>
                    </div>
                  </div>

                  {/* Explicación */}
                  <div className="space-y-2.5 text-sm text-[var(--ink-primary)] leading-relaxed max-w-[68ch]">
                    {lesson.explanation.map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>

                  {/* Mini ejemplo */}
                  <div>
                    <div className="text-[13px] font-semibold text-[var(--ink-muted)] mb-1.5">
                      {lesson.exampleLabel}
                    </div>
                    <pre className="rounded-lg bg-slate-950 text-emerald-200 p-4 text-[13px] leading-6 overflow-x-auto font-mono">
                      <code>{lesson.exampleCode}</code>
                    </pre>
                  </div>

                  {/* Regla de oro */}
                  <div className="border-l-2 border-[var(--accent-success)] pl-3.5 py-0.5 text-sm text-[var(--ink-primary)] flex items-start gap-2 max-w-[68ch]">
                    <ShieldCheck className="w-4 h-4 text-[var(--accent-success)] shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-semibold">Regla clave: </strong>
                      {lesson.goldenRule}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
