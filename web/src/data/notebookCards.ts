import type { NotebookCard } from '../types';

export const NOTEBOOK_CARDS: NotebookCard[] = [
  // BLOQUE 1
  {
    id: 'nb_eps',
    world: 'mundo1',
    title: 'Notación Oficial E.P.S. y paso a función Python',
    summary: 'Siempre escribe la firma E.P.S. antes de picar la función en el examen.',
    codeOrFormula: `# Formato oficial:
# entrada1:Tipo, entrada2:Tipo -> nombre_funcion() -> salida:Tipo

# Ejemplo PA1:
# lista_compras:list -> contar_compras_importantes() -> cuantas:int

# Paso directo a Python:
def contar_compras_importantes(lista_compras):
    # Proceso...
    return cuantas`,
    examWarning: 'EXAMEN 1 exige usar la notación E.P.S. trabajada en la asignatura.',
  },
  {
    id: 'nb_simbologia',
    world: 'mundo1',
    title: 'Simbología estricta de Diagramas de Flujo UPV',
    summary: 'Cada figura geométrica tiene un uso único en el examen escrito.',
    codeOrFormula: `Óvalo        -> Inicio / Fin
Romboide     -> Entrada / Salida (pedir datos o mostrar resultado)
Rectángulo   -> Proceso (cálculos, sumas, i = i + 1, asignar variables)
Rombo        -> Decisión / Condición (SIEMPRE 2 flechas: V y F)
Cilindro     -> Archivo o base de datos externa`,
    examWarning: 'Nunca dibujes un rectángulo para pedir datos (input) o mostrar resultados (print).',
  },
  {
    id: 'nb_flujo_while',
    world: 'mundo1',
    title: 'Plantilla Diagrama + Pseudocódigo while sobre Lista',
    summary: 'Esquema exacto para recorrer una lista al derecho o al revés (P1 Examen 1).',
    codeOrFormula: `# Recorrer al revés (de último a primero):
Inicio -> pos = tamaño - 1
          |
     <¿pos >= 0?> --(F)--> Fin
          | (V)
     /Mostrar lista[pos]/
     [pos = pos - 1] --> vuelve al rombo

# Recorrer del principio al final:
pos = 0 -> <¿pos <= tamaño - 1?> --(V)--> proceso -> [pos = pos + 1]`,
    examWarning: 'Con índice 0..tamaño-1, la condición es pos <= tamaño - 1 (al revés: pos >= 0).',
  },
  {
    id: 'nb_tipos_operadores',
    world: 'mundo1',
    title: 'Tipos Básicos, Operadores y Conversiones',
    summary: 'Evita errores de tipo entre cadenas de texto y números.',
    codeOrFormula: `int   -> 23          float -> 19.95 (con PUNTO)
str   -> "23"        bool  -> True / False (mayúscula inicial)

Operadores:  +  -  *  / (decimal)  // (entera)  % (resto)  ** (potencia)
Lógicos:     == (igual)  != (distinto)  <  <=  >  >=  and  or  not

Conversiones: int("23") -> 23 | float("4.5") -> 4.5 | str(10) -> "10"
Redondeo:     round(importe * 1.21, 2)`,
    examWarning: '"23" + "1" da "231" (concatena texto). Convierte con int() o float() antes de operar.',
  },

  // BLOQUE 2
  {
    id: 'nb_estructuras',
    world: 'mundo2',
    title: 'Las 4 Estructuras de Datos y Copias Seguras',
    summary: 'Diferencia mutabilidad, orden, duplicados y sintaxis de acceso.',
    codeOrFormula: `Lista [a, b]   -> Mutable, ordenada. .append(x), .pop(), lista[0], lista[-1]
Tupla (a, b)   -> INMUTABLE, ordenada. Desempaquetado: nombre, importe = t
Dict  {k: v}   -> Claves únicas. d["clave"], d.get("clave", 0), d.items()
Set   {a, b}   -> Sin orden ni duplicados. list(set(lista)) quita repetidos

Copiar lista SIN enlazar memoria:
copia = original.copy()   # o original[:]  (NUNCA copia = original)`,
    examWarning: 'Modificar un dict o list dentro de una función SÍ cambia la variable original fuera.',
  },
  {
    id: 'nb_bucles_funcs',
    world: 'mundo2',
    title: 'Bucles (for / while), Ámbito y return vs print',
    summary: 'El error nº 1 en exámenes es usar print() cuando piden return.',
    codeOrFormula: `for x in lista:                  # Recorre valores directamente
for i in range(len(lista)):      # Recorre índices 0..len-1
for k, v in dicc.items():        # Clave y valor de diccionario

i = 0
while i < len(lista):            # Obligatorio si el examen exige while
    # ...
    i += 1                       # ¡No olvidar incrementar!

# return entrega el resultado y sale | sin return devuelve None`,
    examWarning: 'Usa return cuando pidan "devuelve/retorna"; usa print() solo si piden "imprime/muestra".',
  },
  {
    id: 'nb_patrones_examen1',
    world: 'mundo2',
    title: 'Recetas Examen 1: Mínimo while, Filtrar int y Sumar Listas',
    summary: 'Las 3 plantillas que cubren P2 (2,5 pts), P3 (2,5 pts) y P4 (3,5 pts).',
    codeOrFormula: `# 1) Mínimo con while SIN min():
minimo = gastos[0]
i = 1
while i < len(gastos):
    if gastos[i] < minimo:
        minimo = gastos[i]
    i += 1

# 2) Filtrar solo enteros reales (sin caer en bool):
for elem in clientes:
    if type(elem) == int:        # True/False tienen type bool
        print(elem)

# 3) Sumar 2 listas posición a posición sin numpy/pandas:
total = 0
for i in range(len(lista_a)):
    total += lista_a[i] + lista_b[i]`,
    examWarning: 'isinstance(True, int) es True en Python; usa type(x) == int o descarta bool explícitamente.',
  },
  {
    id: 'nb_burbuja_metodos',
    world: 'mundo2',
    title: 'Algoritmo de Burbuja (sin .sort) + Bolsillo Strings/Stats',
    summary: 'Ordenación manual completa más utilidades de P4 y Boletín 2.',
    codeOrFormula: `# Burbuja creciente (para decreciente cambia > por <):
n = len(lista)
for i in range(n - 1):
    for j in range(n - 1 - i):
        if lista[j] > lista[j + 1]:
            lista[j], lista[j + 1] = lista[j + 1], lista[j]

# Strings: s.strip() | s.lower() | s.split(",") | "@" in s
# Stats:   import statistics -> statistics.mean(v), statistics.median(v)
# Listas:  sum(v), len(v), sorted(v) (solo si NO lo prohíben)`,
    examWarning: 'Nunca uses .sort() ni sorted() en ejercicios donde pidan implementar Burbuja.',
  },

  // BLOQUE 3
  {
    id: 'nb_path_txt',
    world: 'mundo3',
    title: 'Rutas seguras (pathlib) y Lectura/Escritura de TXT',
    summary: 'Patrones limpios con gestor de contexto with y UTF-8.',
    codeOrFormula: `from pathlib import Path
ruta = Path("datos") / "notas.txt"

with open(ruta, "r", encoding="utf-8") as f:
    for linea in f:
        limpia = linea.strip()   # Quita salto de línea \\n

with open(ruta, "w", encoding="utf-8") as f:   # "w" sobrescribe, "a" añade
    f.write("Línea nueva\\n")`,
    examWarning: 'Abrir .docx o .xlsx con open(..., "r") lanza UnicodeDecodeError.',
  },
  {
    id: 'nb_ficheros',
    world: 'mundo3',
    title: 'Plantillas Completas CSV (DictReader/writer) y JSON',
    summary: 'Lectura y escritura tabular y de objetos manteniendo tildes y tipos.',
    codeOrFormula: `import csv, json

# Leer CSV como diccionarios (todo llega como str!):
with open("ventas.csv", "r", encoding="utf-8") as f:
    for fila in csv.DictReader(f):
        total += float(fila["importe"])

# Escribir CSV (obligatorio newline=""):
with open("salida.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["cliente", "total"])

# JSON (True->true, False->false, None->null):
with open("clientes.json", "r", encoding="utf-8") as f:
    datos = json.load(f)
with open("out.json", "w", encoding="utf-8") as f:
    json.dump(datos, f, ensure_ascii=False, indent=2)`,
    examWarning: 'En csv.DictReader cada número llega como str: si no conviertes con float()/int(), falla.',
  },
  {
    id: 'nb_xml',
    world: 'mundo3',
    title: 'Lectura de XML con xml.etree.ElementTree',
    summary: 'Recorrer etiquetas, subetiquetas y atributos en XML de empresa.',
    codeOrFormula: `import xml.etree.ElementTree as ET

arbol = ET.parse("clientes.xml")
raiz = arbol.getroot()

for cli in raiz.findall("cliente"):
    cod = cli.attrib.get("id", "")
    nombre = cli.find("nombre").text
    credito = float(cli.find("credito").text)`,
    examWarning: 'Comprueba if nodo is not None and nodo.text before usar .text si una etiqueta puede faltar.',
  },
  {
    id: 'nb_ofimatica',
    world: 'mundo3',
    title: 'Librerías Ofimáticas y PDF (T3.2)',
    summary: 'Qué librería e índice usar en Excel, Word y PDF.',
    codeOrFormula: `# Excel (.xlsx) -> openpyxl (filas y columnas empiezan en 1!)
from openpyxl import load_workbook
wb = load_workbook("informe.xlsx")
hoja = wb.active
val = hoja["B2"].value           # o hoja.cell(row=2, column=2).value

# Word (.docx) -> python-docx
from docx import Document
doc = Document("carta.docx")     # doc.paragraphs, p.text, doc.add_paragraph(...)

# PDF -> pdfplumber (extraer texto/tablas) | pypdf (PdfReader, PdfWriter, unir)`,
    examWarning: 'En openpyxl las filas y columnas empiezan en 1 (get_column_letter(1) == "A"), no en 0.',
  },

  // BLOQUE 4
  {
    id: 'nb_fechas',
    world: 'mundo4',
    title: 'Fechas y Plazos: datetime, strptime y timedelta',
    summary: 'strptime = Parsear (texto -> fecha); strftime = Formatear (fecha -> texto).',
    codeOrFormula: `from datetime import datetime, timedelta

dt = datetime.strptime("2026-10-21", "%Y-%m-%d")
vencimiento = dt + timedelta(days=30)
texto_es = vencimiento.strftime("%d/%m/%Y")

dias_retraso = (dt_hoy - vencimiento).days

# Códigos: %Y (2026) | %m (01-12) | %d (01-31) | %H:%M`,
    examWarning: 'Restar dos objetos datetime devuelve siempre un objeto timedelta (usa .days).',
  },
  {
    id: 'nb_odoo_ia',
    world: 'mundo4',
    title: 'API Odoo 19 JSON/2 (search_read y create)',
    summary: 'Cabeceras obligatorias, filtros domain y el truco del campo vacío False.',
    codeOrFormula: `import requests
headers = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}

# 1) Consultar (POST!):
body = {"domain": [["is_company", "=", True]], "fields": ["name", "city", "credit"], "limit": 10}
r = requests.post(f"{BASE}/json/2/res.partner/search_read", headers=headers, json=body)
for c in r.json():
    ciudad = c["city"] if c["city"] else "Sin ciudad"  # Odoo devuelve False!

# 2) Crear cliente (POST con vals_list):
nuevo = {"vals_list": [{"name": "Pyme S.L.", "city": "Gandia", "credit": 500.0}]}
r2 = requests.post(f"{BASE}/json/2/res.partner/create", headers=headers, json=nuevo)`,
    examWarning: 'Códigos HTTP: 200 OK | 401/403 Bearer inválido | 404 URL/método | 400/422 JSON o campo erróneo.',
  },
  {
    id: 'nb_ia_rtcfr',
    world: 'mundo4',
    title: 'Prompting RTCFR, Agentes IA y Coste por Caracteres',
    summary: 'Anatomía de un prompt profesional y diferencia entre chatbot y agente.',
    codeOrFormula: `Prompt RTCFR (5 piezas):
R - Rol:           "Actúa como analista financiero..."
T - Tarea:         "Resume riesgos de impago por cliente..."
C - Contexto:      "Pyme distribuidora con plazo máximo 30 días..."
F - Formato:       "Tabla Markdown con Cliente | Días | Acción..."
R - Restricciones: "Máx. 150 palabras; no inventes datos faltantes."

Agente IA = LLM + Tools (APIs/Archivos) + Memory + Guardrails (límites)`,
    examWarning: 'La IA está totalmente prohibida durante los exámenes escritos presenciales.',
  },
  {
    id: 'nb_calculo_nota',
    world: 'mundo4',
    title: 'Reglas del Examen Escrito y Fórmula de Aprobado UPV',
    summary: 'Lo que debes cumplir dentro del aula y cómo se calcula tu nota final.',
    codeOrFormula: `Normativa del aula:
- Libreta cosida o de espiral 100% MANUSCRITA (sin hojas sueltas ni impresos).
- Escribe primero E.P.S., respeta las restricciones ("sin min()", "usa while").

Cálculo oficial Guía Docente (15677):
- NF_ord = 0.20*E1 + 0.20*E2 + 0.20*P + 0.30*PR + 0.10*O
- Mínimo obligatorio >= 4.0/10 en Prácticas (PR) y en media (E1+E2)/2.
- Recuperación: NF_rec = 0.29*NF_ord + 0.71*nota_rec`,
    examWarning: 'Si sacas menos de 4,0 en la media de los exámenes escritos, no promedias aunque tengas prácticas aprobadas.',
  },
];
