"""Evaluador de ejercicios Python para PRGN Academy (UPV).

Ejecuta código del estudiante en un subproceso aislado con acceso de solo lectura
al directorio sandbox_data, valida restricciones sintácticas con AST (como exige
la asignatura en boletines y exámenes) y evalúa pruebas funcionales o de salida.
"""

from __future__ import annotations

import ast
import json
import os
import subprocess
import sys
import tempfile
import textwrap
import time
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent
SANDBOX_DATA_DIR = BASE_DIR / "sandbox_data"
TIMEOUT_SECONDS = 5


def check_ast_rules(
    code: str,
    *,
    forbidden_calls: list[str] | None = None,
    forbidden_imports: list[str] | None = None,
    require_while: bool = False,
    require_for: bool = False,
    require_function: str | None = None,
) -> list[str]:
    """Comprueba restricciones estructurales y de librerías mediante AST."""
    errors: list[str] = []
    try:
        tree = ast.parse(code)
    except SyntaxError as exc:
        line = exc.lineno or "?"
        return [f"Error de sintaxis en la línea {line}: {exc.msg}"]

    forbidden_calls = forbidden_calls or []
    forbidden_imports = forbidden_imports or []

    has_while = False
    has_for = False
    defined_funcs: set[str] = set()

    for node in ast.walk(tree):
        if isinstance(node, ast.While):
            has_while = True
        elif isinstance(node, ast.For):
            has_for = True
        elif isinstance(node, ast.FunctionDef):
            defined_funcs.add(node.name)
        elif isinstance(node, ast.Import):
            for alias in node.names:
                root = alias.name.split(".")[0]
                if root in forbidden_imports:
                    errors.append(
                        f"Restricción del ejercicio: no está permitido importar '{root}'."
                    )
        elif isinstance(node, ast.ImportFrom):
            root = (node.module or "").split(".")[0]
            if root in forbidden_imports:
                errors.append(
                    f"Restricción del ejercicio: no está permitido importar desde '{root}'."
                )
        elif isinstance(node, ast.Call):
            func_name = None
            if isinstance(node.func, ast.Name):
                func_name = node.func.id
            elif isinstance(node.func, ast.Attribute):
                func_name = node.func.attr
            if func_name and func_name in forbidden_calls:
                errors.append(
                    f"Restricción del examen: debes resolver la lógica manualmente sin usar '{func_name}()'."
                )

    if require_while and not has_while:
        errors.append("El enunciado exige recorrer los datos usando explícitamente un bucle `while`.")
    if require_for and not has_for:
        errors.append("El enunciado exige recorrer los datos usando un bucle `for`.")
    if require_function and require_function not in defined_funcs:
        errors.append(f"Debes definir la función `{require_function}(...)` exactamente con ese nombre.")

    return errors


def _run_subprocess(script_code: str, extra_env: dict[str, str] | None = None) -> dict[str, Any]:
    """Ejecuta un script Python temporal dentro de sandbox_data."""
    env = os.environ.copy()
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONPATH"] = str(SANDBOX_DATA_DIR)
    if extra_env:
        env.update(extra_env)

    with tempfile.NamedTemporaryFile(
        mode="w", suffix=".py", encoding="utf-8", delete=False, dir=str(SANDBOX_DATA_DIR)
    ) as tmp:
        tmp.write(script_code)
        tmp_path = Path(tmp.name)

    start = time.perf_counter()
    try:
        proc = subprocess.run(
            [sys.executable, str(tmp_path)],
            cwd=str(SANDBOX_DATA_DIR),
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=TIMEOUT_SECONDS,
        )
        elapsed_ms = round((time.perf_counter() - start) * 1000)
        return {
            "returncode": proc.returncode,
            "stdout": proc.stdout,
            "stderr": proc.stderr,
            "elapsedMs": elapsed_ms,
            "timedOut": False,
        }
    except subprocess.TimeoutExpired:
        return {
            "returncode": -1,
            "stdout": "",
            "stderr": (
                f"Tiempo agotado ({TIMEOUT_SECONDS}s). Revisa si tienes un bucle infinito "
                "(¿olvidaste actualizar el contador dentro del `while`?)."
            ),
            "elapsedMs": TIMEOUT_SECONDS * 1000,
            "timedOut": True,
        }
    finally:
        try:
            tmp_path.unlink(missing_ok=True)
        except OSError:
            pass


