"""Servidor local 100% zero-install para PRGN Academy (UPV).

Sirve la interfaz web compilada (web/dist), ejecuta y evalúa ejercicios Python
de forma aislada mediante grader.py y simula la External JSON-2 API de Odoo 19
para las prácticas P7 y T3.6 sin necesitar red ni credenciales externas.
"""

from __future__ import annotations

import argparse
import copy
import json
import mimetypes
import os
import socket
import threading
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

from grader import grade_exercise, run_free_code

BASE_DIR = Path(__file__).resolve().parent
DIST_DIR = BASE_DIR / "web" / "dist"

INITIAL_ODOO_PARTNERS: list[dict[str, Any]] = [
    {"id": 1, "name": "Agroalimentaria del Segura S.A.", "email": "admin@segura-agro.es", "city": "Murcia", "credit": 1885.0, "is_company": True},
    {"id": 2, "name": "Alejandro", "email": False, "city": False, "credit": 0.0, "is_company": False},
    {"id": 3, "name": "Automoción y Motores Balear S.L.", "email": "ventas@balearmotor.es", "city": "Palma de Mallorca", "credit": 450.0, "is_company": True},
    {"id": 4, "name": "Autonomic Data Systems S.L.", "email": "info@autonomicdata.es", "city": "Sant Feliu de Llobregat", "credit": 1505.0, "is_company": True},
    {"id": 5, "name": "Construcciones y Reformas Hispalis S.L.", "email": "obras@hispalis.es", "city": "Sevilla", "credit": 990.0, "is_company": True},
    {"id": 6, "name": "Consultoría Mediterráneo S.L.", "email": "hola@mediterraneo-cons.es", "city": "Valencia", "credit": 3341.0, "is_company": True},
    {"id": 7, "name": "Consultoría Tecnológica MCP S.L.", "email": "contacto@mcptech.es", "city": "Valencia", "credit": 0.0, "is_company": True},
    {"id": 8, "name": "Distribuciones Alimentarias Gandia S.A.", "email": "pedidos@gandia-dist.es", "city": "Gandia", "credit": 2000.0, "is_company": True},
    {"id": 9, "name": "EcoFood Market S.L.", "email": "compras@ecofood.es", "city": "Sevilla", "credit": 2805.0, "is_company": True},
    {"id": 10, "name": "Editorial e Imprenta Gráficas del Sur S.L.", "email": "info@graficassur.es", "city": "Granada", "credit": 2910.0, "is_company": True},
    {"id": 11, "name": "Logística Levante Express S.L.", "email": False, "city": False, "credit": 2150.0, "is_company": True},
]

ODOO_FIELDS_META = {
    "id": {"string": "ID", "type": "integer"},
    "name": {"string": "Nombre", "type": "char"},
    "email": {"string": "Correo electrónico", "type": "char"},
    "city": {"string": "Ciudad", "type": "char"},
    "credit": {"string": "Total por cobrar", "type": "monetary"},
    "is_company": {"string": "Es empresa", "type": "boolean"},
}

INVALID_KEYS = {"", "CLAVE_INCORRECTA", "INVALID", "BAD_KEY", "ERROR"}


