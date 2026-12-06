import type { WorldId, WorldProgressSummary } from '../types';

export interface GuardianDef {
  id: string;
  name: string;
  title: string;
  element: string;
  rarity: 'Común' | 'Raro' | 'Épico' | 'Legendario';
  image: string;
  accentColor: string;
  unlockRequirementText: string;
  powerUpv: string;
  lore: string;
  targetWorld: WorldId;
}

export interface GuardianStatus extends GuardianDef {
  unlocked: boolean;
  progressPercent: number;
  progressText: string;
}

export const GUARDIANS: GuardianDef[] = [
  {
    id: 'g1_aetheron',
    name: 'Aetheron',
    title: 'Oráculo del Flujo',
    element: 'Aire y Lógica',
    rarity: 'Raro',
    image: '/rewards/guardian_1_flujo.jpg',
    accentColor: '#38bdf8',
    unlockRequirementText: 'Completa el Mundo 1 al 100 %',
    powerUpv: 'Corta bucles infinitos antes de que empiecen y clava la simbología UPV de P1.',
    lore: 'Nacido entre corrientes de viento cristalino, Aetheron detecta cualquier rombo mal cerrado o flecha V/F invertida en cuestión de segundos.',
    targetWorld: 'mundo1',
  },
  {
    id: 'g2_pyroclast',
    name: 'Pyroclast',
    title: 'Dragón de Listas',
    element: 'Fuego y Acero',
    rarity: 'Raro',
    image: '/rewards/guardian_2_dragon.jpg',
    accentColor: '#f97316',
    unlockRequirementText: 'Completa el Mundo 2 al 100 %',
    powerUpv: 'Domina el algoritmo de Burbuja sin .sort(), los diccionarios y los bucles while.',
    lore: 'Forjado en magma dorado, Pyroclast intercambia elementos desordenados a golpe de chispa hasta dejar cualquier lista impecable.',
    targetWorld: 'mundo2',
  },
  {
    id: 'g3_terrabyte',
    name: 'Terrabyte',
    title: 'Gólem de Archivos',
    element: 'Tierra y Datos',
    rarity: 'Raro',
    image: '/rewards/guardian_3_golem.jpg',
    accentColor: '#10b981',
    unlockRequirementText: 'Completa el Mundo 3 al 100 %',
    powerUpv: 'Convierte CSV, JSON, XML y documentos de oficina sin sufrir un UnicodeDecodeError.',
    lore: 'Custodio de antiguas tablillas esmeralda, ningún fichero corrupto ni columna en texto sin float() logra atravesar su coraza.',
    targetWorld: 'mundo3',
  },
  {
    id: 'g4_voltrix',
    name: 'Voltrix',
    title: 'Autómata de Odoo',
    element: 'Tecnología y APIs',
    rarity: 'Épico',
    image: '/rewards/guardian_4_tech.jpg',
    accentColor: '#14b8a6',
    unlockRequirementText: 'Completa el Mundo 4 al 100 %',
    powerUpv: 'Calcula vencimientos con timedelta, autentica tokens Bearer y diseña prompts RTCFR.',
    lore: 'Con sus gafas de aviador y engranajes de latón, Voltrix intercepta respuestas JSON/2 de Odoo 19 y transforma campos False al vuelo.',
    targetWorld: 'mundo4',
  },
  {
    id: 'g5_chronomage',
    name: 'Chronomage',
    title: 'Señor del Examen',
    element: 'Magia Arcana',
    rarity: 'Épico',
    image: '/rewards/guardian_5_magia.jpg',
    accentColor: '#818cf8',
    unlockRequirementText: 'Aprueba el simulacro EXAMEN 1 (nota >= 5,0/10)',
    powerUpv: 'Supera con holgura el mínimo del 4,0 y domina los 90 minutos escritos sin ordenador.',
    lore: 'Portador del báculo amatista, solo responde a quienes desbloquean la Arena de Simulacros y vencen al Examen 1 oficial.',
    targetWorld: 'mundo5',
  },
  {
    id: 'g6_luminox',
    name: 'Luminox',
    title: 'Fénix de la Libreta',
    element: 'Luz y Sabiduría',
    rarity: 'Épico',
    image: '/rewards/guardian_6_luz.jpg',
    accentColor: '#eab308',
    unlockRequirementText: 'Marca las 16 fichas de tu Libreta UPV como copiadas a mano',
    powerUpv: 'Asegura tu armadura legal en el aula con cada plantilla manuscrita lista para adaptar.',
    lore: 'Sus alas de oro solar iluminan cualquier examen escrito cuando el estudiante entra al aula con una libreta ordenada de puño y letra.',
    targetWorld: 'libreta',
  },
  {
    id: 'g7_aureon',
    name: 'Aureon',
    title: 'Titán del Aprobado',
    element: 'Maestro Supremo',
    rarity: 'Legendario',
    image: '/rewards/guardian_7_leyenda.jpg',
    accentColor: '#e879f9',
    unlockRequirementText: 'Aprueba la Recuperación Global (>= 5,0/10) o reúne los otros 6 guardianes',
    powerUpv: 'Sella el aprobado definitivo de Programación para los Negocios (15677) en Gandia.',
    lore: 'La quimera prismática legendaria. Solo aparece en el Portal de quienes recorrieron todo el mapa sin rendirse hasta el examen final.',
    targetWorld: 'mundo5',
  },
];

