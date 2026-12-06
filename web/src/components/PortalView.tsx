import React, { useState } from 'react';
import { Lock, Sparkles, ArrowRight, X, ShieldCheck } from 'lucide-react';
import type { WorldId } from '../types';
import type { GuardianStatus } from '../data/guardians';

interface PortalViewProps {
  guardians: GuardianStatus[];
  onNavigate: (world: WorldId) => void;
}

export const PortalView: React.FC<PortalViewProps> = ({ guardians, onNavigate }) => {
  const [selected, setSelected] = useState<GuardianStatus | null>(null);

  const unlockedCount = guardians.filter((g) => g.unlocked).length;
  const totalCount = guardians.length;
  const overallPct = Math.round((unlockedCount / totalCount) * 100);

  const nextLocked = guardians.find((g) => !g.unlocked);

  return (
    <div className="space-y-6">
      {/* Header resumen del Portal */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-[65ch]">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--ink-primary)] tracking-[-0.02em]">
              Portal de Guardianes: Colección UPV
            </h2>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              {unlockedCount === totalCount
                ? 'Has despertado a los 7 guardianes del Portal. Estás listo para arrasar en el examen.'
                : nextLocked
                ? `Cada bloque superado, ficha de libreta o simulacro aprobado desbloquea una figura elemental. Tu próximo objetivo: ${nextLocked.name} (${nextLocked.progressText}).`
                : 'Supera retos para revelar cada silueta elemental.'}
            </p>
          </div>

          <div className="min-w-[200px]">
            <div className="flex justify-between text-sm font-bold tabular-nums mb-1.5">
              <span className="text-[var(--ink-primary)]">Vitrina del Portal</span>
              <span className="text-[var(--accent-primary)]">
                {unlockedCount} / {totalCount} ({overallPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[var(--surface-tint)] overflow-hidden">
              <div
                className="h-full ui-transition"
                style={{
                  width: `${overallPct}%`,
                  backgroundColor: unlockedCount === totalCount ? 'var(--accent-success)' : 'var(--accent-primary)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Vitrina de los 7 Guardianes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {guardians.map((g) => {
          const pct = g.unlocked ? 100 : Math.max(0, Math.min(99, g.progressPercent));
          const unrevealedTop = 100 - pct;
          const revealBrightness = (0.55 + (pct / 100) * 0.45).toFixed(2);
          const revealSaturate = (0.55 + (pct / 100) * 0.45).toFixed(2);
          const revealBlur = Math.max(0, 2 - (pct / 100) * 2).toFixed(1);

          return (
            <article
              key={g.id}
              className={`ui-transition rounded-xl border overflow-hidden flex flex-col justify-between ${
                g.unlocked
                  ? 'bg-[var(--surface-panel)] border-[var(--border-hairline)] hover:border-[var(--ink-muted)]'
                  : 'bg-[var(--surface-panel)] border-[var(--border-hairline)]'
              }`}
            >
              {/* Contenedor cuadrado 1:1 en #121921 para fundirse con la iluminación del pedestal */}
              <div
                onClick={() => g.unlocked && setSelected(g)}
                className={`relative aspect-square w-full bg-[#121921] overflow-hidden ${
                  g.unlocked ? 'cursor-pointer group' : ''
                }`}
              >
                {/* Aura elemental sutil */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none ui-transition"
                  style={{
                    opacity: g.unlocked ? 0.32 : 0.16 + (pct / 100) * 0.24,
                    background: `radial-gradient(circle at 50% 85%, ${g.accentColor}, transparent 70%)`,
                  }}
                />

                {g.unlocked ? (
                  <img
                    src={g.image}
                    alt={`${g.name}, ${g.title}`}
                    className="w-full h-full object-cover ui-transition group-hover:scale-[1.03]"
                  />
                ) : (
                  <>
                    {/* Capa 1: Silueta en sombra para la parte aún por descubrir */}
                    <img
                      src={g.image}
                      alt={`Silueta en invocación de ${g.name} (${pct}%)`}
                      style={{
                        filter: 'grayscale(1) brightness(0.13) contrast(1.35) blur(4px)',
                      }}
                      className="w-full h-full object-cover opacity-85 select-none"
                    />

                    {/* Capa 2: Materialización progresiva desde el pedestal hacia arriba */}
                    {pct > 0 && (
                      <img
                        src={g.image}
                        alt=""
                        aria-hidden="true"
                        style={{
                          clipPath: `inset(${unrevealedTop}% 0 0 0)`,
                          filter: `brightness(${revealBrightness}) saturate(${revealSaturate}) blur(${revealBlur}px)`,
                        }}
                        className="absolute inset-0 w-full h-full object-cover ui-transition select-none pointer-events-none"
                      />
                    )}

                    {/* Línea luminosa horizontal en la altura exacta del porcentaje alcanzado */}
                    {pct > 0 && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 h-[2px] pointer-events-none ui-transition"
                        style={{
                          top: `${unrevealedTop}%`,
                          backgroundColor: g.accentColor,
                          boxShadow: `0 0 12px ${g.accentColor}, 0 0 24px ${g.accentColor}`,
                        }}
                      />
                    )}

                    {/* Indicador discreto que no tapa a la criatura cuando ya avanza (> 0%) */}
                    {pct === 0 ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-slate-950/35">
                        <div
                          className="w-11 h-11 rounded-full flex items-center justify-center border border-white/20 bg-slate-900/80 text-white mb-2 shadow-lg"
                          style={{ boxShadow: `0 0 22px ${g.accentColor}55` }}
                        >
                          <Lock className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-bold text-white tracking-wide">
                          Silueta sellada
                        </span>
                        <span className="text-[13px] text-slate-300 mt-0.5 tabular-nums">
                          0% invocado
                        </span>
                      </div>
                    ) : (
                      <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 border border-white/15 text-white text-[13px] font-bold tabular-nums shadow-md">
                        <Lock className="w-3.5 h-3.5" style={{ color: g.accentColor }} />
                        <span>{pct}% invocado</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Info de la figura */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-extrabold text-base text-[var(--ink-primary)]">
                      {g.unlocked ? g.name : 'Guardián misterioso'}
                    </h3>
                    <span className="text-[13px] font-semibold" style={{ color: g.accentColor }}>
                      {g.element}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-muted)] mt-0.5">
                    {g.unlocked ? g.title : g.unlockRequirementText}
                  </p>
                </div>

                {g.unlocked ? (
                  <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                    <p className="text-[13px] text-[var(--ink-primary)] leading-snug">
                      {g.powerUpv}
                    </p>
                    <button
                      onClick={() => setSelected(g)}
                      className="ui-transition w-full py-2 px-3 rounded-lg text-sm font-semibold bg-[var(--surface-tint)] hover:bg-[var(--border-hairline)] text-[var(--ink-primary)] cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
                      Ver ficha completa
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                    <div className="flex justify-between text-[13px] font-medium tabular-nums text-[var(--ink-muted)]">
                      <span>{g.progressText}</span>
                      <span>{g.progressPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[var(--surface-tint)] overflow-hidden">
                      <div
                        className="h-full ui-transition"
                        style={{ width: `${g.progressPercent}%`, backgroundColor: g.accentColor }}
                      />
                    </div>
                    <button
                      onClick={() => onNavigate(g.targetWorld)}
                      className="ui-transition w-full py-2 px-3 rounded-lg text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      Ir a desbloquear
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Modal de inspección al hacer clic en un guardián desbloqueado */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detalle de ${selected.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-w-lg w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-square max-h-[340px] w-full bg-[#121921] flex items-center justify-center overflow-hidden">
              <img src={selected.image} alt={selected.name} className="w-full h-full object-contain" />
              <button
                onClick={() => setSelected(null)}
                aria-label="Cerrar detalle"
                className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xl font-extrabold text-[var(--ink-primary)]">
                  {selected.name}: {selected.title}
                </h3>
                <span className="text-sm font-bold" style={{ color: selected.accentColor }}>
                  {selected.rarity}
                </span>
              </div>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{selected.lore}</p>
              <div className="rounded-lg bg-[var(--surface-tint)] p-3.5 text-sm text-[var(--ink-primary)] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-success)] shrink-0 mt-0.5" />
                <div>
                  <strong>Poder en el examen: </strong>
                  {selected.powerUpv}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface GuardianUnlockModalProps {
  guardian: GuardianStatus | null;
  unlockedTotal: number;
  totalGuardians: number;
  onClose: () => void;
  onOpenPortal: () => void;
}

export const GuardianUnlockModal: React.FC<GuardianUnlockModalProps> = ({
  guardian,
  unlockedTotal,
  totalGuardians,
  onClose,
  onOpenPortal,
}) => {
  if (!guardian) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Nuevo guardián desbloqueado: ${guardian.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-w-md w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-square w-full bg-[#121921] overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1/2 opacity-45 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 85%, ${guardian.accentColor}, transparent 70%)`,
            }}
          />
          <img src={guardian.image} alt={guardian.name} className="w-full h-full object-cover" />
          <button
            onClick={onClose}
            aria-label="Cerrar aviso de recompensa"
            className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <div className="text-sm font-bold" style={{ color: guardian.accentColor }}>
              Nuevo guardián despertado · {guardian.element} ({unlockedTotal}/{totalGuardians})
            </div>
            <h3 className="text-2xl font-extrabold text-[var(--ink-primary)] mt-1">
              {guardian.name}: {guardian.title}
            </h3>
            <p className="text-sm text-[var(--ink-muted)] mt-1.5 leading-relaxed">{guardian.lore}</p>
          </div>

          <div className="rounded-lg bg-[var(--surface-tint)] p-3 text-sm text-[var(--ink-primary)] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--accent-success)] shrink-0 mt-0.5" />
            <span>{guardian.powerUpv}</span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              onClick={onOpenPortal}
              className="ui-transition flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              Ver en el Portal
            </button>
            <button
              onClick={onClose}
              className="ui-transition py-2.5 px-4 rounded-lg text-sm font-semibold bg-[var(--surface-tint)] hover:bg-[var(--border-hairline)] text-[var(--ink-primary)] cursor-pointer"
            >
              Seguir estudiando
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