class MockOdooStore:
    """Almacén en memoria protegido con Lock para simular res.partner de Odoo 19."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._partners: list[dict[str, Any]] = copy.deepcopy(INITIAL_ODOO_PARTNERS)
        self._next_id = 12

    def reset(self) -> list[dict[str, Any]]:
        with self._lock:
            self._partners = copy.deepcopy(INITIAL_ODOO_PARTNERS)
            self._next_id = 12
            return copy.deepcopy(self._partners)

    def list_all(self) -> list[dict[str, Any]]:
        with self._lock:
            return copy.deepcopy(self._partners)

    def search_read(self, fields: list[str] | None = None, limit: int | None = None, domain: list[Any] | None = None) -> list[dict[str, Any]]:
        with self._lock:
            rows = copy.deepcopy(self._partners)
            if domain:
                for cond in domain:
                    if isinstance(cond, (list, tuple)) and len(cond) == 3:
                        fld, op, val = cond
                        if op == "=":
                            rows = [r for r in rows if r.get(fld) == val]
                        elif op == ">":
                            rows = [r for r in rows if (r.get(fld) or 0) > val]
                        elif op == ">=":
                            rows = [r for r in rows if (r.get(fld) or 0) >= val]
                        elif op == "<":
                            rows = [r for r in rows if (r.get(fld) or 0) < val]
            if isinstance(limit, int) and limit > 0:
                rows = rows[:limit]
            if fields:
                selected = []
                for r in rows:
                    item = {"id": r["id"]}
                    for f in fields:
                        if f in r:
                            item[f] = r[f]
                    selected.append(item)
                return selected
            return rows

    def create(self, vals: dict[str, Any]) -> int:
        with self._lock:
            new_id = self._next_id
            self._next_id += 1
            record = {
                "id": new_id,
                "name": vals.get("name", "Nueva Empresa S.L."),
                "email": vals.get("email", False) or False,
                "city": vals.get("city", False) or False,
                "credit": float(vals.get("credit", 0.0)),
                "is_company": bool(vals.get("is_company", True)),
            }
            self._partners.append(record)
            return new_id


ODOO_STORE = MockOdooStore()


def make_handler(server_port: int) -> type[BaseHTTPRequestHandler]:
    """Genera el manejador HTTP ligado al puerto del servidor actual."""
    mock_odoo_base = f"http://127.0.0.1:{server_port}/mock-odoo"

    class AcademyHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, format: str, *args: Any) -> None:
            # Mantenemos consola limpia para el alumno; errores reales sí se imprimen
            pass

        def _send_json(self, status: int, data: Any) -> None:
            body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _read_json(self) -> tuple[dict[str, Any] | None, str | None]:
            try:
                length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                return None, "Cabecera Content-Length inválida."
            raw = self.rfile.read(length) if length > 0 else b"{}"
            try:
                data = json.loads(raw.decode("utf-8"))
                if not isinstance(data, dict):
                    return None, "El cuerpo JSON debe ser un objeto."
                return data, None
            except json.JSONDecodeError as exc:
                return None, f"JSON inválido: {exc.msg}"

        def _check_odoo_auth(self) -> tuple[bool, str]:
            auth = self.headers.get("Authorization", "")
            parts = auth.strip().split(" ", 1)
            if len(parts) != 2 or parts[0].lower() != "bearer":
                return False, "Falta cabecera 'Authorization: bearer <API_KEY>'."
            token = parts[1].strip()
            if token in INVALID_KEYS:
                return False, "API Key inválida o sin permisos (401 Unauthorized)."
            return True, token

        def do_GET(self) -> None:
            parsed = urlparse(self.path)
            path = parsed.path

            if path == "/api/health":
                self._send_json(
                    HTTPStatus.OK,
                    {
                        "status": "ok",
                        "python": os.sys.version.split()[0],
                        "mockOdooBase": mock_odoo_base,
                        "distReady": DIST_DIR.exists(),
                    },
                )
                return

            if path == "/api/mock-odoo/state":
                self._send_json(HTTPStatus.OK, {"partners": ODOO_STORE.list_all()})
                return

            # Servir archivos estáticos del frontend compilado
            if not DIST_DIR.exists():
                self._send_json(
                    HTTPStatus.SERVICE_UNAVAILABLE,
                    {"error": "Frontend no compilado aún en web/dist. Ejecuta 'npm run build'."},
                )
                return

            rel = path.lstrip("/") or "index.html"
            candidate = (DIST_DIR / rel).resolve()
            if not str(candidate).startswith(str(DIST_DIR.resolve())):
                self.send_error(HTTPStatus.FORBIDDEN)
                return

            if not candidate.is_file():
                candidate = DIST_DIR / "index.html"

            mime, _ = mimetypes.guess_type(str(candidate))
            content = candidate.read_bytes()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", mime or "application/octet-stream")
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)

        def do_POST(self) -> None:
            parsed = urlparse(self.path)
            path = parsed.path

            if path == "/api/run":
                payload, err = self._read_json()
                if err or payload is None:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "stderr": err})
                    return
                code = str(payload.get("code", ""))
                result = run_free_code(code, mock_odoo_base)
                self._send_json(HTTPStatus.OK, result)
                return

            if path == "/api/grade":
                payload, err = self._read_json()
                if err or payload is None:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"passed": False, "stderr": err})
                    return
                exercise_id = str(payload.get("exerciseId", ""))
                code = str(payload.get("code", ""))
                result = grade_exercise(exercise_id, code, mock_odoo_base)
                self._send_json(HTTPStatus.OK, result)
                return

            if path == "/api/mock-odoo/reset":
                partners = ODOO_STORE.reset()
                self._send_json(HTTPStatus.OK, {"partners": partners})
                return

            # Simulador de Odoo 19 External JSON-2 API
            if path in {
                "/mock-odoo/json/2/res.partner/search_read",
                "/json/2/res.partner/search_read",
            }:
                ok, msg = self._check_odoo_auth()
                if not ok:
                    self._send_json(HTTPStatus.UNAUTHORIZED, {"error": msg})
                    return
                payload, err = self._read_json()
                if err or payload is None:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"error": err})
                    return
                fields = payload.get("fields")
                if fields is not None and any(f not in ODOO_FIELDS_META for f in fields):
                    self._send_json(
                        HTTPStatus.UNPROCESSABLE_ENTITY,
                        {"error": "Campo inexistente en modelo res.partner."},
                    )
                    return
                rows = ODOO_STORE.search_read(
                    fields=fields,
                    limit=payload.get("limit"),
                    domain=payload.get("domain"),
                )
                self._send_json(HTTPStatus.OK, rows)
                return

            if path in {
                "/mock-odoo/json/2/res.partner/create",
                "/json/2/res.partner/create",
            }:
                ok, msg = self._check_odoo_auth()
                if not ok:
                    self._send_json(HTTPStatus.UNAUTHORIZED, {"error": msg})
                    return
                payload, err = self._read_json()
                if err or payload is None:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"error": err})
                    return
                vals = payload.get("vals")
                if not isinstance(vals, dict) or not vals.get("name"):
                    self._send_json(
                        HTTPStatus.UNPROCESSABLE_ENTITY,
                        {"error": "El cuerpo JSON debe incluir 'vals' con al menos el campo 'name'."},
                    )
                    return
                new_id = ODOO_STORE.create(vals)
                self._send_json(HTTPStatus.OK, new_id)
                return

            if path in {
                "/mock-odoo/json/2/res.partner/fields_get",
                "/json/2/res.partner/fields_get",
            }:
                ok, msg = self._check_odoo_auth()
                if not ok:
                    self._send_json(HTTPStatus.UNAUTHORIZED, {"error": msg})
                    return
                self._send_json(HTTPStatus.OK, ODOO_FIELDS_META)
                return

            if path.startswith("/mock-odoo/") or path.startswith("/json/2/"):
                self._send_json(
                    HTTPStatus.NOT_FOUND,
                    {"error": f"Modelo o método no encontrado en Odoo Mock: {path}"},
                )
                return

            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Ruta no encontrada."})

    return AcademyHandler


def find_free_port(preferred: int = 8765) -> int:
    """Devuelve el puerto preferido si está libre o busca uno disponible."""
    for port in [preferred, *range(8766, 8790)]:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return preferred


def create_server(port: int | None = None, host: str | None = None) -> tuple[ThreadingHTTPServer, int]:
    """Crea la instancia del servidor sin bloquear el hilo principal."""
    env_port = os.environ.get("PORT")
    if port is not None:
        chosen = port
    elif env_port and env_port.isdigit():
        chosen = int(env_port)
    else:
        chosen = find_free_port(8765)

    bind_host = host or os.environ.get("HOST") or ("0.0.0.0" if env_port else "127.0.0.1")
    handler = make_handler(chosen)
    server = ThreadingHTTPServer((bind_host, chosen), handler)
    return server, chosen


def main() -> None:
    parser = argparse.ArgumentParser(description="Servidor Gandía Academy (UPV)")
    parser.add_argument("--port", type=int, default=None, help="Puerto HTTP (por defecto $PORT o 8765)")
    parser.add_argument("--host", type=str, default=None, help="Interfaz de escucha (127.0.0.1 local o 0.0.0.0 en nube)")
    parser.add_argument("--no-browser", action="store_true", help="No abrir navegador automáticamente")
    args = parser.parse_args()

    server, port = create_server(args.port, args.host)
    bind_host = server.server_address[0]
    local_url = f"http://127.0.0.1:{port}"
    print("=" * 60)
    print("  Gandía Academy — Programación para los Negocios (UPV)")
    print(f"  Escuchando en:      http://{bind_host}:{port}")
    print(f"  Acceso local:       {local_url}")
    print(f"  Mock Odoo 19 API:   {local_url}/mock-odoo/json/2/res.partner/search_read")
    print("  Pulsa CTRL + C para detener la academia.")
    print("=" * 60)

    if not args.no_browser and not os.environ.get("PORT"):
        threading.Timer(0.8, lambda: webbrowser.open(local_url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nCerrando Gandía Academy. ¡Mucho ánimo con la recuperación!")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
