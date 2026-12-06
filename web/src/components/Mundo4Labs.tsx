import React, { useState } from 'react';
import { Calendar, Globe, Bot, ShieldCheck, CheckCircle2, Send, RefreshCw } from 'lucide-react';

interface Mundo4LabsProps {
  datetimeDone: boolean;
  odooDone: boolean;
  rtcfrDone: boolean;
  agentsDone: boolean;
  onCompleteDatetime: () => void;
  onCompleteOdoo: () => void;
  onCompleteRtcfr: () => void;
  onCompleteAgents: () => void;
}

export const Mundo4Labs: React.FC<Mundo4LabsProps> = ({
  datetimeDone,
  odooDone,
  rtcfrDone,
  agentsDone,
  onCompleteDatetime,
  onCompleteOdoo,
  onCompleteRtcfr,
  onCompleteAgents,
}) => {
  // 1. Datetime & timedelta trainer
  const [dtMethod, setDtMethod] = useState('');
  const [dtPattern, setDtPattern] = useState('');
  const [dtMsg, setDtMsg] = useState<string | null>(null);

  const checkDatetime = () => {
    if (dtMethod === 'strptime' && dtPattern === '%d/%m/%Y') {
      setDtMsg('¡Exacto! strptime() parsea texto a datetime, y "%d/%m/%Y" coincide con "21/10/2026".');
      onCompleteDatetime();
    } else {
      setDtMsg('Recuerda: strptime = Parse (texto -> fecha); strftime = Format (fecha -> texto). Y %Y es año 4 dígitos.');
    }
  };

  // 2. Live Mock Odoo 19 REST Inspector
  const [apiKey, setApiKey] = useState('UPV_PRGN_DEMO_KEY');
  const [limit, setLimit] = useState(5);
  const [httpStatus, setHttpStatus] = useState<number | null>(null);
  const [odooResponse, setOdooResponse] = useState<string>('');
  const [loadingOdoo, setLoadingOdoo] = useState(false);

  const callOdoo = async () => {
    setLoadingOdoo(true);
    try {
      const resp = await fetch('/mock-odoo/json/2/res.partner/search_read', {
        method: 'POST',
        headers: {
          Authorization: `bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          domain: [],
          fields: ['name', 'email', 'city', 'credit'],
          limit,
        }),
      });
      setHttpStatus(resp.status);
      const data = await resp.json();
      setOdooResponse(JSON.stringify(data, null, 2));
      if (resp.ok) {
        onCompleteOdoo();
      }
    } catch {
      setHttpStatus(500);
      setOdooResponse('{"error": "No se pudo conectar con server.py"}');
    } finally {
      setLoadingOdoo(false);
    }
  };

  // 3. RTCFR Prompt Gym & Anti-Copy-Paste Auditor
  const [rtcfrMap, setRtcfrMap] = useState({ r: '', t: '', c: '', f: '', rest: '' });
  const [bugAudit, setBugAudit] = useState('');
  const [rtcfrMsg, setRtcfrMsg] = useState<string | null>(null);

  const checkRtcfr = () => {
    const allOk =
      rtcfrMap.r === 'Rol' &&
      rtcfrMap.t === 'Tarea' &&
      rtcfrMap.c === 'Contexto' &&
      rtcfrMap.f === 'Formato' &&
      rtcfrMap.rest === 'Restricciones' &&
      bugAudit === 'edge';
    if (allOk) {
      setRtcfrMsg('¡Auditoría y framework RTCFR clavados! Nunca uses la IA como caja negra sin validar casos límite.');
      onCompleteRtcfr();
    } else {
      setRtcfrMsg('Revisa el orden RTCFR y detecta qué error silencioso tiene el código IA de ejemplo (`>` vs `>=`).');
    }
  };

  // 4. Agentes vs Scripting + MCP + Human-in-the-Loop
  const [mcpAns, setMcpAns] = useState('');
  const [hitlAns, setHitlAns] = useState('');
  const [agentsMsg, setAgentsMsg] = useState<string | null>(null);

  const checkAgents = () => {
    if (mcpAns === 'enchufe' && hitlAns === 'validar') {
      setAgentsMsg('¡Correcto! MCP estandariza la conexión a herramientas y Human-in-the-Loop protege acciones críticas.');
      onCompleteAgents();
    } else {
      setAgentsMsg('Revisa las diapositivas de T4.2: MCP conecta agente con APIs externas, y HITL exige validación humana.');
    }
  };

  return (
    <div className="space-y-6">
      {/* LAB 1: Datetime */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Tema 3.5 · Gestión de Fechas y Plazos
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-500" />
              Entrenador de `strptime`, `strftime` y `timedelta`
            </h3>
          </div>
          {datetimeDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <div className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs space-y-2 mb-3">
          <div className="text-slate-400"># Convierte el texto "21/10/2026" a objeto datetime y suma 15 días:</div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span>dt = datetime.</span>
            <select
              value={dtMethod}
              onChange={(e) => setDtMethod(e.target.value)}
              className="bg-slate-800 text-blue-300 px-2 py-0.5 rounded border border-slate-600"
            >
              <option value="">???</option>
              <option value="strptime">strptime</option>
              <option value="strftime">strftime</option>
            </select>
            <span>("21/10/2026", </span>
            <select
              value={dtPattern}
              onChange={(e) => setDtPattern(e.target.value)}
              className="bg-slate-800 text-emerald-300 px-2 py-0.5 rounded border border-slate-600"
            >
              <option value="">"???"</option>
              <option value="%d/%m/%Y">"%d/%m/%Y"</option>
              <option value="%Y-%m-%d">"%Y-%m-%d"</option>
              <option value="%d/%M/%y">"%d/%M/%y"</option>
            </select>
            <span>)</span>
          </div>
          <div>vencimiento = dt + timedelta(days=15)</div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={checkDatetime}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
          >
            Comprobar Directivas
          </button>
          {dtMsg && <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{dtMsg}</span>}
        </div>
      </div>

      {/* LAB 2: Live Odoo 19 REST Inspector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              Tema 3.6 &amp; Práctica 7 · API REST Odoo 19 en Vivo
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-purple-500" />
              Inspector de Petición HTTP POST (`/json/2/res.partner/search_read`)
            </h3>
          </div>
          {odooDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
          Prueba enviar una petición real a tu servidor Odoo simulado. Prueba primero con la clave válida y luego prueba escribir <code>CLAVE_INCORRECTA</code> para observar el error <strong>401</strong>, y fíjate en el registro <code>Alejandro</code> (`"city": false`).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Cabecera Authorization: bearer
            </label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Límite (`limit`)
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value) || 5)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <button
            onClick={callOdoo}
            disabled={loadingOdoo}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {loadingOdoo ? 'Enviando POST...' : 'Enviar Petición POST a Odoo'}
          </button>
          <button
            onClick={() => setApiKey('CLAVE_INCORRECTA')}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 cursor-pointer"
          >
            Simular 401 (Clave mala)
          </button>
          <button
            onClick={async () => {
              setApiKey('UPV_PRGN_DEMO_KEY');
              await fetch('/api/mock-odoo/reset', { method: 'POST' });
            }}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs bg-slate-200 dark:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Restaurar clave y datos
          </button>
        </div>

        {httpStatus !== null && (
          <div className="rounded-xl bg-slate-950 p-3 text-xs font-mono">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400">Respuesta JSON de Odoo Mock:</span>
              <span
                className={`px-2 py-0.5 rounded font-bold ${
                  httpStatus === 200 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                }`}
              >
                HTTP {httpStatus}
              </span>
            </div>
            <pre className="text-emerald-300 max-h-56 overflow-y-auto whitespace-pre-wrap">{odooResponse}</pre>
          </div>
        )}
      </div>

      {/* LAB 3: RTCFR Prompt Gym + Auditoría Anti-Copy-Paste */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Tema 4.1 · Ingeniería de Prompts &amp; Auditoría Anti-Copy-Paste
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-amber-500" />
              Anatomía RTCFR y Caza de Alucinaciones
            </h3>
          </div>
          {rtcfrDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 mb-4">
          {[
            { key: 'r', label: '1. "Actúa como tutor Python"' },
            { key: 't', label: '2. "Transformar EPS a código"' },
            { key: 'c', label: '3. "Alumnos 1º GETD"' },
            { key: 'f', label: '4. "Bloques Diseño+Código"' },
            { key: 'rest', label: '5. "Sin librerías externas"' },
          ].map((item) => (
            <div key={item.key} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div className="text-[11px] font-medium mb-1.5">{item.label}</div>
              <select
                value={rtcfrMap[item.key as keyof typeof rtcfrMap]}
                onChange={(e) => setRtcfrMap({ ...rtcfrMap, [item.key]: e.target.value })}
                className="w-full text-xs p-1.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
              >
                <option value="">Letra RTCFR...</option>
                <option value="Rol">R — Rol</option>
                <option value="Tarea">T — Tarea</option>
                <option value="Contexto">C — Contexto</option>
                <option value="Formato">F — Formato</option>
                <option value="Restricciones">R — Restricciones</option>
              </select>
            </div>
          ))}
        </div>

        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 mb-3 text-xs">
          <div className="font-bold mb-1">Auditoría de código generado por IA:</div>
          <p className="mb-2">
            La regla de negocio dice: <em>"Desde 1000 € inclusive (≥ 1000 €) se aplica 15% IVA; si es menor, 21%."</em> La IA generó: <code>if precio &gt; 1000: iva = 0.15</code>. ¿Cuál es el fallo silencioso?
          </p>
          <select
            value={bugAudit}
            onChange={(e) => setBugAudit(e.target.value)}
            className="w-full sm:w-auto text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700"
          >
            <option value="">Diagnostica el fallo...</option>
            <option value="syntax">Error de sintaxis por no usar paréntesis</option>
            <option value="edge">Falla en el caso límite 1000 €: usó &gt; en lugar de &gt;=</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={checkRtcfr}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
          >
            Validar Auditoría IA
          </button>
          {rtcfrMsg && <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{rtcfrMsg}</span>}
        </div>
      </div>

      {/* LAB 4: IA Agéntica + MCP + Human-in-the-Loop */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Tema 4.2 · Agentes de IA, MCP y Gobierno
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-500" />
              Control y Seguridad en Automatización Agéntica
            </h3>
          </div>
          {agentsDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
            <div className="font-semibold mb-1.5">¿Qué papel cumple el protocolo abierto MCP?</div>
            <select
              value={mcpAns}
              onChange={(e) => setMcpAns(e.target.value)}
              className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
            >
              <option value="">Elige respuesta...</option>
              <option value="enchufe">Actúa como "enchufe universal" estándar para conectar al agente con Odoo, Excel o Gmail</option>
              <option value="reemplaza">Reemplaza a los servidores web HTTP</option>
            </select>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
            <div className="font-semibold mb-1.5">Antes de que un agente envíe 500 correos de deuda o apruebe pagos:</div>
            <select
              value={hitlAns}
              onChange={(e) => setHitlAns(e.target.value)}
              className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
            >
              <option value="">Elige respuesta...</option>
              <option value="auto">Debe enviarlos autónomamente de madrugada</option>
              <option value="validar">Exigir validación humana obligatoria (Human-in-the-Loop)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={checkAgents}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
          >
            Validar Conceptos Agénticos
          </button>
          {agentsMsg && <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{agentsMsg}</span>}
        </div>
      </div>
    </div>
  );
};
