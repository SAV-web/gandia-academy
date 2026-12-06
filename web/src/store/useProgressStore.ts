import { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import type { WorldProgressSummary } from '../types';

export interface ProgressState {
  completedActivities: string[];
  savedCode: Record<string, string>;
  notebookChecked: string[];
  quizBestScores: Record<string, number>;
  examResults: Record<string, { score: number; maxScore: number; date: string }>;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  darkMode: boolean;
  examModeNoHints: boolean;
}

const STORAGE_KEY = 'prgn_academy_upv_progress_v1';

// Requisitos exactos para completar cada bloque (desbloquea sus simulacros correspondientes)
export const WORLD_REQUIREMENTS: Record<'mundo1' | 'mundo2' | 'mundo3' | 'mundo4', string[]> = {
  mundo1: [
    'm1_eps_builder',
    'm1_flowchart_pa1',
    'm1_flowchart_bug',
    't1_email_check',
    't1_coste_ia',
  ],
  mundo2: [
    'm2_memory_lab',
    'm2_callstack_lab',
    'm2_bubble_sim',
    't2_p2_clasificador',
    't2_p2_stock',
    't2_b2_ej3_diccionario',
    't2_b2_ej5_while',
    't2_b2_ej6_tuplas',
    't2_b2_ej9_max_indice',
    't2_p4_estadisticas',
    't2_p4_facturacion',
    't2_burbuja',
  ],
  mundo3: [
    'm3_path_lab',
    'm3_format_mapper',
    'm3_office_sim',
    't3_txt_buscar',
    't3_csv_ventas',
    't3_p5_produccion',
    't3_p6_clientes_json',
    't3_xml_leer',
  ],
  mundo4: [
    'm4_datetime_lab',
    'm4_odoo_inspector',
    'm4_rtcfr_gym',
    'm4_agents_quiz',
    't3_fecha_plazo',
    't3_odoo_consulta',
    't3_odoo_crear',
  ],
};

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadInitialState(): ProgressState {
  const today = todayISO();
  const defaults: ProgressState = {
    completedActivities: [],
    savedCode: {},
    notebookChecked: [],
    quizBestScores: {},
    examResults: {},
    xp: 0,
    streakDays: 1,
    lastActiveDate: today,
    darkMode: false,
    examModeNoHints: false,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const merged: ProgressState = { ...defaults, ...parsed };
    if (merged.lastActiveDate !== today) {
      const prev = new Date(merged.lastActiveDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        merged.streakDays = (merged.streakDays || 1) + 1;
      } else if (diffDays > 1) {
        merged.streakDays = 1;
      }
      merged.lastActiveDate = today;
    }
    return merged;
  } catch {
    return defaults;
  }
}

export function getRank(xp: number): { title: string; nextXp: number; badge: string } {
  if (xp < 250) return { title: 'Becario', nextXp: 250, badge: '🌱' };
  if (xp < 650) return { title: 'Analista E.P.S.', nextXp: 650, badge: '🧩' };
  if (xp < 1200) return { title: 'Desarrollador Python', nextXp: 1200, badge: '⚡' };
  if (xp < 1900) return { title: 'Integrador Odoo & APIs', nextXp: 1900, badge: '🚀' };
  return { title: 'CEO de la Automatización', nextXp: 2500, badge: '👑' };
}

export function fireCelebration() {
  try {
    confetti({
      particleCount: 55,
      spread: 65,
      origin: { y: 0.72 },
    });
  } catch {
    // Silencioso en entornos sin canvas
  }
}

export function useProgressStore() {
  const [state, setState] = useState<ProgressState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si almacenamiento está lleno
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  const completeActivity = useCallback((activityId: string, xpReward = 40) => {
    let newlyCompleted = false;
    setState((prev) => {
      if (prev.completedActivities.includes(activityId)) {
        return prev;
      }
      newlyCompleted = true;
      return {
        ...prev,
        completedActivities: [...prev.completedActivities, activityId],
        xp: prev.xp + xpReward,
      };
    });
    if (newlyCompleted) {
      fireCelebration();
    }
  }, []);

  const saveCode = useCallback((exerciseId: string, code: string) => {
    setState((prev) => ({
      ...prev,
      savedCode: { ...prev.savedCode, [exerciseId]: code },
    }));
  }, []);

  const toggleNotebookCard = useCallback((cardId: string) => {
    setState((prev) => {
      const exists = prev.notebookChecked.includes(cardId);
      const next = exists
        ? prev.notebookChecked.filter((c) => c !== cardId)
        : [...prev.notebookChecked, cardId];
      return {
        ...prev,
        notebookChecked: next,
        xp: exists ? prev.xp : prev.xp + 10,
      };
    });
  }, []);

  const recordQuizScore = useCallback((quizId: string, score: number, xpReward = 30) => {
    setState((prev) => {
      const prevBest = prev.quizBestScores[quizId] ?? 0;
      const gain = score > prevBest ? xpReward : 5;
      return {
        ...prev,
        quizBestScores: { ...prev.quizBestScores, [quizId]: Math.max(prevBest, score) },
        xp: prev.xp + gain,
      };
    });
  }, []);

  const recordExamResult = useCallback((examId: string, score: number, maxScore: number) => {
    setState((prev) => ({
      ...prev,
      examResults: {
        ...prev.examResults,
        [examId]: { score, maxScore, date: todayISO() },
      },
      xp: prev.xp + Math.round(score * 15),
    }));
    if (score / maxScore >= 0.5) {
      fireCelebration();
    }
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const toggleExamModeNoHints = useCallback(() => {
    setState((prev) => ({ ...prev, examModeNoHints: !prev.examModeNoHints }));
  }, []);

  const resetAllProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('prgn_seen_guardians_v1');
    setState({
      completedActivities: [],
      savedCode: {},
      notebookChecked: [],
      quizBestScores: {},
      examResults: {},
      xp: 0,
      streakDays: 1,
      lastActiveDate: todayISO(),
      darkMode: state.darkMode,
      examModeNoHints: false,
    });
  }, [state.darkMode]);

  const getWorldProgress = useCallback(
    (world: 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4'): WorldProgressSummary => {
      const reqs = WORLD_REQUIREMENTS[world];
      const completedCount = reqs.filter((id) => state.completedActivities.includes(id)).length;
      const totalCount = reqs.length;
      const percent = Math.round((completedCount / totalCount) * 100);
      return {
        completedCount,
        totalCount,
        percent,
        isComplete: completedCount === totalCount,
      };
    },
    [state.completedActivities],
  );

  const w1 = getWorldProgress('mundo1');
  const w2 = getWorldProgress('mundo2');
  const w3 = getWorldProgress('mundo3');
  const w4 = getWorldProgress('mundo4');

  // Reglas estrictas de desbloqueo de simulacros (solicitado por el usuario)
  const unlocks = {
    blitzT1: w1.isComplete,
    blitzT2: w2.isComplete,
    blitzT3: w3.isComplete,
    blitzT4: w4.isComplete,
    exam1: w1.isComplete && w2.isComplete,
    examGlobal: w1.isComplete && w2.isComplete && w3.isComplete && w4.isComplete,
  };

  // Termómetro del Aprobado UPV (0.0 a 10.0)
  // Refleja E1 (M1+M2), E2 (M3+M4) y bonus por simulacros y libreta
  const e1Readiness = ((w1.percent * 0.35 + w2.percent * 0.65) / 100) * 8.5 +
    (state.examResults.exam1 ? Math.min(1.5, (state.examResults.exam1.score / 10) * 1.5) : 0);
  const e2Readiness = ((w3.percent * 0.5 + w4.percent * 0.5) / 100) * 8.5 +
    (state.examResults.examGlobal ? Math.min(1.5, (state.examResults.examGlobal.score / 10) * 1.5) : 0);
  const overallReadiness = Number(((e1Readiness + e2Readiness) / 2).toFixed(2));

  return {
    state,
    completeActivity,
    saveCode,
    toggleNotebookCard,
    recordQuizScore,
    recordExamResult,
    toggleDarkMode,
    toggleExamModeNoHints,
    resetAllProgress,
    getWorldProgress,
    unlocks,
    readiness: {
      e1: Number(e1Readiness.toFixed(1)),
      e2: Number(e2Readiness.toFixed(1)),
      overall: overallReadiness,
    },
  };
}
