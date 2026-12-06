import React, { useState, useEffect } from 'react';
import {
  Lock,
  Trophy,
  Timer,
  CheckCircle2,
  XCircle,
  Zap,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { CODE_EXERCISES } from '../data/exercises';
import { CodePlayground } from './CodePlayground';
import type { WorldProgressSummary } from '../types';

interface ExamArenaProps {
  worldProgress: Record<'mundo1' | 'mundo2' | 'mundo3' | 'mundo4', WorldProgressSummary>;
  unlocks: {
    blitzT1: boolean;
    blitzT2: boolean;
    blitzT3: boolean;
    blitzT4: boolean;
    exam1: boolean;
    examGlobal: boolean;
  };
  completedActivities: string[];
  savedCode: Record<string, string>;
  quizBestScores: Record<string, number>;
  examResults: Record<string, { score: number; maxScore: number; date: string }>;
  onSaveCode: (id: string, code: string) => void;
  onCompleteActivity: (id: string, xp: number) => void;
  onRecordQuiz: (quizId: string, score: number, xp: number) => void;
  onRecordExam: (examId: string, score: number, maxScore: number) => void;
}

export const ExamArena: React.FC<ExamArenaProps> = ({
  worldProgress,
  unlocks,
  completedActivities,
  savedCode,
  quizBestScores,
  examResults,
  onSaveCode,
  onCompleteActivity,
  onRecordQuiz,
  onRecordExam,
}) => {
  // Blitz Quiz state
  const [activeBlitz, setActiveBlitz] = useState<'T1' | 'T2' | 'T3' | 'T4' | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [blitzCorrect, setBlitzCorrect] = useState(0);
  const [blitzFinished, setBlitzFinished] = useState(false);

  // Exam 1 state (90 min timer)
  const [exam1Active, setExam1Active] = useState(false);
  const [exam1Seconds, setExam1Seconds] = useState(90 * 60);
  const [exam1P1Ans, setExam1P1Ans] = useState('');
  const [exam1SubmittedScore, setExam1SubmittedScore] = useState<number | null>(null);

  // Global Exam state (120 min timer)
  const [globalActive, setGlobalActive] = useState(false);
  const [globalSeconds, setGlobalSeconds] = useState(120 * 60);
  const [globalTheoryAns, setGlobalTheoryAns] = useState<Record<string, number>>({});
  const [globalSubmittedScore, setGlobalSubmittedScore] = useState<number | null>(null);

  useEffect(() => {
    if (!exam1Active || exam1SubmittedScore !== null) return;
    const id = setInterval(() => {
      setExam1Seconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [exam1Active, exam1SubmittedScore]);

  useEffect(() => {
    if (!globalActive || globalSubmittedScore !== null) return;
    const id = setInterval(() => {
      setGlobalSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [globalActive, globalSubmittedScore]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const blitzQuestions = activeBlitz
    ? QUIZ_QUESTIONS.filter((q) => q.block === activeBlitz)
    : [];

  const startBlitz = (block: 'T1' | 'T2' | 'T3' | 'T4') => {
    setActiveBlitz(block);
    setQIdx(0);
    setSelectedOpt(null);
    setBlitzCorrect(0);
    setBlitzFinished(false);
  };

  const handleBlitzAnswer = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    const currentQ = blitzQuestions[qIdx];
    if (idx === currentQ.correctIndex) {
      setBlitzCorrect((c) => c + 1);
    }
  };

  const nextBlitzQuestion = () => {
    if (qIdx + 1 < blitzQuestions.length) {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
    } else {
      const pct = Math.round((blitzCorrect / blitzQuestions.length) * 100);
      onRecordQuiz(`blitz_${activeBlitz}`, pct, 40);
      setBlitzFinished(true);
    }
  };

  const submitExam1 = () => {
    let score = 0;
    if (exam1P1Ans === 'ok') score += 1.5;
    if (completedActivities.includes('exam1_p2')) score += 2.5;
    if (completedActivities.includes('exam1_p3')) score += 2.5;
    if (completedActivities.includes('exam1_p4')) score += 3.5;
    score = Number(score.toFixed(2));
    setExam1SubmittedScore(score);
    onRecordExam('exam1', score, 10);
  };

  const globalTheoryQs = [
    QUIZ_QUESTIONS.find((q) => q.id === 'q_t1_1')!,
    QUIZ_QUESTIONS.find((q) => q.id === 'q_t2_1')!,
    QUIZ_QUESTIONS.find((q) => q.id === 'q_t3_1')!,
    QUIZ_QUESTIONS.find((q) => q.id === 'q_t4_2')!,
  ];

  const submitGlobalExam = () => {
    let score = 0;
    globalTheoryQs.forEach((q) => {
      if (globalTheoryAns[q.id] === q.correctIndex) score += 0.625; // 4 * 0.625 = 2.5
    });
    if (completedActivities.includes('exam1_p4')) score += 2.5;
    if (completedActivities.includes('exam_global_p1')) score += 2.5;
    if (completedActivities.includes('exam_global_p2')) score += 2.5;
    score = Number(score.toFixed(2));
    setGlobalSubmittedScore(score);
    onRecordExam('examGlobal', score, 10);
  };

  const blitzCards = [
    { block: 'T1' as const, world: 'mundo1' as const, unlocked: unlocks.blitzT1, title: 'Cazabugs Bloque 1 (T1)', desc: 'E.P.S., simbología, trazas y off-by-one.' },
    { block: 'T2' as const, world: 'mundo2' as const, unlocked: unlocks.blitzT2, title: 'Cazabugs Bloque 2 (T2)', desc: 'Referencias, return/None, tuplas, sets y bucles.' },
    { block: 'T3' as const, world: 'mundo3' as const, unlocked: unlocks.blitzT3, title: 'Cazabugs Bloque 3 (T3.1–3.2)', desc: 'pathlib, modos open, JSON/XML y ofimática.' },
    { block: 'T4' as const, world: 'mundo4' as const, unlocked: unlocks.blitzT4, title: 'Cazabugs Bloque 4 (T3.5–T4)', desc: 'datetime, Odoo 401/False, RTCFR, MCP y HITL.' },
  ];

  return (
    <div className="space-y-8">
      {/* Banner Regla de Desbloqueo */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 mb-1">
              <Trophy className="w-4 h-4" /> Mundo 5 · Desbloqueo Progresivo por Bloques
            </div>
            <h2 className="text-2xl font-extrabold">Arena de Exámenes y Cazabugs UPV</h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Para asegurar que dominas la base antes de enfrentarte al reloj, cada simulacro y test Cazabugs permanece <strong>bloqueado</strong> hasta que completes el 100 % de su bloque correspondiente.
            </p>
          </div>
          <div className="flex gap-3 text-center">
            <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15">
              <div className="text-[11px] text-slate-300">Nota Examen 1</div>
              <div className="text-xl font-black text-emerald-300">
                {examResults.exam1 ? `${examResults.exam1.score}/10` : '—'}
              </div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15">
              <div className="text-[11px] text-slate-300">Nota Global</div>
              <div className="text-xl font-black text-amber-300">
                {examResults.examGlobal ? `${examResults.examGlobal.score}/10` : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Cazabugs por Bloque */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2 text-slate-900 dark:text-white">
          <Zap className="w-5 h-5 text-amber-500" />
          1. Tests Rápidos "Cazabugs y Predice la Salida"
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {blitzCards.map((card) => {
            const prog = worldProgress[card.world];
            const best = quizBestScores[`blitz_${card.block}`];
            return (
              <div
                key={card.block}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                  card.unlocked
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 shadow-sm'
                    : 'bg-slate-100/80 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200">
                      {card.block}
                    </span>
                    {card.unlocked ? (
                      best !== undefined ? (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          Mejor: {best}%
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-amber-600">Desbloqueado</span>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                        <Lock className="w-3.5 h-3.5" /> Bloqueado
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{card.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{card.desc}</p>
                </div>

                <div className="mt-4">
                  {card.unlocked ? (
                    <button
                      onClick={() => startBlitz(card.block)}
                      className="w-full py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white cursor-pointer transition"
                    >
                      Iniciar Test ({QUIZ_QUESTIONS.filter((q) => q.block === card.block).length} preg.)
                    </button>
                  ) : (
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800 rounded-lg p-2 text-center">
                      Completa {prog.completedCount}/{prog.totalCount} retos de {card.world.replace('mundo', 'Mundo ')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Blitz Runner */}
        {activeBlitz && blitzQuestions.length > 0 && (
          <div className="rounded-2xl border-2 border-amber-400 dark:border-amber-600 bg-white dark:bg-slate-900 p-5 shadow-md">
            {blitzFinished ? (
              <div className="text-center py-4 space-y-3">
                <Award className="w-10 h-10 text-amber-500 mx-auto" />
                <h4 className="text-xl font-extrabold">
                  Resultado Cazabugs {activeBlitz}: {blitzCorrect} / {blitzQuestions.length}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {blitzCorrect === blitzQuestions.length
                    ? '¡Pleno absoluto! Tienes ese bloque dominado.'
                    : 'Revisa las explicaciones y vuelve a intentarlo para asegurar el 100%.'}
                </p>
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => startBlitz(activeBlitz)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-white cursor-pointer"
                  >
                    Repetir Test
                  </button>
                  <button
                    onClick={() => setActiveBlitz(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-800 cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>
                    {activeBlitz} · Pregunta {qIdx + 1} de {blitzQuestions.length} ({blitzQuestions[qIdx].category})
                  </span>
                  <span>Aciertos: {blitzCorrect}</span>
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {blitzQuestions[qIdx].prompt}
                </h4>
                {blitzQuestions[qIdx].codeSnippet && (
                  <pre className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto">
                    {blitzQuestions[qIdx].codeSnippet}
                  </pre>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {blitzQuestions[qIdx].options.map((opt, idx) => {
                    const isPicked = selectedOpt === idx;
                    const isCorrect = idx === blitzQuestions[qIdx].correctIndex;
                    let cls =
                      'p-3 rounded-xl border text-left text-xs font-medium cursor-pointer transition ';
                    if (selectedOpt === null) {
                      cls += 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-500';
                    } else if (isCorrect) {
                      cls += 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
                    } else if (isPicked) {
                      cls += 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
                    } else {
                      cls += 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60';
                    }
                    return (
                      <button key={idx} onClick={() => handleBlitzAnswer(idx)} className={cls}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {selectedOpt !== null && (
                  <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-800 dark:text-slate-200 flex-1">
                      <strong>Explicación UPV:</strong> {blitzQuestions[qIdx].explanation}
                    </p>
                    <button
                      onClick={nextBlitzQuestion}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white cursor-pointer shrink-0"
                    >
                      {qIdx + 1 < blitzQuestions.length ? 'Siguiente →' : 'Ver Nota Final'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Simulacro Oficial EXAMEN 1 */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Prueba Escrita E1 Oficial (Temas 1 y 2 · Sin IA ni pistas)
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              {unlocks.exam1 ? (
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
              ) : (
                <Lock className="w-6 h-6 text-slate-400" />
              )}
              Simulacro Completo: EXAMEN 1 Real (90 min)
            </h3>
          </div>
          {unlocks.exam1 && exam1Active && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 text-amber-300 font-mono font-bold text-sm">
              <Timer className="w-4 h-4" /> {formatTimer(exam1Seconds)}
            </div>
          )}
        </div>

        {!unlocks.exam1 ? (
          <div className="p-5 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              🔒 Simulacro bloqueado hasta completar <strong>Mundo 1 (T1)</strong> y <strong>Mundo 2 (T2)</strong> al 100 %.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-bold mb-1">
                  <span>Mundo 1 (Lógica y Diagramas)</span>
                  <span>{worldProgress.mundo1.percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-blue-600" style={{ width: `${worldProgress.mundo1.percent}%` }} />
                </div>
                <div className="mt-1 text-slate-500">
                  {worldProgress.mundo1.completedCount}/{worldProgress.mundo1.totalCount} retos completados
                </div>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between font-bold mb-1">
                  <span>Mundo 2 (Python Base y Burbuja)</span>
                  <span>{worldProgress.mundo2.percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-600" style={{ width: `${worldProgress.mundo2.percent}%` }} />
                </div>
                <div className="mt-1 text-slate-500">
                  {worldProgress.mundo2.completedCount}/{worldProgress.mundo2.totalCount} retos completados
                </div>
              </div>
            </div>
          </div>
        ) : !exam1Active ? (
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              ¡Desbloqueado! Incluye las <strong>4 preguntas reales</strong> de <code>EXAMEN 1</code> (`1.5 + 2.5 + 2.5 + 3.5 = 10 pt`) con pistas desactivadas.
            </p>
            <button
              onClick={() => {
                setExam1Active(true);
                setExam1Seconds(90 * 60);
                setExam1SubmittedScore(null);
              }}
              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              Comenzar EXAMEN 1
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pregunta 1 (Diagrama de flujo al revés) */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs font-bold text-blue-600 mb-1">PREGUNTA 1 (1.5 pt) · plantilla_examen1_draw.drawio</div>
              <p className="text-sm font-semibold mb-2">
                Para recorrer una lista desde el último elemento hasta el primero con un bucle <code>while</code>, ¿qué inicialización, condición en el rombo y actualización son correctas?
              </p>
              <div className="grid grid-cols-1 gap-2 text-xs">
                {[
                  { id: 'bad1', text: 'pos = len(lista); mientras pos >= 0 -> pos = pos - 1 (IndexError en primera iteración)' },
                  { id: 'ok', text: 'pos = len(lista) - 1; mientras pos >= 0 -> mostrar lista[pos] -> pos = pos - 1' },
                  { id: 'bad2', text: 'pos = len(lista) - 1; mientras pos > 0 -> mostrar lista[pos] -> pos = pos - 1 (se salta índice 0)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setExam1P1Ans(opt.id)}
                    className={`p-3 rounded-lg border text-left font-mono cursor-pointer ${
                      exam1P1Ans === opt.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>

            {(['exam1_p2', 'exam1_p3', 'exam1_p4'] as const).map((exId) => (
              <CodePlayground
                key={exId}
                exercise={CODE_EXERCISES[exId]}
                savedCode={savedCode[exId]}
                isCompleted={completedActivities.includes(exId)}
                examModeNoHints={true}
                onSaveCode={onSaveCode}
                onPassed={onCompleteActivity}
              />
            ))}

            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                onClick={submitExam1}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                Entregar EXAMEN 1 y Calcular Nota
              </button>
              {exam1SubmittedScore !== null && (
                <div className="flex items-center gap-2 text-base font-extrabold">
                  {exam1SubmittedScore >= 5 ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500" />
                  )}
                  <span>
                    Nota EXAMEN 1: {exam1SubmittedScore} / 10{' '}
                    {exam1SubmittedScore >= 5 ? '(APROBADO)' : '(A reforzar antes de pasar)'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 3. Simulacro Global Recuperación (E1 + E2 + Práctico) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              Convocatoria Oficial de Recuperación (Todo el temario T1–T4 + Práctica)
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              {unlocks.examGlobal ? (
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
              ) : (
                <Lock className="w-6 h-6 text-slate-400" />
              )}
              Simulacro Final: Recuperación Global (120 min)
            </h3>
          </div>
          {unlocks.examGlobal && globalActive && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 text-amber-300 font-mono font-bold text-sm">
              <Timer className="w-4 h-4" /> {formatTimer(globalSeconds)}
            </div>
          )}
        </div>

        {!unlocks.examGlobal ? (
          <div className="p-5 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              🔒 El Simulacro Global se desbloquea al completar los <strong>4 Mundos (T1, T2, T3 y T4)</strong>.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {(['mundo1', 'mundo2', 'mundo3', 'mundo4'] as const).map((w, i) => (
                <div key={w} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold">Mundo {i + 1}</div>
                  <div className={worldProgress[w].isComplete ? 'text-emerald-600 font-bold' : 'text-slate-500'}>
                    {worldProgress[w].completedCount}/{worldProgress[w].totalCount} ({worldProgress[w].percent}%)
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : !globalActive ? (
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              ¡Todos los bloques completados! Enfréntate al examen global mixto (Teoría T1–T4 + Python listas + JSON/Fechas + Odoo REST).
            </p>
            <button
              onClick={() => {
                setGlobalActive(true);
                setGlobalSeconds(120 * 60);
                setGlobalSubmittedScore(null);
              }}
              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
            >
              Iniciar Recuperación Global
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Bloque Teórico Mixto (2.5 pt) */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase text-purple-600">Parte A (2.5 pt): Preguntas clave T1–T4</div>
              {globalTheoryQs.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                  <div className="text-sm font-semibold mb-2">
                    A.{idx + 1}. {q.prompt}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        onClick={() => setGlobalTheoryAns({ ...globalTheoryAns, [q.id]: oIdx })}
                        className={`p-2.5 rounded-lg border text-left cursor-pointer ${
                          globalTheoryAns[q.id] === oIdx
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {(['exam1_p4', 'exam_global_p1', 'exam_global_p2'] as const).map((exId) => (
              <CodePlayground
                key={exId}
                exercise={CODE_EXERCISES[exId]}
                savedCode={savedCode[exId]}
                isCompleted={completedActivities.includes(exId)}
                examModeNoHints={true}
                onSaveCode={onSaveCode}
                onPassed={onCompleteActivity}
              />
            ))}

            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                onClick={submitGlobalExam}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                Entregar Recuperación Global
              </button>
              {globalSubmittedScore !== null && (
                <div className="text-base font-extrabold">
                  Nota Recuperación Global: {globalSubmittedScore} / 10{' '}
                  {globalSubmittedScore >= 5 ? '🎉 ¡APROBADO SOBRADAMENTE!' : 'Revisa los ejercicios pendientes'}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