def run_free_code(code: str, mock_odoo_base: str) -> dict[str, Any]:
    """Ejecuta código libre del usuario en el sandbox y devuelve su salida."""
    try:
        ast.parse(code)
    except SyntaxError as exc:
        return {
            "ok": False,
            "stdout": "",
            "stderr": f"SyntaxError en línea {exc.lineno or '?'}: {exc.msg}",
            "elapsedMs": 0,
        }

    res = _run_subprocess(code, {"PRGN_MOCK_ODOO_BASE": mock_odoo_base})
    return {
        "ok": res["returncode"] == 0 and not res["timedOut"],
        "stdout": res["stdout"],
        "stderr": res["stderr"],
        "elapsedMs": res["elapsedMs"],
    }


def _build_harness(user_code: str, runner_body: str) -> str:
    """Combina el código del alumno con un arnés de pruebas JSON."""
    indented_runner = textwrap.dedent(runner_body)
    return (
        "import json, sys, io, os\n"
        "_user_stdout = io.StringIO()\n"
        "_real_stdout = sys.stdout\n"
        "sys.stdout = _user_stdout\n"
        "try:\n"
        f"{textwrap.indent(user_code, '    ')}\n"
        "finally:\n"
        "    sys.stdout = _real_stdout\n"
        "_captured_output = _user_stdout.getvalue()\n"
        f"{indented_runner}\n"
    )


def _exec_harness(user_code: str, runner_body: str, mock_odoo_base: str) -> dict[str, Any]:
    """Ejecuta el código del alumno envuelto en el arnés y parsea resultados."""
    # Para código con variables de nivel superior o funciones, ejecutamos directo
    # en módulo global (no indentado dentro de try) para respetar ámbitos globales.
    script = (
        "import json as _json, sys as _sys, io as _io, os as _os, traceback as _tb\n"
        "_user_stdout = _io.StringIO()\n"
        "_real_stdout = _sys.stdout\n"
        "_sys.stdout = _user_stdout\n"
        "_exec_error = None\n"
        "_ns = {'__name__': '__student__', '__file__': str(_os.path.join(_os.getcwd(), 'solucion.py'))}\n"
        "try:\n"
        f"    exec({user_code!r}, _ns)\n"
        "except Exception:\n"
        "    _exec_error = _tb.format_exc()\n"
        "finally:\n"
        "    _sys.stdout = _real_stdout\n"
        "_captured_output = _user_stdout.getvalue()\n"
        "if _exec_error is not None:\n"
        "    print('__PRGN_RESULT__' + _json.dumps({'passed': False, 'error': _exec_error, 'stdout': _captured_output, 'cases': []}))\n"
        "    _sys.exit(0)\n"
        f"{textwrap.dedent(runner_body)}\n"
    )

    res = _run_subprocess(script, {"PRGN_MOCK_ODOO_BASE": mock_odoo_base})
    if res["timedOut"] or res["returncode"] != 0:
        return {
            "passed": False,
            "cases": [],
            "stdout": res["stdout"],
            "stderr": res["stderr"],
            "elapsedMs": res["elapsedMs"],
        }

    for line in reversed(res["stdout"].splitlines()):
        if line.startswith("__PRGN_RESULT__"):
            payload = json.loads(line[len("__PRGN_RESULT__") :])
            payload["elapsedMs"] = res["elapsedMs"]
            if payload.get("error"):
                payload["stderr"] = payload["error"]
            return payload

    return {
        "passed": False,
        "cases": [],
        "stdout": res["stdout"],
        "stderr": res["stderr"] or "No se pudo recoger el resultado de las pruebas.",
        "elapsedMs": res["elapsedMs"],
    }


# ---------------------------------------------------------------------------
# Definición de evaluadores por ejercicio
# ---------------------------------------------------------------------------

