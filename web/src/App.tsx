import React, { useState, useEffect } from 'react';
import {
  Bot,
  Code2,
  Crown,
  Feather,
  Flame,
  Gem,
  Lock,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sun,
  Sunrise,
  Trophy,
  Unlock,
  CheckCircle2,
  CalendarDays,
  AlertTriangle,
  ChevronRight,
  Wand2,
} from 'lucide-react';
import type { WorldId, WorldProgressSummary } from './types';
import { useProgressStore, getRank, fireCelebration } from './store/useProgressStore';
import { CODE_EXERCISES } from './data/exercises';
import { WORLD_CONCEPTS } from './data/concepts';
import { NOTEBOOK_CARDS } from './data/notebookCards';
import { evaluateGuardians } from './data/guardians';
import { ConceptGuide } from './components/ConceptGuide';
import { CodePlayground } from './components/CodePlayground';
import { EPSBuilder } from './components/EPSBuilder';
import { FlowchartTracer } from './components/FlowchartTracer';
import { MemoryAndStackLabs } from './components/MemoryAndStackLabs';
import { Mundo3Labs } from './components/Mundo3Labs';
import { Mundo4Labs } from './components/Mundo4Labs';
import { ExamArena } from './components/ExamArena';
import { NotebookView } from './components/NotebookView';
import { PortalView, GuardianUnlockModal } from './components/PortalView';

type StudyWorldId = 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4';

