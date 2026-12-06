"""Pruebas automatizadas para grader.py y server.py (incluyendo Mock Odoo 19)."""

from __future__ import annotations

import json
import os
import sys
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

import requests

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

import grader  # noqa: E402
import server  # noqa: E402


REFERENCE_SOLUTIONS: dict[str, str] = {
    "t1_email_check": """
def es_correo(texto):
    if "@" not in texto:
        return False
    partes = texto.split("@")
    return len(partes[0]) > 0 and "." in partes[1] and len(partes[1]) > 2
""",
    "t1_coste_ia": """
def calcular_coste_ia(texto):
    total = 0
    for _ in texto:
        total += 1
    return total, round(total * 0.25, 2)
""",
    "t2_p2_clasificador": """
def clasificar_pedido(importe):
    limites = [50, 200]
    if importe < limites[0]:
        return "Pedido pequeño"
    elif importe <= limites[1]:
        return "Pedido estándar"
    else:
        return "Pedido grande"
""",
    "t2_p2_stock": """
def procesar_pedido(producto):
    if producto["disponible"] == False:
        return f"El producto {producto['nombre']} no está disponible."
    elif producto["cantidad"] > producto["n_stock"]:
        return f"No queda suficiente nivel de existencias del producto {producto['nombre']}, por lo que no se permite la compra."
    else:
        return "La compra se ha realizado correctamente."
""",
    "t2_b2_ej3_diccionario": """
def clientes_vip_dict(clientes):
    resultado = {}
    for nombre, gasto in clientes.items():
        if gasto > 1000:
            resultado[nombre] = gasto
    return resultado
""",
    "t2_b2_ej5_while": """
def primera_venta_alta(ventas):
    i = 0
    while i < len(ventas):
        if ventas[i] > 1000:
            return ventas[i]
        i += 1
    return None
""",
    "t2_b2_ej6_tuplas": """
def clientes_superan_umbral(ventas):
    vip = []
    for cliente, importe in ventas:
        if importe > 1000:
            vip.append(cliente)
    return vip
""",
    "t2_b2_ej9_max_indice": """
def mayor_venta_con_indice(ventas):
    mayor = ventas[0]
    pos = 0
    for i in range(1, len(ventas)):
        if ventas[i] > mayor:
            mayor = ventas[i]
            pos = i
    return (mayor, pos)
""",
    "t2_p4_estadisticas": """
import statistics

def analizar_ventas(lista_ventas):
    if not lista_ventas:
        return {
            "suma_ventas": 0,
            "promedio_ventas": 0,
            "venta_maxima": 0,
            "venta_minima": 0,
            "ventas_realizadas": 0,
        }
    return {
        "suma_ventas": round(sum(lista_ventas), 2),
        "promedio_ventas": round(statistics.mean(lista_ventas), 2),
        "venta_maxima": max(lista_ventas),
        "venta_minima": min(lista_ventas),
        "ventas_realizadas": len(lista_ventas),
    }
""",
    "t2_p4_facturacion": """
from facturacion import calcular_precio_final

def procesar_productos(lista_productos):
    total_facturacion = 0.0
    for producto in lista_productos:
        precio = calcular_precio_final(producto["precio"], producto["descuento"])
        total_facturacion += precio
    return round(total_facturacion, 2)
""",
    "t2_burbuja": """
def ordenar_burbuja(lista, orden="creciente"):
    copia = list(lista)
    n = len(copia)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if orden == "creciente":
                if copia[j] > copia[j + 1]:
                    copia[j], copia[j + 1] = copia[j + 1], copia[j]
            else:
                if copia[j] < copia[j + 1]:
                    copia[j], copia[j + 1] = copia[j + 1], copia[j]
    return copia
""",
    "t3_txt_buscar": """
def buscar_fecha_en_notas(ruta, texto_clave):
    with open(ruta, "r", encoding="utf-8") as f:
        for idx, linea in enumerate(f, start=1):
            if texto_clave in linea:
                return (idx, linea.strip())
    return None
""",
    "t3_csv_ventas": """
import csv

def sumar_ventas_csv(ruta):
    total = 0.0
    with open(ruta, "r", encoding="utf-8") as f:
        lector = csv.reader(f)
        datos = list(lector)
    for fila in datos[1:]:
        total += float(fila[1])
    return total
""",
    "t3_p5_produccion": """
def calcular_media(valores):
    return round(sum(valores) / len(valores), 2)

def distribuir_respecto_media(valores, media):
    sup_media = []
    inf_igual_media = []
    for v in valores:
        if v > media:
            sup_media.append(v)
        else:
            inf_igual_media.append(v)
    return sup_media, inf_igual_media
""",
    "t3_p6_clientes_json": """
def filtrar_clientes_afectados(clientes, provincia, deuda_minima):
    afectados = [
        c for c in clientes
        if c["provincia"] == provincia and c["deuda"] > deuda_minima
    ]
    return sorted(afectados, key=lambda c: c["deuda"], reverse=True)
""",
    "t3_xml_leer": """
import xml.etree.ElementTree as ET

def clientes_activos_xml(ruta):
    raiz = ET.parse(ruta).getroot()
    activos = []
    for cli in raiz.findall("cliente"):
        if cli.find("activo").text == "true":
            activos.append(cli.find("nombre").text)
    return activos
""",
    "t3_fecha_plazo": """
from datetime import datetime, timedelta

def llega_a_tiempo(fecha_pedido, fecha_limite):
    dt_pedido = datetime.strptime(fecha_pedido, "%Y-%m-%d")
    dt_limite = datetime.strptime(fecha_limite, "%Y-%m-%d")
    llegada = dt_pedido + timedelta(days=15)
    return llegada < dt_limite
""",
    "t3_odoo_consulta": """
import os
import requests

BASE_URL = os.environ.get("PRGN_MOCK_ODOO_BASE", "http://127.0.0.1:8765/mock-odoo")

def obtener_clientes(api_key, limite=50):
    url = f"{BASE_URL}/json/2/res.partner/search_read"
    cabeceras = {
        "Authorization": f"bearer {api_key}",
        "Content-Type": "application/json",
    }
    cuerpo = {
        "domain": [],
        "fields": ["name", "email", "city", "credit"],
        "limit": limite,
    }
    resp = requests.post(url, headers=cabeceras, json=cuerpo, timeout=10)
    if resp.ok:
        return resp.json()
    return []

def filtrar_clientes_por_credito(clientes, credito_minimo):
    resultado = []
    for c in clientes:
        if c["credit"] > credito_minimo:
            ciudad = c["city"] if c["city"] is not False else "Sin ciudad"
            resultado.append({"nombre": c["name"], "ciudad": ciudad, "credit": c["credit"]})
    return resultado
""",
    "t3_odoo_crear": """
import os
import requests

BASE_URL = os.environ.get("PRGN_MOCK_ODOO_BASE", "http://127.0.0.1:8765/mock-odoo")

def crear_cliente(api_key, nombre, ciudad, email, credito=0.0):
    url = f"{BASE_URL}/json/2/res.partner/create"
    cabeceras = {
        "Authorization": f"bearer {api_key}",
        "Content-Type": "application/json",
    }
    cuerpo = {
        "vals": {
            "name": nombre,
            "city": ciudad,
            "email": email,
            "credit": credito,
            "is_company": True,
        }
    }
    resp = requests.post(url, headers=cabeceras, json=cuerpo, timeout=10)
    if resp.ok:
        return resp.json()
    return None
""",
    "exam1_p2": """
gastos = [100, 45, 20, 130, 400, 30, 65]
i = 0
minimo = gastos[0]
while i < len(gastos):
    if gastos[i] < minimo:
        minimo = gastos[i]
    i += 1
print(minimo)
""",
    "exam1_p3": """
clientes = ["Juan", 23, 40, "Pepe"]
for elem in clientes:
    if type(elem) == int:
        print(elem)
""",
    "exam1_p4": """
def sumar_listas(lista1, lista2):
    total = 0
    for i in range(len(lista1)):
        total += lista1[i] + lista2[i]
    return total
""",
    "exam_global_p1": """
import json
from datetime import datetime, timedelta

def plan_pagos_provincia(ruta_json, provincia, umbral, fecha_base):
    with open(ruta_json, "r", encoding="utf-8") as f:
        clientes = json.load(f)
    dt = datetime.strptime(fecha_base, "%Y-%m-%d") + timedelta(days=15)
    fecha_15 = dt.strftime("%Y-%m-%d")
    afectados = [c for c in clientes if c["provincia"] == provincia and c["deuda"] > umbral]
    afectados.sort(key=lambda c: c["deuda"], reverse=True)
    res = []
    for c in afectados:
        res.append({
            "nombre": c["nombre"],
            "cuota_inicial": round(c["deuda"] * 0.20, 2),
            "cuota_restante": round(c["deuda"] * 0.80, 2),
            "fecha_15_dias": fecha_15,
        })
    return res
""",
    "exam_global_p2": """
import os
import requests

BASE_URL = os.environ.get("PRGN_MOCK_ODOO_BASE", "http://127.0.0.1:8765/mock-odoo")

def resumen_credito_odoo(api_key, credito_minimo):
    url = f"{BASE_URL}/json/2/res.partner/search_read"
    resp = requests.post(
        url,
        headers={"Authorization": f"bearer {api_key}", "Content-Type": "application/json"},
        json={"domain": [], "fields": ["name", "city", "credit"], "limit": 50},
        timeout=10,
    )
    empresas = []
    acumulado = 0.0
    for c in resp.json():
        if c["credit"] > credito_minimo:
            ciudad = c["city"] if c["city"] is not False else "Sin ciudad"
            empresas.append({"nombre": c["name"], "ciudad": ciudad, "credit": c["credit"]})
            acumulado += c["credit"]
    return {
        "total_empresas": len(empresas),
        "credito_acumulado": round(acumulado, 2),
        "empresas": empresas,
    }
""",
}


class GraderAndServerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.httpd, cls.port = server.create_server(0)
        # Reconstruimos handler con el puerto real efímero
        actual_port = cls.httpd.server_address[1]
        cls.httpd.RequestHandlerClass = server.make_handler(actual_port)
        cls.port = actual_port
        cls.base_url = f"http://127.0.0.1:{cls.port}"
        cls.mock_odoo_base = f"{cls.base_url}/mock-odoo"
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def setUp(self) -> None:
        server.ODOO_STORE.reset()

    def test_all_reference_solutions_pass(self) -> None:
        self.assertEqual(set(REFERENCE_SOLUTIONS.keys()), set(grader.EXERCISE_SPECS.keys()))
        for ex_id, code in REFERENCE_SOLUTIONS.items():
            with self.subTest(exercise=ex_id):
                res = grader.grade_exercise(ex_id, code, self.mock_odoo_base)
                self.assertTrue(res["passed"], msg=f"Falló {ex_id}: {res}")

    def test_ast_restrictions_enforced(self) -> None:
        bad_bubble = "def ordenar_burbuja(lista, orden='creciente'):\n    return sorted(lista)\n"
        res_bubble = grader.grade_exercise("t2_burbuja", bad_bubble, self.mock_odoo_base)
        self.assertFalse(res_bubble["passed"])
        self.assertIn("sorted", res_bubble["stderr"])

        bad_exam_p2 = "gastos = [100, 20]\nprint(min(gastos))\n"
        res_p2 = grader.grade_exercise("exam1_p2", bad_exam_p2, self.mock_odoo_base)
        self.assertFalse(res_p2["passed"])
        self.assertIn("while", res_p2["stderr"])

        bad_exam_p4 = "import numpy\ndef sumar_listas(a, b):\n    return 0\n"
        res_p4 = grader.grade_exercise("exam1_p4", bad_exam_p4, self.mock_odoo_base)
        self.assertFalse(res_p4["passed"])
        self.assertIn("numpy", res_p4["stderr"])

    def test_infinite_loop_timeout(self) -> None:
        orig_timeout = grader.TIMEOUT_SECONDS
        grader.TIMEOUT_SECONDS = 1
        try:
            res = grader.run_free_code("while True:\n    pass\n", self.mock_odoo_base)
            self.assertFalse(res["ok"])
            self.assertIn("bucle infinito", res["stderr"])
        finally:
            grader.TIMEOUT_SECONDS = orig_timeout

    def test_http_endpoints_and_mock_odoo(self) -> None:
        health = requests.get(f"{self.base_url}/api/health", timeout=5)
        self.assertEqual(health.status_code, 200)
        health_json = health.json()
        self.assertEqual(health_json["status"], "ok")
        self.assertTrue(health_json["distReady"])

        spa_index = requests.get(f"{self.base_url}/", timeout=5)
        self.assertEqual(spa_index.status_code, 200)
        self.assertIn("text/html", spa_index.headers.get("Content-Type", ""))
        self.assertIn('<div id="root"></div>', spa_index.text)

        reward_img = requests.get(f"{self.base_url}/rewards/guardian_1_flujo.jpg", timeout=5)
        self.assertEqual(reward_img.status_code, 200)
        self.assertIn("image/jpeg", reward_img.headers.get("Content-Type", ""))

        odoo_state = requests.get(f"{self.base_url}/api/mock-odoo/state", timeout=5)
        self.assertEqual(odoo_state.status_code, 200)
        self.assertGreaterEqual(len(odoo_state.json()["partners"]), 5)

        unauth = requests.post(
            f"{self.mock_odoo_base}/json/2/res.partner/search_read",
            json={"domain": [], "fields": ["name"], "limit": 2},
            timeout=5,
        )
        self.assertEqual(unauth.status_code, 401)

        ok_resp = requests.post(
            f"{self.mock_odoo_base}/json/2/res.partner/search_read",
            headers={"Authorization": "bearer TEST_KEY", "Content-Type": "application/json"},
            json={"domain": [], "fields": ["name", "city", "credit"], "limit": 5},
            timeout=5,
        )
        self.assertEqual(ok_resp.status_code, 200)
        partners = ok_resp.json()
        self.assertEqual(len(partners), 5)
        self.assertEqual(partners[1]["city"], False)

        grade_resp = requests.post(
            f"{self.base_url}/api/grade",
            json={"exerciseId": "exam1_p4", "code": REFERENCE_SOLUTIONS["exam1_p4"]},
            timeout=10,
        )
        self.assertEqual(grade_resp.status_code, 200)
        self.assertTrue(grade_resp.json()["passed"])

    def test_render_port_and_host_env(self) -> None:
        free_port = server.find_free_port(8780)
        with patch.dict(os.environ, {"PORT": str(free_port)}, clear=False):
            httpd, chosen = server.create_server()
            try:
                self.assertEqual(chosen, free_port)
                self.assertEqual(httpd.server_address[0], "0.0.0.0")
                self.assertEqual(httpd.server_address[1], free_port)
            finally:
                httpd.server_close()


if __name__ == "__main__":
    unittest.main()
