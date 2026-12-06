import React, { useState, useEffect } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Lightbulb,
  Eye,
  Terminal,
  ShieldAlert,
  Sparkles,
  Lock,
} from 'lucide-react';
import type { CodeExercise, GradeResponse, RunResponse } from '../types';

interface CodePlaygroundProps {
  exercise: CodeExercise;
  savedCode?: string;
  isCompleted: boolean;
  examModeNoHints: boolean;
  onSaveCode: (exerciseId: string, code: string) => void;
  onPassed: (exerciseId: string, xp: number) => void;
}

export const CodePlayground: React.FC<CodePlaygroundProps> = ({
  exercise,
  savedCode,
  isCompleted,
  examModeNoHints,
  onSaveCode,
  onPassed,
}) => {
  const [code, setCode] = useState<string>(savedCode ?? exercise.starterCode);
  const [grading, setGrading] = useState(false);
  const [running, setRunning] = useState(false);
  const [gradeResult, setGradeResult] = useState<GradeResponse | null>(null);
  const [runResult, setRunResult] = useState<RunResponse | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setCode(savedCode ?? exercise.starterCode);
    setGradeResult(null);
    setRunResult(null);
    setRevealedHints(0);
    setShowSolution(false);
  }, [exercise.id, exercise.starterCode, savedCode]);

  const handleChange = (val: string) => {
    setCode(val);
    onSaveCode(exercise.id, val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = code.substring(0, start) + '    ' + code.substring(end);
      handleChange(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const handleGrade = async () => {
    setGrading(true);
    setRunResult(null);
    try {
      const resp = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exerciseId: exercise.id, code }),
      });
      const data = (await resp.json()) as GradeResponse;
      setGradeResult(data);
      if (data.passed) {
        onPassed(exercise.id, exercise.xp);
      }
    } catch {
      setGradeResult({
        passed: false,
        cases: [],
        stdout: '',
        stderr: 'No se pudo conectar con server.py. Asegúrate de que el servidor local esté ejecutándose.',
        elapsedMs: 0,
      });
    } finally {
      setGrading(false);
    }
  };

  const handleRunFree = async () => {
    setRunning(true);
    setGradeResult(null);
    try {
      const resp = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = (await resp.json()) as RunResponse;
      setRunResult(data);
    } catch {
      setRunResult({
        ok: false,
        stdout: '',
        stderr: 'No se pudo conectar con server.py.',
        elapsedMs: 0,
      });
    } finally {
      setRunning(false);
    }
  };

  const lineCount = code.split('\n').length;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">
                {exercise.sourceRef}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                +{exercise.xp} XP
              </span>
              {exercise.examRuleBadge && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  {exercise.examRuleBadge}
                </span>
              )}
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Superado
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{exercise.title}</h3>
          </div>
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
          {exercise.description}
        </p>

        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300">
          <span className="font-bold text-blue-700 dark:text-blue-400">E.P.S.:</span>
          <span>{exercise.epsSignature}</span>
        </div>
      </div>

      {/* Code Editor */}
      <div className="relative bg-slate-950 text-slate-100 flex">
        <div
          aria-hidden="true"
          className="select-none py-4 px-3 text-right text-xs font-mono leading-6 text-slate-500 bg-slate-900/80 border-r border-slate-800 min-w-[2.75rem]"
        >
          {Array.from({ length: lineCount }).map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
        <textarea
          value={code}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          aria-label={`Editor Python para ${exercise.title}`}
          rows={Math.max(8, Math.min(18, lineCount + 1))}
          className="code-editor-area w-full p-4 bg-transparent text-sm leading-6 text-emerald-200 focus:outline-none resize-y"
        />
      </div>

      {/* Action bar */}
      <div className="p-3.5 sm:px-5 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleGrade}
            disabled={grading || running}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white shadow-sm cursor-pointer transition"
          >
            <Sparkles className="w-4 h-4" />
            {grading ? 'Evaluando...' : 'Corregir Ejercicio'}
          </button>
          <button
            onClick={handleRunFree}
            disabled={grading || running}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-medium text-sm bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer transition"
          >
            <Play className="w-4 h-4" />
            {running ? 'Ejecutando...' : 'Solo Ejecutar'}
          </button>
          <button
            onClick={() => {
              handleChange(exercise.starterCode);
              setGradeResult(null);
              setRunResult(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            title="Restaurar plantilla original"
          >
            <RotateCcw className="w-4 h-4" />
            Reiniciar
          </button>
        </div>

        {/* Hints & Solution */}
        {examModeNoHints ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/30 px-2.5 py-1 rounded-lg">
            <Lock className="w-3.5 h-3.5" />
            Modo Examen: pistas bloqueadas
          </span>
        ) : (
          <div className="flex items-center gap-2">
            {revealedHints < exercise.hints.length && (
              <button
                onClick={() => setRevealedHints((h) => h + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 cursor-pointer transition"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Pista ({revealedHints}/{exercise.hints.length})
              </button>
            )}
            <button
              onClick={() => setShowSolution((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 cursor-pointer transition"
            >
              <Eye className="w-3.5 h-3.5" />
              {showSolution ? 'Ocultar solución' : 'Ver solución'}
            </button>
          </div>
        )}
      </div>

      {/* Hints Panel */}
      {!examModeNoHints && revealedHints > 0 && (
        <div className="px-5 py-3 bg-amber-50 dark:bg-amber-950/30 border-t border-amber-200/70 dark:border-amber-900/50 space-y-1.5">
          {exercise.hints.slice(0, revealedHints).map((hint, i) => (
            <p key={i} className="text-xs text-amber-900 dark:text-amber-200 flex gap-2">
              <span className="font-bold">Pista {i + 1}:</span>
              <span>{hint}</span>
            </p>
          ))}
        </div>
      )}

      {/* Solution Panel */}
      {!examModeNoHints && showSolution && (
        <div className="p-4 bg-slate-900 border-t border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-blue-300">Solución de referencia comentada (UPV):</span>
            <button
              onClick={() => handleChange(exercise.solutionCode)}
              className="text-xs px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              Copiar al editor
            </button>
          </div>
          <pre className="text-xs font-mono text-slate-200 overflow-x-auto leading-5">
            {exercise.solutionCode}
          </pre>
        </div>
      )}

      {/* Grading Results */}
      {gradeResult && (
        <div
          className={`p-4 border-t ${
            gradeResult.passed
              ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
              : 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              {gradeResult.passed ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-800 dark:text-emerald-200">
                    ¡Todas las pruebas superadas! (+{exercise.xp} XP)
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  <span className="text-rose-800 dark:text-rose-200">
                    Revisa los casos fallidos o las restricciones
                  </span>
                </>
              )}
            </div>
            <span className="text-xs text-slate-500">{gradeResult.elapsedMs} ms</span>
          </div>

          {gradeResult.stderr && (
            <pre className="mt-2 p-3 rounded-lg bg-slate-950 text-rose-300 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {gradeResult.stderr}
            </pre>
          )}

          {gradeResult.cases.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {gradeResult.cases.map((c, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg text-xs font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-2 border ${
                    c.passed
                      ? 'bg-white/80 dark:bg-slate-900/60 border-emerald-200 dark:border-emerald-800/50'
                      : 'bg-white/80 dark:bg-slate-900/60 border-rose-200 dark:border-rose-800/50'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div>
                      <span className="text-slate-500">Entrada:</span>{' '}
                      <span className="text-slate-900 dark:text-slate-100">{c.input}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Esperado:</span>{' '}
                      <span className="text-emerald-700 dark:text-emerald-300">{c.expected}</span>
                    </div>
                    {!c.passed && (
                      <div>
                        <span className="text-slate-500">Obtenido:</span>{' '}
                        <span className="text-rose-600 dark:text-rose-300">{c.actual}</span>
                      </div>
                    )}
                  </div>
                  <span
                    className={`self-start sm:self-center px-2 py-0.5 rounded font-sans font-bold ${
                      c.passed
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200'
                    }`}
                  >
                    {c.passed ? 'OK' : 'FALLO'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {gradeResult.stdout && (
            <div className="mt-3">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-1">
                <Terminal className="w-3.5 h-3.5" /> Salida en terminal (`print`):
              </div>
              <pre className="p-2.5 rounded-lg bg-slate-950 text-slate-200 text-xs font-mono whitespace-pre-wrap">
                {gradeResult.stdout}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Free Run Console */}
      {runResult && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span className="flex items-center gap-1.5 font-semibold">
              <Terminal className="w-3.5 h-3.5 text-blue-400" />
              Consola Python 3.12 ({runResult.elapsedMs} ms)
            </span>
            <span className={runResult.ok ? 'text-emerald-400' : 'text-rose-400'}>
              {runResult.ok ? 'Ejecución limpia' : 'Error'}
            </span>
          </div>
          {runResult.stdout && (
            <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap">{runResult.stdout}</pre>
          )}
          {runResult.stderr && (
            <pre className="text-xs font-mono text-rose-300 whitespace-pre-wrap mt-1">{runResult.stderr}</pre>
          )}
          {!runResult.stdout && !runResult.stderr && (
            <p className="text-xs font-mono text-slate-500 italic">
              (El script finalizó sin imprimir nada por pantalla. Si definiste solo funciones, usa "Corregir Ejercicio" para probarlas.)
            </p>
          )}
        </div>
      )}
    </div>
  );
};
