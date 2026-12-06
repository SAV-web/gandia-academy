import React, { useState } from 'react';
import { FolderTree, FileSpreadsheet, FileText, FileCode, CheckCircle2, XCircle } from 'lucide-react';

interface Mundo3LabsProps {
  pathDone: boolean;
  formatDone: boolean;
  officeDone: boolean;
  onCompletePath: () => void;
  onCompleteFormat: () => void;
  onCompleteOffice: () => void;
}

export const Mundo3Labs: React.FC<Mundo3LabsProps> = ({
  pathDone,
  formatDone,
  officeDone,
  onCompletePath,
  onCompleteFormat,
  onCompleteOffice,
}) => {
  // 1. Pathlib & open modes
  const [stemAns, setStemAns] = useState('');
  const [modeAns, setModeAns] = useState('');
  const [binAns, setBinAns] = useState('');
  const [pathMsg, setPathMsg] = useState<string | null>(null);

  const checkPathLab = () => {
    if (stemAns === 'factura' && modeAns === '"a"' && binAns === 'UnicodeDecodeError') {
      setPathMsg('¡Perfecto! Dominas pathlib (.stem/.suffix) y los modos de apertura de ficheros.');
      onCompletePath();
    } else {
      setPathMsg('Revisa: p.stem quita la extensión; "a" añade sin borrar; leer binario como texto lanza UnicodeDecodeError.');
    }
  };

  // 2. Format Mapper (JSON vs Python vs XML)
  const [jsonBool, setJsonBool] = useState('');
  const [jsonNone, setJsonNone] = useState('');
  const [xmlType, setXmlType] = useState('');
  const [formatMsg, setFormatMsg] = useState<string | null>(null);

  const checkFormatLab = () => {
    if (jsonBool === 'true' && jsonNone === 'null' && xmlType === 'str') {
      setFormatMsg('¡Exacto! Recuerda: en JSON es true/null y en XML todo texto entre etiquetas llega como str.');
      onCompleteFormat();
    } else {
      setFormatMsg('Revisa la tabla de correspondencias de T3.1: True -> true, None -> null, XML -> str.');
    }
  };

  // 3. Zero-Install Office Simulator (openpyxl / python-docx / pypdf)
  const [activeOfficeTab, setActiveOfficeTab] = useState<'excel' | 'word' | 'pdf'>('excel');
  const [excelBlank, setExcelBlank] = useState('');
  const [wordBlank, setWordBlank] = useState('');
  const [pdfBlank, setPdfBlank] = useState('');
  const [officeSolved, setOfficeSolved] = useState<string[]>([]);

  const checkOffice = (tab: 'excel' | 'word' | 'pdf') => {
    const ok =
      (tab === 'excel' && excelBlank === 'load_workbook') ||
      (tab === 'word' && wordBlank === 'paragraphs') ||
      (tab === 'pdf' && pdfBlank === 'extract_text');
    if (ok) {
      const next = officeSolved.includes(tab) ? officeSolved : [...officeSolved, tab];
      setOfficeSolved(next);
      if (next.length === 3) onCompleteOffice();
    }
  };

  return (
    <div className="space-y-6">
      {/* LAB 1: Pathlib & open() */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Tema 3.1 · pathlib y Modos de Apertura
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-blue-500" />
              Laboratorio de Rutas y Archivos
            </h3>
          </div>
          {pathDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-mono text-slate-500 mb-1.5">
              p = Path("facturas/2026/factura.pdf")
            </div>
            <label className="block text-xs font-semibold mb-1.5">¿Qué devuelve `p.stem`?</label>
            <select
              value={stemAns}
              onChange={(e) => setStemAns(e.target.value)}
              className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono"
            >
              <option value="">Selecciona...</option>
              <option value="factura.pdf">"factura.pdf"</option>
              <option value="factura">"factura"</option>
              <option value=".pdf">".pdf"</option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-mono text-slate-500 mb-1.5">
              open("notas.txt", ___, encoding="utf-8")
            </div>
            <label className="block text-xs font-semibold mb-1.5">Modo para añadir al final sin borrar:</label>
            <select
              value={modeAns}
              onChange={(e) => setModeAns(e.target.value)}
              className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono"
            >
              <option value="">Selecciona...</option>
              <option value='"r"'>"r"</option>
              <option value='"w"'>"w"</option>
              <option value='"a"'>"a"</option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-mono text-slate-500 mb-1.5">
              open("datos.xlsx", "r").read()
            </div>
            <label className="block text-xs font-semibold mb-1.5">Error al leer binario como texto:</label>
            <select
              value={binAns}
              onChange={(e) => setBinAns(e.target.value)}
              className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono"
            >
              <option value="">Selecciona...</option>
              <option value="ZeroDivisionError">ZeroDivisionError</option>
              <option value="UnicodeDecodeError">UnicodeDecodeError</option>
              <option value="IndexError">IndexError</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={checkPathLab}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
          >
            Validar Laboratorio
          </button>
          {pathMsg && <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{pathMsg}</span>}
        </div>
      </div>

      {/* LAB 2: JSON / XML Format Mapper */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Tema 3.1 · Formatos de Intercambio
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileCode className="w-5 h-5 text-indigo-500" />
              Traductor Python ↔ JSON ↔ XML
            </h3>
          </div>
          {formatDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-semibold mb-1.5">Python `True` en archivo `.json`:</div>
            <select
              value={jsonBool}
              onChange={(e) => setJsonBool(e.target.value)}
              className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono"
            >
              <option value="">Selecciona...</option>
              <option value="True">True</option>
              <option value="true">true</option>
              <option value="1">1</option>
            </select>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-semibold mb-1.5">Python `None` en archivo `.json`:</div>
            <select
              value={jsonNone}
              onChange={(e) => setJsonNone(e.target.value)}
              className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono"
            >
              <option value="">Selecciona...</option>
              <option value="None">None</option>
              <option value="null">null</option>
              <option value="undefined">undefined</option>
            </select>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-semibold mb-1.5">Tipo de `&lt;edad&gt;35&lt;/edad&gt;` al leer XML:</div>
            <select
              value={xmlType}
              onChange={(e) => setXmlType(e.target.value)}
              className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono"
            >
              <option value="">Selecciona...</option>
              <option value="int">int (entero)</option>
              <option value="str">str (cadena de texto)</option>
              <option value="float">float</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={checkFormatLab}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
          >
            Comprobar Correspondencias
          </button>
          {formatMsg && <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{formatMsg}</span>}
        </div>
      </div>

      {/* LAB 3: Simulador Zero-Install Ofimática T3.2 */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Tema 3.2 · Simulador Zero-Install de Documentos Ofimáticos ({officeSolved.length}/3)
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Excel (`openpyxl`), Word (`python-docx`) y PDF (`pdfplumber`/`pypdf`)
            </h3>
          </div>
          {officeDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completado
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setActiveOfficeTab('excel')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              activeOfficeTab === 'excel' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" /> Excel (`openpyxl`) {officeSolved.includes('excel') && '✓'}
          </button>
          <button
            onClick={() => setActiveOfficeTab('word')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              activeOfficeTab === 'word' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" /> Word (`python-docx`) {officeSolved.includes('word') && '✓'}
          </button>
          <button
            onClick={() => setActiveOfficeTab('pdf')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              activeOfficeTab === 'pdf' ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" /> PDF (`pdfplumber` / `pypdf`) {officeSolved.includes('pdf') && '✓'}
          </button>
        </div>

        {activeOfficeTab === 'excel' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs space-y-1.5">
              <div className="text-slate-400"># Cargar libro Excel y leer celda C2</div>
              <div>import openpyxl</div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>wb = openpyxl.</span>
                <select
                  value={excelBlank}
                  onChange={(e) => setExcelBlank(e.target.value)}
                  className="bg-slate-800 text-emerald-300 px-2 py-0.5 rounded border border-slate-600"
                >
                  <option value="">???</option>
                  <option value="open_excel">open_excel</option>
                  <option value="load_workbook">load_workbook</option>
                  <option value="read_csv">read_csv</option>
                </select>
                <span>("datos.xlsx")</span>
              </div>
              <div>hoja = wb.active</div>
              <div>print(hoja["C2"].value)</div>
              <div>wb.save("datos_out.xlsx")</div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2 text-xs">
              <div className="font-bold text-emerald-900 dark:text-emerald-200">Vista previa de hoja activa:</div>
              <div className="grid grid-cols-3 gap-1 font-mono text-[11px] text-center">
                <div className="bg-emerald-600 text-white p-1 rounded">A: Nombre</div>
                <div className="bg-emerald-600 text-white p-1 rounded">B: Edad</div>
                <div className="bg-emerald-600 text-white p-1 rounded">C: Producción</div>
                <div className="bg-white dark:bg-slate-900 p-1 rounded border">Jorge</div>
                <div className="bg-white dark:bg-slate-900 p-1 rounded border">60</div>
                <div className="bg-amber-100 dark:bg-amber-900/50 p-1 rounded border font-bold">81 (C2)</div>
              </div>
              <button
                onClick={() => checkOffice('excel')}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
              >
                Comprobar Excel
              </button>
              {excelBlank && excelBlank !== 'load_workbook' && (
                <div className="text-rose-600 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> En openpyxl se usa `load_workbook()`.</div>
              )}
            </div>
          </div>
        )}

        {activeOfficeTab === 'word' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs space-y-1.5">
              <div className="text-slate-400"># Recorrer párrafos en python-docx</div>
              <div>import docx</div>
              <div>doc = docx.Document("informe.docx")</div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>for p in doc.</span>
                <select
                  value={wordBlank}
                  onChange={(e) => setWordBlank(e.target.value)}
                  className="bg-slate-800 text-blue-300 px-2 py-0.5 rounded border border-slate-600"
                >
                  <option value="">???</option>
                  <option value="lines">lines</option>
                  <option value="paragraphs">paragraphs</option>
                  <option value="pages">pages</option>
                </select>
                <span>:</span>
              </div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;if p.text: print(p.text)</div>
            </div>
            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-2 text-xs">
              <div className="font-bold text-blue-900 dark:text-blue-200">Jerarquía python-docx:</div>
              <p><strong>Document</strong> (archivo) → <strong>Paragraph</strong> (párrafos) → <strong>Run</strong> (fragmentos con negrita/color).</p>
              <button
                onClick={() => checkOffice('word')}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer"
              >
                Comprobar Word
              </button>
            </div>
          </div>
        )}

        {activeOfficeTab === 'pdf' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs space-y-1.5">
              <div className="text-slate-400"># Extraer texto con pdfplumber (y pypdf une/divide)</div>
              <div>import pdfplumber</div>
              <div>with pdfplumber.open("factura.pdf") as pdf:</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;for page in pdf.pages:</div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;texto = page.</span>
                <select
                  value={pdfBlank}
                  onChange={(e) => setPdfBlank(e.target.value)}
                  className="bg-slate-800 text-rose-300 px-2 py-0.5 rounded border border-slate-600"
                >
                  <option value="">???</option>
                  <option value="read_pdf">read_pdf</option>
                  <option value="extract_text">extract_text</option>
                  <option value="get_value">get_value</option>
                </select>
                <span>()</span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-2 text-xs">
              <div className="font-bold text-rose-900 dark:text-rose-200">Regla de examen T3.2:</div>
              <p><code>pdfplumber</code> extrae texto/tablas con precisión; <code>pypdf</code> (<code>PdfMerger</code>, <code>PdfReader</code>, <code>PdfWriter</code>) une y divide páginas.</p>
              <button
                onClick={() => checkOffice('pdf')}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
              >
                Comprobar PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