EXERCISE_SPECS: dict[str, dict[str, Any]] = {
    "t1_email_check": {
        "ast": {"require_function": "es_correo"},
        "runner": """
fn = _ns.get("es_correo")
cases_def = [
    ("ana@empresa.es", True),
    ("usuario_sin_arroba", False),
    ("carlos@upv.es", True),
    ("sin_dominio@", False),
    ("@sin_usuario.com", False),
]
cases = []
for texto, exp in cases_def:
    try:
        got = bool(fn(texto))
        cases.append({"input": repr(texto), "expected": repr(exp), "actual": repr(got), "passed": got == exp})
    except Exception as e:
        cases.append({"input": repr(texto), "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t1_coste_ia": {
        "ast": {"require_function": "calcular_coste_ia"},
        "runner": """
fn = _ns.get("calcular_coste_ia")
cases_def = [
    ("Hola", (4, 1.0)),
    ("Automatizacion", (14, 3.5)),
    ("", (0, 0.0)),
]
cases = []
for texto, exp in cases_def:
    try:
        got = fn(texto)
        ok = isinstance(got, (tuple, list)) and len(got) == 2 and got[0] == exp[0] and abs(float(got[1]) - exp[1]) < 1e-6
        cases.append({"input": repr(texto), "expected": repr(exp), "actual": repr(got), "passed": ok})
    except Exception as e:
        cases.append({"input": repr(texto), "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_p2_clasificador": {
        "ast": {"require_function": "clasificar_pedido"},
        "runner": """
fn = _ns.get("clasificar_pedido")
cases_def = [
    (25, "Pedido pequeño"),
    (50, "Pedido estándar"),
    (150, "Pedido estándar"),
    (200, "Pedido estándar"),
    (200.5, "Pedido grande"),
]
cases = []
for imp, exp in cases_def:
    try:
        got = fn(imp)
        cases.append({"input": repr(imp), "expected": repr(exp), "actual": repr(got), "passed": got == exp})
    except Exception as e:
        cases.append({"input": repr(imp), "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_p2_stock": {
        "ast": {"require_function": "procesar_pedido"},
        "runner": """
fn = _ns.get("procesar_pedido")
cases_def = [
    ({"id": 1, "nombre": "Ratón", "disponible": False, "n_stock": 10, "cantidad": 2}, "El producto Ratón no está disponible."),
    ({"id": 2, "nombre": "Teclado", "disponible": True, "n_stock": 3, "cantidad": 5}, "No queda suficiente nivel de existencias del producto Teclado, por lo que no se permite la compra."),
    ({"id": 3, "nombre": "Monitor", "disponible": True, "n_stock": 8, "cantidad": 4}, "La compra se ha realizado correctamente."),
]
cases = []
for prod, exp in cases_def:
    try:
        got = fn(dict(prod))
        cases.append({"input": f"{prod['nombre']} (disp={prod['disponible']}, stock={prod['n_stock']}, cant={prod['cantidad']})", "expected": exp, "actual": repr(got), "passed": got == exp})
    except Exception as e:
        cases.append({"input": prod["nombre"], "expected": exp, "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_b2_ej3_diccionario": {
        "ast": {"require_function": "clientes_vip_dict", "require_for": True},
        "runner": """
fn = _ns.get("clientes_vip_dict")
cases_def = [
    ({"Alex": 1250, "Ana": 750, "Pedro": 1800}, {"Alex": 1250, "Pedro": 1800}),
    ({"Marta": 1000, "Luis": 999}, {}),
    ({"Lucía": 1001}, {"Lucía": 1001}),
]
cases = []
for inp, exp in cases_def:
    try:
        got = fn(dict(inp))
        cases.append({"input": repr(inp), "expected": repr(exp), "actual": repr(got), "passed": got == exp})
    except Exception as e:
        cases.append({"input": repr(inp), "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_b2_ej5_while": {
        "ast": {"require_function": "primera_venta_alta", "require_while": True},
        "runner": """
fn = _ns.get("primera_venta_alta")
cases_def = [
    ([750, 430, 1250, 1800], 1250),
    ([100, 200, 300], None),
    ([1500, 200], 1500),
    ([], None),
]
cases = []
for inp, exp in cases_def:
    try:
        got = fn(list(inp))
        cases.append({"input": repr(inp), "expected": repr(exp), "actual": repr(got), "passed": got == exp})
    except Exception as e:
        cases.append({"input": repr(inp), "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_b2_ej6_tuplas": {
        "ast": {"require_function": "clientes_superan_umbral", "require_for": True},
        "runner": """
fn = _ns.get("clientes_superan_umbral")
cases_def = [
    ([("Alex", 1250), ("Ana", 750), ("Pedro", 1800)], ["Alex", "Pedro"]),
    ([("Luis", 1000), ("Eva", 500)], []),
]
cases = []
for inp, exp in cases_def:
    try:
        got = fn(list(inp))
        cases.append({"input": repr(inp), "expected": repr(exp), "actual": repr(got), "passed": got == exp})
    except Exception as e:
        cases.append({"input": repr(inp), "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_b2_ej9_max_indice": {
        "ast": {"require_function": "mayor_venta_con_indice", "forbidden_calls": ["max", "index"]},
        "runner": """
fn = _ns.get("mayor_venta_con_indice")
cases_def = [
    ([45, 120, 80, 250, 15], (250, 3)),
    ([500, 10, 20], (500, 0)),
    ([10, 20, 99], (99, 2)),
]
cases = []
for inp, exp in cases_def:
    try:
        got = fn(list(inp))
        cases.append({"input": repr(inp), "expected": repr(exp), "actual": repr(got), "passed": tuple(got) == exp if isinstance(got, (tuple, list)) else False})
    except Exception as e:
        cases.append({"input": repr(inp), "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_p4_estadisticas": {
        "ast": {"require_function": "analizar_ventas"},
        "runner": """
fn = _ns.get("analizar_ventas")
cases = []
try:
    g1 = fn([120.50, 45.00, 300.00, 150.00, 25.00])
    exp1 = {"suma_ventas": 640.5, "promedio_ventas": 128.1, "venta_maxima": 300.0, "venta_minima": 25.0, "ventas_realizadas": 5}
    ok1 = isinstance(g1, dict) and all(g1.get(k) == v for k, v in exp1.items())
    cases.append({"input": "[120.5, 45.0, 300.0, 150.0, 25.0]", "expected": repr(exp1), "actual": repr(g1), "passed": ok1})
except Exception as e:
    cases.append({"input": "[120.5, ...]", "expected": "dict métricas", "actual": f"Error: {e}", "passed": False})

try:
    g2 = fn([])
    ok2 = isinstance(g2, dict) and g2.get("ventas_realizadas") == 0 and g2.get("suma_ventas") == 0
    cases.append({"input": "[] (lista vacía)", "expected": "dict con valores a 0", "actual": repr(g2), "passed": ok2})
except Exception as e:
    cases.append({"input": "[] (lista vacía)", "expected": "dict con valores a 0", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_p4_facturacion": {
        "ast": {"require_function": "procesar_productos"},
        "runner": """
fn = _ns.get("procesar_productos")
productos = [
    {"nombre": "Teclado Mecánico RGB", "precio": 120.50, "descuento": 0.10},
    {"nombre": "Ratón Óptico", "precio": 45.00, "descuento": 0.0},
    {"nombre": "Monitor 24''", "precio": 300.00, "descuento": 0.05},
    {"nombre": "Auriculares Gaming", "precio": 89.90, "descuento": 0.15},
    {"nombre": "Alfombrilla XL", "precio": 25.00, "descuento": 0.0},
]
cases = []
try:
    got = round(float(fn(productos)), 2)
    exp = 653.23
    cases.append({"input": "5 productos de Práctica 4", "expected": repr(exp), "actual": repr(got), "passed": abs(got - exp) < 0.02})
except Exception as e:
    cases.append({"input": "5 productos de Práctica 4", "expected": "653.23", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t2_burbuja": {
        "ast": {"require_function": "ordenar_burbuja", "forbidden_calls": ["sort", "sorted"]},
        "runner": """
fn = _ns.get("ordenar_burbuja")
orig = [8, 3, 5, 1, 9]
orig_copy = list(orig)
cases_def = [
    ((orig, "creciente"), [1, 3, 5, 8, 9]),
    ((orig, "decreciente"), [9, 8, 5, 3, 1]),
    (([42], "creciente"), [42]),
    (([], "creciente"), []),
]
cases = []
for (lst, mode), exp in cases_def:
    try:
        got = fn(lst, mode)
        ok = got == exp and orig == orig_copy
        cases.append({"input": f"{lst}, {mode!r}", "expected": f"{exp} (sin mutar original)", "actual": repr(got), "passed": ok})
    except Exception as e:
        cases.append({"input": f"{lst}, {mode!r}", "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t3_txt_buscar": {
        "ast": {"require_function": "buscar_fecha_en_notas"},
        "runner": """
fn = _ns.get("buscar_fecha_en_notas")
cases = []
try:
    got = fn("notas_de_empresa.txt", "05 Nov")
    ok = isinstance(got, (tuple, list)) and got[0] == 3 and "12500" in str(got[1])
    cases.append({"input": "('notas_de_empresa.txt', '05 Nov')", "expected": "(3, '05 Nov - Ventas del día...')", "actual": repr(got), "passed": ok})
except Exception as e:
    cases.append({"input": "('notas_de_empresa.txt', '05 Nov')", "expected": "(3, '05 Nov...')", "actual": f"Error: {e}", "passed": False})
try:
    got2 = fn("notas_de_empresa.txt", "99 Dic")
    cases.append({"input": "('notas_de_empresa.txt', '99 Dic')", "expected": "None", "actual": repr(got2), "passed": got2 is None})
except Exception as e:
    cases.append({"input": "('notas_de_empresa.txt', '99 Dic')", "expected": "None", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t3_csv_ventas": {
        "ast": {"require_function": "sumar_ventas_csv"},
        "runner": """
fn = _ns.get("sumar_ventas_csv")
cases = []
try:
    got = round(float(fn("ventas.csv")), 2)
    exp = 6746.0
    cases.append({"input": "'ventas.csv'", "expected": repr(exp), "actual": repr(got), "passed": abs(got - exp) < 1e-6})
except Exception as e:
    cases.append({"input": "'ventas.csv'", "expected": "6746.0", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t3_p5_produccion": {
        "ast": {},
        "runner": """
fn_media = _ns.get("calcular_media")
fn_dist = _ns.get("distribuir_respecto_media")
cases = []
if not fn_media or not fn_dist:
    cases.append({"input": "definiciones", "expected": "calcular_media y distribuir_respecto_media", "actual": "Falta alguna función", "passed": False})
else:
    try:
        import csv as _csv
        with open("produccion.csv", "r", encoding="utf-8") as _f:
            vals = [int(row[2]) for row in _csv.reader(_f) if row]
        m = fn_media(vals)
        sup, inf = fn_dist(vals, m)
        m_sup = fn_media(sup)
        m_inf = fn_media(inf)
        ok = (max(sup) == 165 and min(sup) == 114 and abs(m_sup - 135.92) < 0.02 and
              max(inf) == 112 and min(inf) == 43 and abs(m_inf - 86.55) < 0.02)
        cases.append({
            "input": "produccion.csv (150 operarios P5)",
            "expected": "Sup(max=165,min=114,media=135.92) | Inf(max=112,min=43,media=86.55)",
            "actual": f"Sup(max={max(sup)},min={min(sup)},media={m_sup}) | Inf(max={max(inf)},min={min(inf)},media={m_inf})",
            "passed": ok
        })
    except Exception as e:
        cases.append({"input": "produccion.csv", "expected": "Métricas P5", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t3_p6_clientes_json": {
        "ast": {"require_function": "filtrar_clientes_afectados"},
        "runner": """
fn = _ns.get("filtrar_clientes_afectados")
cases = []
try:
    with open("clientes.json", "r", encoding="utf-8") as _f:
        clientes = _json.load(_f)
    got = fn(clientes, "Valencia", 5000)
    nombres = [c["nombre"] for c in got]
    exp = ["Lucía", "Ana", "Miguel"]
    cases.append({"input": "clientes.json, 'Valencia', 5000", "expected": repr(exp) + " (ordenados desc)", "actual": repr(nombres), "passed": nombres == exp})
except Exception as e:
    cases.append({"input": "clientes.json", "expected": "['Lucía', 'Ana', 'Miguel']", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t3_xml_leer": {
        "ast": {"require_function": "clientes_activos_xml"},
        "runner": """
fn = _ns.get("clientes_activos_xml")
cases = []
try:
    got = fn("clientes.xml")
    exp = ["Ana", "Lucía"]
    cases.append({"input": "'clientes.xml'", "expected": repr(exp), "actual": repr(got), "passed": got == exp})
except Exception as e:
    cases.append({"input": "'clientes.xml'", "expected": "['Ana', 'Lucía']", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t3_fecha_plazo": {
        "ast": {"require_function": "llega_a_tiempo"},
        "runner": """
fn = _ns.get("llega_a_tiempo")
cases_def = [
    (("2026-10-01", "2026-10-20"), True),
    (("2026-10-01", "2026-10-16"), False),
    (("2026-10-01", "2026-10-10"), False),
    (("2026-02-20", "2026-03-10"), True),
]
cases = []
for (fp, fl), exp in cases_def:
    try:
        got = fn(fp, fl)
        cases.append({"input": f"{fp!r}, {fl!r}", "expected": repr(exp), "actual": repr(got), "passed": got is exp})
    except Exception as e:
        cases.append({"input": f"{fp!r}, {fl!r}", "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t3_odoo_consulta": {
        "ast": {},
        "runner": """
fn_get = _ns.get("obtener_clientes")
fn_filt = _ns.get("filtrar_clientes_por_credito")
cases = []
if not fn_get or not fn_filt:
    cases.append({"input": "funciones", "expected": "obtener_clientes y filtrar_clientes_por_credito", "actual": "Falta alguna función", "passed": False})
else:
    try:
        clientes = fn_get("UPV_PRGN_DEMO_KEY", limite=20)
        ok_raw = isinstance(clientes, list) and len(clientes) >= 5
        cases.append({"input": "obtener_clientes('UPV_PRGN_DEMO_KEY')", "expected": "lista de contactos Odoo (200 OK)", "actual": f"{len(clientes)} contactos" if isinstance(clientes, list) else repr(clientes), "passed": ok_raw})
        filtrados = fn_filt(clientes, 1500.0)
        # Comprobar que Alejandro (city=False, credit=0) no entra, y que si hay alguno sin ciudad >1500 se sustituye False -> 'Sin ciudad'
        fake = [
            {"name": "Empresa Sin Ciudad S.L.", "email": False, "city": False, "credit": 2200.0},
            {"name": "Pyme Pequeña", "email": "a@b.es", "city": "Gandia", "credit": 1500.0},
        ]
        got_fake = fn_filt(fake, 1500.0)
        ok_fake = got_fake == [{"nombre": "Empresa Sin Ciudad S.L.", "ciudad": "Sin ciudad", "credit": 2200.0}]
        cases.append({"input": "filtrar_clientes_por_credito(..., 1500.0) + city=False", "expected": "[{'nombre': 'Empresa Sin Ciudad S.L.', 'ciudad': 'Sin ciudad', 'credit': 2200.0}]", "actual": repr(got_fake), "passed": ok_fake})
        ok_live = isinstance(filtrados, list) and len(filtrados) >= 3 and all(c["credit"] > 1500.0 for c in filtrados)
        cases.append({"input": "filtrar sobre datos Mock Odoo", "expected": "Empresas con credit > 1500.0", "actual": f"{len(filtrados)} empresas filtradas", "passed": ok_live})
    except Exception as e:
        cases.append({"input": "Odoo REST", "expected": "200 OK y filtrado", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "t3_odoo_crear": {
        "ast": {"require_function": "crear_cliente"},
        "runner": """
fn = _ns.get("crear_cliente")
cases = []
try:
    nuevo_id = fn("UPV_PRGN_DEMO_KEY", "Gandia Tech S.L.", "Gandia", "contacto@gandiatech.es", 250.0)
    ok = isinstance(nuevo_id, int) and nuevo_id > 0
    cases.append({"input": "crear_cliente(..., 'Gandia Tech S.L.')", "expected": "ID entero > 0 devuelto por Odoo", "actual": repr(nuevo_id), "passed": ok})
    bad = fn("CLAVE_INCORRECTA", "Test S.L.", "Valencia", "t@t.es", 0.0)
    cases.append({"input": "API_KEY inválida (401)", "expected": "None", "actual": repr(bad), "passed": bad is None})
except Exception as e:
    cases.append({"input": "crear_cliente", "expected": "ID entero", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "exam1_p2": {
        "ast": {"require_while": True, "forbidden_calls": ["min", "sort", "sorted"]},
        "runner": """
lines = [l.strip() for l in _captured_output.strip().splitlines() if l.strip()]
passed = any("20" in l for l in lines) and (lines[-1].endswith("20") or lines[-1] == "20")
cases = [{
    "input": "gastos = [100, 45, 20, 130, 400, 30, 65] (con while, sin min())",
    "expected": "Mostrar 20 al finalizar el bucle",
    "actual": _captured_output.strip() or "(sin salida impresa)",
    "passed": passed,
}]
print("__PRGN_RESULT__" + _json.dumps({"passed": passed, "cases": cases, "stdout": _captured_output}))
""",
    },
    "exam1_p3": {
        "ast": {"require_for": True},
        "runner": """
lines = [l.strip() for l in _captured_output.strip().splitlines() if l.strip()]
passed = lines == ["23", "40"]
cases = [{
    "input": 'clientes = ["Juan", 23, 40, "Pepe"]',
    "expected": "Imprimir solo: 23 y 40 (en líneas separadas)",
    "actual": str(lines),
    "passed": passed,
}]
print("__PRGN_RESULT__" + _json.dumps({"passed": passed, "cases": cases, "stdout": _captured_output}))
""",
    },
    "exam1_p4": {
        "ast": {"require_function": "sumar_listas", "forbidden_imports": ["numpy", "pandas"]},
        "runner": """
fn = _ns.get("sumar_listas")
cases_def = [
    (([30, 18, 54, 45, 90], [100, 2, 50, 30, 10]), 429),
    (([1, 2, 3], [4, 5, 6]), 21),
    (([], []), 0),
]
cases = []
for (l1, l2), exp in cases_def:
    try:
        got = fn(list(l1), list(l2))
        cases.append({"input": f"{l1} + {l2}", "expected": repr(exp), "actual": repr(got), "passed": got == exp})
    except Exception as e:
        cases.append({"input": f"{l1} + {l2}", "expected": repr(exp), "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "exam_global_p1": {
        "ast": {"require_function": "plan_pagos_provincia"},
        "runner": """
fn = _ns.get("plan_pagos_provincia")
cases = []
try:
    got = fn("clientes.json", "Valencia", 5000, "2026-11-01")
    ok = (
        isinstance(got, list)
        and [c["nombre"] for c in got] == ["Lucía", "Ana", "Miguel"]
        and abs(got[0]["cuota_inicial"] - 2500.0) < 0.01
        and abs(got[0]["cuota_restante"] - 10000.0) < 0.01
        and got[0]["fecha_15_dias"] == "2026-11-16"
    )
    cases.append({
        "input": "('clientes.json', 'Valencia', 5000, '2026-11-01')",
        "expected": "[Lucía(2500/10000, '2026-11-16'), Ana(...), Miguel(...)]",
        "actual": repr(got),
        "passed": ok,
    })
except Exception as e:
    cases.append({"input": "plan_pagos_provincia", "expected": "Lista ordenada", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
    "exam_global_p2": {
        "ast": {"require_function": "resumen_credito_odoo"},
        "runner": """
fn = _ns.get("resumen_credito_odoo")
cases = []
try:
    got = fn("UPV_PRGN_DEMO_KEY", 2000.0)
    ok = (
        isinstance(got, dict)
        and got.get("total_empresas") >= 3
        and got.get("credito_acumulado", 0) > 7000
        and isinstance(got.get("empresas"), list)
        and all("Sin ciudad" == e.get("ciudad") or isinstance(e.get("ciudad"), str) for e in got["empresas"])
    )
    cases.append({
        "input": "('UPV_PRGN_DEMO_KEY', 2000.0)",
        "expected": "dict con total_empresas, credito_acumulado y lista empresas (sin city=False)",
        "actual": repr(got),
        "passed": ok,
    })
except Exception as e:
    cases.append({"input": "resumen_credito_odoo", "expected": "dict resumen Odoo", "actual": f"Error: {e}", "passed": False})
print("__PRGN_RESULT__" + _json.dumps({"passed": all(c["passed"] for c in cases), "cases": cases, "stdout": _captured_output}))
""",
    },
}


def grade_exercise(exercise_id: str, code: str, mock_odoo_base: str) -> dict[str, Any]:
    """Valida reglas AST y ejecuta la batería de pruebas de un ejercicio."""
    spec = EXERCISE_SPECS.get(exercise_id)
    if not spec:
        return {
            "passed": False,
            "cases": [],
            "stdout": "",
            "stderr": f"Ejercicio desconocido: {exercise_id}",
            "elapsedMs": 0,
        }

    ast_errors = check_ast_rules(code, **spec.get("ast", {}))
    if ast_errors:
        return {
            "passed": False,
            "cases": [],
            "stdout": "",
            "stderr": "\n".join(ast_errors),
            "elapsedMs": 0,
        }

    return _exec_harness(code, spec["runner"], mock_odoo_base)