export function evaluateGuardians(params: {
  worldProgress: Record<'mundo1' | 'mundo2' | 'mundo3' | 'mundo4', WorldProgressSummary>;
  notebookCount: number;
  notebookTotal: number;
  examResults: Record<string, { score: number; maxScore: number; date: string }>;
}): GuardianStatus[] {
  const { worldProgress, notebookCount, notebookTotal, examResults } = params;

  const exam1Res = examResults.exam1;
  const exam1Grade = exam1Res && exam1Res.maxScore > 0 ? (exam1Res.score / exam1Res.maxScore) * 10 : 0;

  const globalRes = examResults.exam_global || examResults.examGlobal;
  const globalGrade = globalRes && globalRes.maxScore > 0 ? (globalRes.score / globalRes.maxScore) * 10 : 0;

  const nbPercent = notebookTotal > 0 ? Math.min(100, Math.round((notebookCount / notebookTotal) * 100)) : 0;

  const baseStatuses = GUARDIANS.slice(0, 6).map((g): GuardianStatus => {
    if (g.id === 'g1_aetheron') {
      const wp = worldProgress.mundo1;
      return {
        ...g,
        unlocked: wp.isComplete,
        progressPercent: wp.percent,
        progressText: wp.isComplete ? 'Desbloqueado' : `${wp.completedCount}/${wp.totalCount} retos de Mundo 1`,
      };
    }
    if (g.id === 'g2_pyroclast') {
      const wp = worldProgress.mundo2;
      return {
        ...g,
        unlocked: wp.isComplete,
        progressPercent: wp.percent,
        progressText: wp.isComplete ? 'Desbloqueado' : `${wp.completedCount}/${wp.totalCount} retos de Mundo 2`,
      };
    }
    if (g.id === 'g3_terrabyte') {
      const wp = worldProgress.mundo3;
      return {
        ...g,
        unlocked: wp.isComplete,
        progressPercent: wp.percent,
        progressText: wp.isComplete ? 'Desbloqueado' : `${wp.completedCount}/${wp.totalCount} retos de Mundo 3`,
      };
    }
    if (g.id === 'g4_voltrix') {
      const wp = worldProgress.mundo4;
      return {
        ...g,
        unlocked: wp.isComplete,
        progressPercent: wp.percent,
        progressText: wp.isComplete ? 'Desbloqueado' : `${wp.completedCount}/${wp.totalCount} retos de Mundo 4`,
      };
    }
    if (g.id === 'g5_chronomage') {
      const ok = exam1Grade >= 5;
      const pct = ok ? 100 : exam1Res ? Math.min(95, Math.round((exam1Grade / 5) * 100)) : 0;
      return {
        ...g,
        unlocked: ok,
        progressPercent: pct,
        progressText: ok
          ? `Desbloqueado (${exam1Grade.toFixed(1)}/10)`
          : exam1Res
          ? `Mejor nota: ${exam1Grade.toFixed(1)}/10 (objetivo 5,0)`
          : 'Completa Mundos 1 y 2 para desbloquear Examen 1',
      };
    }
    // g6_luminox
    const nbOk = notebookTotal > 0 && notebookCount >= notebookTotal;
    return {
      ...g,
      unlocked: nbOk,
      progressPercent: nbPercent,
      progressText: nbOk ? 'Desbloqueado' : `${notebookCount}/${notebookTotal} fichas manuscritas`,
    };
  });

  const unlockedOthers = baseStatuses.filter((s) => s.unlocked).length;
  const g7 = GUARDIANS[6];
  const g7Unlocked = globalGrade >= 5 || unlockedOthers === 6;
  const g7Pct = g7Unlocked
    ? 100
    : Math.max(Math.round((unlockedOthers / 6) * 100), Math.round((globalGrade / 5) * 100));

  const g7Status: GuardianStatus = {
    ...g7,
    unlocked: g7Unlocked,
    progressPercent: g7Pct,
    progressText: g7Unlocked
      ? 'Desbloqueado · Maestro del Portal'
      : `${unlockedOthers}/6 guardianes previos o Recuperación >= 5,0`,
  };

  return [...baseStatuses, g7Status];
}