const WORLD_EXERCISES: Record<StudyWorldId, string[]> = {
  mundo1: ['t1_email_check', 't1_coste_ia'],
  mundo2: [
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
  mundo3: ['t3_txt_buscar', 't3_csv_ventas', 't3_p5_produccion', 't3_p6_clientes_json', 't3_xml_leer'],
  mundo4: ['t3_fecha_plazo', 't3_odoo_consulta', 't3_odoo_crear'],
};

interface WorldInfo {
  id: WorldId;
  shortName: string;
  title: string;
  subtitle: string;
  topics: string;
  sprintDays: string;
  icon: React.ReactNode;
  examFocus: string;
  survivalBullets: string[];
  commonTrap: string;
}

const WORLDS: WorldInfo[] = [
  {
    id: 'mundo1',
    shortName: 'Mundo 1',
    title: 'Fundamentos, EPS y Diagramas de Flujo',
    subtitle: 'De cero a pensar como un ingeniero: Entrada, Proceso y Salida.',
    topics: 'T1.1, T1.2 y PA1',
    sprintDays: 'Días 1 y 2',
    icon: <Feather className="w-4 h-4 text-sky-500" />,
    examFocus: 'Base directa para P1 del Examen 1 (1,5 puntos en diagrama y lógica básica)',
    survivalBullets: [
      'Todo programa se diseña primero con EPS (qué entra, qué calculas y qué sale) antes de escribir Python.',
      'Simbología estricta UPV: Inicio y Fin en óvalo; Entrada y Salida en romboide; Proceso en rectángulo; Decisión en rombo con ramas V y F.',
      'El bucle while evalúa una condición con contador manual i = 0; el bucle for recorre elementos directamente.',
      'La IA generativa sirve para estudiar, pero está prohibida en exámenes escritos: domina la sintaxis a mano.',
    ],
    commonTrap:
      'Dibujar rectángulos para pedir datos o mostrar resultados, olvidar inicializar el contador antes del while o actualizar i += 1 fuera del bloque creando bucles infinitos.',
  },
  {
    id: 'mundo2',
    shortName: 'Mundo 2',
    title: 'Python Base, Memoria, Estructuras y Burbuja',
    subtitle: 'El núcleo práctico de la asignatura: 8,5 puntos del Examen 1 salen de aquí.',
    topics: 'T2.1, T2.2, P2 a P4 y Boletín 2',
    sprintDays: 'Días 3 a 5',
    icon: <Flame className="w-4 h-4 text-orange-500" />,
    examFocus: 'Cubre P2 (while mínimo), P3 (filtrar int) y P4 (sumar listas sin librerías)',
    survivalBullets: [
      'Mutabilidad: list y dict se pasan por referencia; int, float, str y tuple son inmutables.',
      'return entrega un valor reutilizable al programa; print() solo muestra texto en pantalla y devuelve None.',
      'isinstance(x, int) distingue enteros reales de cadenas ("23" != 23); recuerda comprobar bool antes porque isinstance(True, int) es True.',
      'Algoritmo de Burbuja y extremos manuales sin min(), max() ni .sort(): doble bucle e intercambio con tupla a, b = b, a.',
    ],
    commonTrap:
      'Usar min(), sort(), numpy o pandas cuando el enunciado prohíbe librerías externas o exige usar while explícitamente.',
  },
  {
    id: 'mundo3',
    shortName: 'Mundo 3',
    title: 'Ficheros de Empresa, CSV, JSON, XML y Office',
    subtitle: 'Automatiza TXT, datos tabulares reales y flujos Word, Excel y PDF sin instalaciones.',
    topics: 'T3.1, T3.2, P5 y P6',
    sprintDays: 'Días 6 y 7',
    icon: <Gem className="w-4 h-4 text-emerald-500" />,
    examFocus: 'Bloque principal del Examen 2 y recuperación global en procesamiento de archivos',
    survivalBullets: [
      'Usa pathlib.Path y encoding="utf-8" dentro de un bloque with open(...) as f: para garantizar compatibilidad entre sistemas.',
      'En CSV cada valor leído llega como str: convierte importes con float(...) y cantidades con int(...) antes de operar.',
      'Añade newline="" al escribir CSV con csv.writer y ensure_ascii=False en json.dump para conservar tildes y eñes.',
      'openpyxl, python-docx y pypdf se practican aquí mediante simulador visual interactivo sin instalar paquetes.',
    ],
    commonTrap:
      'Sumar precios directamente desde csv.DictReader sin convertir a float (concatena texto o lanza TypeError) u olvidar encoding="utf-8".',
  },
  {
    id: 'mundo4',
    shortName: 'Mundo 4',
    title: 'Fechas, API de Odoo 19 e IA Agéntica',
    subtitle: 'Conecta Python con el ERP empresarial y domina prompting profesional.',
    topics: 'T3.2 (Fechas y Odoo), T4.1, T4.2 y P7',
    sprintDays: 'Días 8 y 9',
    icon: <Bot className="w-4 h-4 text-teal-500" />,
    examFocus: 'Consumo real de Odoo 19 JSON/2, cálculo de vencimientos y framework RTCFR',
    survivalBullets: [
      'datetime.strptime(texto, "%Y-%m-%d") parsea fechas; timedelta(days=30) suma días; .strftime(...) formatea.',
      'Odoo 19 JSON/2 usa POST con cabecera Authorization: Bearer <API_KEY> hacia /json/2/<modelo>/<metodo>.',
      'Odoo devuelve False (booleano) cuando un campo como city está vacío en base de datos, no None ni "".',
      'Prompting empresarial RTCFR: Rol, Tarea, Contexto, Formato y Reglas; un agente añade Tools, Memory y Guardrails.',
    ],
    commonTrap:
      'Olvidar la cabecera Authorization Bearer (devuelve 401), enviar GET en vez de POST al endpoint JSON/2 o asumir que un campo vacío viene como texto.',
  },
  {
    id: 'mundo5',
    shortName: 'Mundo 5',
    title: 'Arena de Simulacros Oficiales UPV',
    subtitle: 'Desbloqueo progresivo: accede a cada examen solo tras superar su bloque.',
    topics: 'Cazabugs T1 a T4, EXAMEN 1 y Recuperación Global',
    sprintDays: 'Días 10 a 12',
    icon: <Wand2 className="w-4 h-4 text-indigo-500" />,
    examFocus: 'Simulacros bloqueados hasta completar al 100 % los mundos previos',
    survivalBullets: [
      'Cada quiz Cazabugs se desbloquea al completar su mundo correspondiente (Mundo 1 a Mundo 4).',
      'El simulacro EXAMEN 1 oficial (90 minutos, sin librerías externas) se desbloquea al terminar Mundo 1 y Mundo 2 al 100 %.',
      'La Recuperación Global (0,29 · NF_ord + 0,71 · nota_rec) requiere completar los cuatro bloques previos.',
    ],
    commonTrap:
      'Intentar hacer exámenes finales antes de dominar while, mutabilidad y ficheros provoca memorizar soluciones frágiles que fallan ante cambios de enunciado.',
  },
  {
    id: 'libreta',
    shortName: 'Libreta UPV',
    title: 'Chuleta Legal para tu Libreta Manuscrita',
    subtitle: 'En los exámenes escritos solo entra una libreta cosida o espiral escrita a mano.',
    topics: 'Normativa de examen y 16 fichas esenciales',
    sprintDays: 'Revisión diaria',
    icon: <Sunrise className="w-4 h-4 text-amber-500" />,
    examFocus: 'Prohibidas hojas sueltas o código impreso. Prepara tus 16 fichas de puño y letra.',
    survivalBullets: [
      'Copia a mano cada una de las 16 fichas esenciales conforme superas los mundos.',
      'Incluye plantillas de diagramas while, mínimo manual sin min(), Burbuja sin .sort(), CSV/JSON/XML, Odoo 19 y fórmula de nota.',
      'Al llevarlo escrito de tu puño y letra, el día del examen solo tendrás que adaptar la lógica al enunciado.',
    ],
    commonTrap:
      'Dejar la libreta para la última noche o llevar folios sueltos grapados, ya que los retirarán al entrar al aula.',
  },
  {
    id: 'coleccion',
    shortName: 'Portal',
    title: 'Portal de Guardianes: Colección UPV',
    subtitle: 'Despierta a los 7 guardianes elementales superando mundos, libreta y simulacros.',
    topics: '7 guardianes coleccionables',
    sprintDays: 'Recompensas',
    icon: <Crown className="w-4 h-4 text-fuchsia-500" />,
    examFocus: 'Cada bloque completado revela un guardián nuevo en tu vitrina.',
    survivalBullets: [],
    commonTrap: '',
  },
];

const SPRINT_PLAN = [
  { dias: 'Días 1 y 2', bloque: 'Mundo 1', meta: 'EPS, simbología UPV y trazado de diagramas while/for más 2 retos Python' },
  { dias: 'Días 3 a 5', bloque: 'Mundo 2', meta: 'Memoria y Stack, estructuras, Burbuja y 9 ejercicios clave' },
  { dias: 'Días 6 y 7', bloque: 'Mundo 3', meta: 'Pathlib, TXT, CSV, JSON, XML y simulador Word, Excel y PDF' },
  { dias: 'Días 8 y 9', bloque: 'Mundo 4', meta: 'Fechas de vencimiento, API Odoo 19 en vivo y prompting RTCFR' },
  { dias: 'Días 10 a 12', bloque: 'Mundo 5 y Libreta', meta: 'Cazabugs, EXAMEN 1 cronometrado, Recuperación Global y las 16 fichas a mano' },
];

export default function App() {
  const {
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
    readiness,
  } = useProgressStore();

  const [activeWorld, setActiveWorld] = useState<WorldId>('mundo1');
  const [selectedExByWorld, setSelectedExByWorld] = useState<Record<StudyWorldId, string>>({
    mundo1: 't1_email_check',
    mundo2: 't2_p2_clasificador',
    mundo3: 't3_txt_buscar',
    mundo4: 't3_fecha_plazo',
  });
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pythonVersion, setPythonVersion] = useState<string | null>(null);
  const [pythonOnline, setPythonOnline] = useState<boolean | null>(null);
  const [seenGuardians, setSeenGuardians] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('prgn_seen_guardians_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setPythonOnline(data?.status === 'ok' || Boolean(data?.ok));
          if (typeof data?.python === 'string') {
            setPythonVersion(data.python);
          }
        }
      })
      .catch(() => {
        if (active) setPythonOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!confirmReset) return;
    const t = window.setTimeout(() => setConfirmReset(false), 4000);
    return () => window.clearTimeout(t);
  }, [confirmReset]);

  const isDone = (id: string) => state.completedActivities.includes(id);

  const worldProgress: Record<StudyWorldId, WorldProgressSummary> = {
    mundo1: getWorldProgress('mundo1'),
    mundo2: getWorldProgress('mundo2'),
    mundo3: getWorldProgress('mundo3'),
    mundo4: getWorldProgress('mundo4'),
  };

  const unlockedArenaCount = [
    unlocks.blitzT1,
    unlocks.blitzT2,
    unlocks.blitzT3,
    unlocks.blitzT4,
    unlocks.exam1,
    unlocks.examGlobal,
  ].filter(Boolean).length;

  const validCheckedNotebook = NOTEBOOK_CARDS.filter((c) => state.notebookChecked.includes(c.id)).length;
  const guardians = evaluateGuardians({
    worldProgress,
    notebookCount: validCheckedNotebook,
    notebookTotal: NOTEBOOK_CARDS.length,
    examResults: state.examResults,
  });
  const unlockedGuardiansCount = guardians.filter((g) => g.unlocked).length;
  const newlyUnlockedGuardian = guardians.find((g) => g.unlocked && !seenGuardians.includes(g.id)) ?? null;

  useEffect(() => {
    if (newlyUnlockedGuardian) {
      fireCelebration();
    }
  }, [newlyUnlockedGuardian?.id]);

  const markGuardianSeen = (id: string) => {
    setSeenGuardians((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem('prgn_seen_guardians_v1', JSON.stringify(next));
      } catch {
        // Ignorar si almacenamiento está lleno
      }
      return next;
    });
  };

  const rank = getRank(state.xp);
  const rankPercent = rank.nextXp > 0 ? Math.min(100, Math.round((state.xp / rank.nextXp) * 100)) : 100;
  const meanExam = Number(((readiness.e1 + readiness.e2) / 2).toFixed(1));
  const examMinMet = readiness.e1 >= 4 && readiness.e2 >= 4 && meanExam >= 4;

  const activeWorldMeta = WORLDS.find((w) => w.id === activeWorld) ?? WORLDS[0];

  const handleSelectWorld = (world: WorldId) => {
    setActiveWorld(world);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderExerciseSelector = (worldId: StudyWorldId) => {
    const ids = WORLD_EXERCISES[worldId];
    const currentId = selectedExByWorld[worldId];
    const currentEx = CODE_EXERCISES[currentId];
    const completedInEx = ids.filter((id) => isDone(id)).length;

    return (
      <section className="space-y-4">
        <div className="border-b border-[var(--border-hairline)] pb-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h3 className="text-lg font-bold tracking-[-0.01em] text-[var(--ink-primary)] flex items-center gap-2">
              <Code2 className="w-5 h-5 text-[var(--accent-primary)]" />
              Práctica en Python real
            </h3>
            <span className="text-sm font-semibold tabular-nums text-[var(--ink-muted)]">
              {completedInEx} de {ids.length} ejercicios superados
              {state.examModeNoHints ? ' · Modo examen sin pistas' : ''}
            </span>
          </div>

          {/* Connected tablist selector instead of button wall */}
          <div
            role="tablist"
            aria-label="Selector de ejercicios de código"
            className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)] -mb-3"
          >
            {ids.map((exId, idx) => {
              const ex = CODE_EXERCISES[exId];
              if (!ex) return null;
              const done = isDone(exId);
              const selected = currentId === exId;
              return (
                <button
                  key={exId}
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedExByWorld((prev) => ({ ...prev, [worldId]: exId }))}
                  className={`ui-transition inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium border-b-2 cursor-pointer -mb-px ${
                    selected
                      ? 'border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold bg-[var(--surface-panel)]'
                      : done
                      ? 'border-transparent text-[var(--accent-success)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-tint)]/60'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-tint)]/60'
                  }`}
                >
                  {done && <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--accent-success)]" />}
                  <span className="tabular-nums">
                    {idx + 1}. {ex.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {currentEx && (
          <CodePlayground
            exercise={currentEx}
            savedCode={state.savedCode[currentEx.id]}
            isCompleted={isDone(currentEx.id)}
            examModeNoHints={state.examModeNoHints}
            onSaveCode={saveCode}
            onPassed={completeActivity}
          />
        )}
      </section>
    );
  };

  const renderWorldCompletionBanner = (
    worldId: StudyWorldId,
    unlockText: string,
    nextWorld?: WorldId,
    nextLabel?: string
  ) => {
    const wp = worldProgress[worldId];
    if (!wp.isComplete) return null;
    return (
      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-emerald-600 text-white shrink-0 mt-0.5">
            <Unlock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[var(--ink-primary)] tabular-nums">
              Bloque completado ({wp.completedCount}/{wp.totalCount})
            </h3>
            <p className="text-sm text-[var(--ink-muted)] mt-0.5">{unlockText}</p>
          </div>
        </div>
        {nextWorld && nextLabel ? (
          <button
            onClick={() => handleSelectWorld(nextWorld)}
            className="ui-transition inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--accent-success)] hover:opacity-90 text-white cursor-pointer"
          >
            {nextLabel}
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => handleSelectWorld('mundo5')}
            className="ui-transition inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white cursor-pointer"
          >
            <Trophy className="w-4 h-4" />
            Abrir simulacros
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-page)] text-[var(--ink-primary)] ui-transition">
      {/* Compact single-line header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface-panel)]/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Strong Brand Wordmark + Plain status line */}
          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="font-extrabold text-lg sm:text-xl tracking-[-0.02em] text-[var(--ink-primary)] whitespace-nowrap">
              Gandía Academy
            </h1>
            <span className="hidden md:inline text-sm text-[var(--ink-muted)] truncate">
              UPV 15677
              {pythonOnline === true ? ` · Python ${pythonVersion ?? '3'} conectado` : ''}
              {pythonOnline === false ? ' · Servidor Python desconectado' : ''}
            </span>
          </div>

          {/* Right HUD: UPV Thermometer + XP/Streak + Mode Controls */}
          <div className="flex items-center gap-4 sm:gap-5 shrink-0">
            {/* Termómetro Nota UPV */}
            <div
              className="hidden sm:flex items-center gap-3 text-sm tabular-nums border-r border-[var(--border-hairline)] pr-4"
              title="Guía Docente: mínimo 4,0/10 en Prácticas y en la media de E1+E2. Recuperación = 29% ordinaria + 71% examen global."
            >
              <span className="text-[var(--ink-muted)]">
                E1 <strong className="text-[var(--ink-primary)]">{readiness.e1.toFixed(1)}</strong>
              </span>
              <span className="text-[var(--ink-muted)]">
                E2 <strong className="text-[var(--ink-primary)]">{readiness.e2.toFixed(1)}</strong>
              </span>
              <span
                className={`font-semibold ${
                  examMinMet ? 'text-[var(--accent-success)]' : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                Global {readiness.overall.toFixed(1)}/10
              </span>
            </div>

            {/* XP + Rank + Streak */}
            <div className="hidden lg:flex items-center gap-3 text-sm tabular-nums border-r border-[var(--border-hairline)] pr-4">
              <div className="flex items-center gap-2">
                <span aria-hidden="true">{rank.badge}</span>
                <span className="font-semibold text-[var(--ink-primary)]">{rank.title}</span>
                <span className="text-[var(--accent-primary)] font-bold">{state.xp} XP</span>
              </div>
              <div className="w-16 h-1.5 bg-[var(--surface-tint)] rounded-full overflow-hidden" aria-hidden="true">
                <div
                  className="h-full bg-[var(--accent-primary)] ui-transition"
                  style={{ width: `${rankPercent}%` }}
                />
              </div>
              <span className="inline-flex items-center gap-1 font-semibold text-orange-700 dark:text-orange-400">
                <Flame className="w-4 h-4" />
                {state.streakDays}d
              </span>
            </div>

            {/* Compact action bar */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleExamModeNoHints}
                role="switch"
                aria-checked={state.examModeNoHints}
                className={`ui-transition inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border cursor-pointer ${
                  state.examModeNoHints
                    ? 'bg-rose-700 text-white border-rose-700'
                    : 'bg-[var(--surface-tint)] text-[var(--ink-primary)] border-[var(--border-hairline)] hover:border-[var(--ink-muted)]'
                }`}
                title="Oculta pistas y soluciones en los editores para entrenar como en el examen escrito"
              >
                <ShieldAlert className="w-4 h-4" />
                <span className="hidden sm:inline">{state.examModeNoHints ? 'Modo examen activo' : 'Modo examen'}</span>
              </button>

              <button
                onClick={toggleDarkMode}
                aria-label="Cambiar tema claro u oscuro"
                className="ui-transition p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-panel)] text-[var(--ink-primary)] hover:bg-[var(--surface-tint)] cursor-pointer"
              >
                {state.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={() => {
                  if (confirmReset) {
                    resetAllProgress();
                    setSeenGuardians([]);
                    setConfirmReset(false);
                  } else {
                    setConfirmReset(true);
                  }
                }}
                className={`ui-transition inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                  confirmReset
                    ? 'bg-rose-700 text-white border-rose-700'
                    : 'bg-[var(--surface-panel)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-rose-600'
                }`}
                title="Reiniciar todo el progreso guardado"
              >
                <RotateCcw className="w-4 h-4" />
                {confirmReset && <span>Confirmar</span>}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editorial Sidebar Navigation */}
        <aside className="lg:col-span-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto overflow-x-hidden border border-[var(--border-hairline)] rounded-xl bg-[var(--surface-panel)]">
          <nav aria-label="Mapa de bloques de la asignatura" className="divide-y divide-[var(--border-hairline)]">
            {WORLDS.map((w) => {
              const isSelected = activeWorld === w.id;
              let badgeText = '';
              let percent = 0;
              let lockedHint = false;

              if (w.id === 'mundo1' || w.id === 'mundo2' || w.id === 'mundo3' || w.id === 'mundo4') {
                const wp = worldProgress[w.id];
                badgeText = `${wp.completedCount}/${wp.totalCount}`;
                percent = wp.percent;
              } else if (w.id === 'mundo5') {
                badgeText = `${unlockedArenaCount}/6`;
                percent = Math.round((unlockedArenaCount / 6) * 100);
                lockedHint = unlockedArenaCount === 0;
              } else if (w.id === 'libreta') {
                badgeText = `${validCheckedNotebook}/${NOTEBOOK_CARDS.length}`;
                percent = Math.round((validCheckedNotebook / NOTEBOOK_CARDS.length) * 100);
              } else if (w.id === 'coleccion') {
                badgeText = `${unlockedGuardiansCount}/${guardians.length}`;
                percent = Math.round((unlockedGuardiansCount / guardians.length) * 100);
              }

              return (
                <button
                  key={w.id}
                  onClick={() => handleSelectWorld(w.id)}
                  className={`ui-transition w-full text-left px-4 py-2.5 cursor-pointer relative ${
                    isSelected
                      ? 'bg-[var(--surface-tint)] text-[var(--ink-primary)]'
                      : 'bg-transparent text-[var(--ink-primary)] hover:bg-[var(--surface-tint)]/50'
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--accent-primary)]"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5 font-semibold text-sm">
                      <span className={isSelected ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-muted)]'}>
                        {w.icon}
                      </span>
                      <span>{w.shortName}</span>
                      {lockedHint && <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
                    </span>
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        percent === 100 ? 'text-[var(--accent-success)]' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {badgeText}
                    </span>
                  </div>
                  <div className="text-[13px] text-[var(--ink-muted)] mt-0.5 truncate">{w.topics}</div>
                  <div className="w-full h-0.5 bg-[var(--border-hairline)] mt-2 overflow-hidden">
                    <div
                      className="h-full ui-transition"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: percent === 100 ? 'var(--accent-success)' : 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Sprint Roadmap integrated via 1px hairline divider */}
          <div className="border-t border-[var(--border-hairline)] p-4 bg-[var(--surface-tint)]/40">
            <button
              onClick={() => setShowRoadmap((v) => !v)}
              className="w-full flex items-center justify-between text-left font-semibold text-sm text-[var(--ink-primary)] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[var(--accent-primary)]" />
                Plan intensivo de 12 días
              </span>
              <span className="text-sm text-[var(--accent-primary)] font-medium">
                {showRoadmap ? 'Ocultar' : 'Ver'}
              </span>
            </button>
            {showRoadmap ? (
              <ol className="mt-3 space-y-2.5 text-[13px] border-t border-[var(--border-hairline)] pt-3">
                {SPRINT_PLAN.map((step) => (
                  <li key={step.dias} className="leading-snug">
                    <div className="font-semibold text-[var(--ink-primary)]">
                      {step.dias}: {step.bloque}
                    </div>
                    <div className="text-[var(--ink-muted)]">{step.meta}</div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-[13px] text-[var(--ink-muted)] mt-1.5 leading-snug">
                Supera cada mundo en orden para desbloquear los simulacros y completar tu libreta manuscrita.
              </p>
            )}
          </div>
        </aside>

        {/* Main Stage */}
        <main className="lg:col-span-9 space-y-8 min-w-0">
          {activeWorld !== 'coleccion' && (
            <section className="border-b border-[var(--border-hairline)] pb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[var(--ink-primary)]">
                {activeWorldMeta.title}
              </h2>
              <p className="text-base text-[var(--ink-muted)] mt-1.5 max-w-[65ch]">{activeWorldMeta.subtitle}</p>
              <p className="text-sm text-[var(--accent-primary)] font-medium mt-2">
                {activeWorldMeta.topics} · {activeWorldMeta.sprintDays} · {activeWorldMeta.examFocus}
              </p>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] overflow-hidden">
                <div className="md:col-span-2 p-5">
                  <h3 className="text-sm font-bold text-[var(--ink-primary)] mb-2.5">
                    Puntos clave para aprobar este bloque
                  </h3>
                  <ul className="space-y-2 text-sm text-[var(--ink-muted)] max-w-[65ch]">
                    {activeWorldMeta.survivalBullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="text-[var(--accent-primary)] font-bold mt-0.5" aria-hidden="true">
                          •
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 bg-[var(--surface-tint)] border-t md:border-t-0 md:border-l border-[var(--border-hairline)]">
                  <h3 className="text-sm font-bold text-amber-800 dark:text-amber-300 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Error frecuente en examen
                  </h3>
                  <p className="text-sm text-[var(--ink-primary)] leading-relaxed">{activeWorldMeta.commonTrap}</p>
                </div>
              </div>
            </section>
          )}

          {/* World-Specific Interactive Labs & Challenges */}
          {activeWorld === 'mundo1' && (
            <div className="space-y-8">
              {renderWorldCompletionBanner(
                'mundo1',
                'Ya has desbloqueado Cazabugs T1 en la Arena de Simulacros.',
                'mundo2',
                'Continuar al Mundo 2'
              )}
              <ConceptGuide lessons={WORLD_CONCEPTS.mundo1} worldKey="mundo1" />
              <EPSBuilder
                isCompleted={isDone('m1_eps_builder')}
                onComplete={() => completeActivity('m1_eps_builder', 40)}
              />
              <FlowchartTracer
                pa1Done={isDone('m1_flowchart_pa1')}
                bugDone={isDone('m1_flowchart_bug')}
                onCompletePA1={() => completeActivity('m1_flowchart_pa1', 40)}
                onCompleteBugChallenge={() => completeActivity('m1_flowchart_bug', 30)}
              />
              {renderExerciseSelector('mundo1')}
            </div>
          )}

          {activeWorld === 'mundo2' && (
            <div className="space-y-8">
              {renderWorldCompletionBanner(
                'mundo2',
                'Has desbloqueado Cazabugs T2 y, si terminaste el Mundo 1, el Simulacro Oficial EXAMEN 1.',
                'mundo3',
                'Continuar al Mundo 3'
              )}
              <ConceptGuide lessons={WORLD_CONCEPTS.mundo2} worldKey="mundo2" />
              <MemoryAndStackLabs
                memoryDone={isDone('m2_memory_lab')}
                callstackDone={isDone('m2_callstack_lab')}
                bubbleDone={isDone('m2_bubble_sim')}
                onCompleteMemory={() => completeActivity('m2_memory_lab', 35)}
                onCompleteCallstack={() => completeActivity('m2_callstack_lab', 35)}
                onCompleteBubble={() => completeActivity('m2_bubble_sim', 35)}
              />
              {renderExerciseSelector('mundo2')}
            </div>
          )}

          {activeWorld === 'mundo3' && (
            <div className="space-y-8">
              {renderWorldCompletionBanner(
                'mundo3',
                'Ya tienes desbloqueado Cazabugs T3 (Ficheros y Automatización Office/PDF).',
                'mundo4',
                'Continuar al Mundo 4'
              )}
              <ConceptGuide lessons={WORLD_CONCEPTS.mundo3} worldKey="mundo3" />
              <Mundo3Labs
                pathDone={isDone('m3_path_lab')}
                formatDone={isDone('m3_format_mapper')}
                officeDone={isDone('m3_office_sim')}
                onCompletePath={() => completeActivity('m3_path_lab', 35)}
                onCompleteFormat={() => completeActivity('m3_format_mapper', 35)}
                onCompleteOffice={() => completeActivity('m3_office_sim', 40)}
              />
              {renderExerciseSelector('mundo3')}
            </div>
          )}

          {activeWorld === 'mundo4' && (
            <div className="space-y-8">
              {renderWorldCompletionBanner(
                'mundo4',
                'Has completado los cuatro bloques de la asignatura. La Arena Final ya está disponible.',
                'mundo5',
                'Ir a la Arena de Simulacros'
              )}
              <ConceptGuide lessons={WORLD_CONCEPTS.mundo4} worldKey="mundo4" />
              <Mundo4Labs
                datetimeDone={isDone('m4_datetime_lab')}
                odooDone={isDone('m4_odoo_inspector')}
                rtcfrDone={isDone('m4_rtcfr_gym')}
                agentsDone={isDone('m4_agents_quiz')}
                onCompleteDatetime={() => completeActivity('m4_datetime_lab', 35)}
                onCompleteOdoo={() => completeActivity('m4_odoo_inspector', 40)}
                onCompleteRtcfr={() => completeActivity('m4_rtcfr_gym', 35)}
                onCompleteAgents={() => completeActivity('m4_agents_quiz', 35)}
              />
              {renderExerciseSelector('mundo4')}
            </div>
          )}

          {activeWorld === 'mundo5' && (
            <ExamArena
              worldProgress={worldProgress}
              unlocks={unlocks}
              completedActivities={state.completedActivities}
              savedCode={state.savedCode}
              quizBestScores={state.quizBestScores}
              examResults={state.examResults}
              onSaveCode={saveCode}
              onCompleteActivity={completeActivity}
              onRecordQuiz={recordQuizScore}
              onRecordExam={recordExamResult}
            />
          )}

          {activeWorld === 'libreta' && (
            <NotebookView checkedIds={state.notebookChecked} onToggle={toggleNotebookCard} />
          )}

          {activeWorld === 'coleccion' && (
            <PortalView guardians={guardians} onNavigate={handleSelectWorld} />
          )}
        </main>
      </div>

      <GuardianUnlockModal
        guardian={newlyUnlockedGuardian}
        unlockedTotal={unlockedGuardiansCount}
        totalGuardians={guardians.length}
        onClose={() => {
          if (newlyUnlockedGuardian) markGuardianSeen(newlyUnlockedGuardian.id);
        }}
        onOpenPortal={() => {
          if (newlyUnlockedGuardian) markGuardianSeen(newlyUnlockedGuardian.id);
          handleSelectWorld('coleccion');
        }}
      />
    </div>
  );
}
