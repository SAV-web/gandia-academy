import type { CodeExercise } from '../types';

export const CODE_EXERCISES: Record<string, CodeExercise> = {
  // ================= MUNDO 1 =================
  t1_email_check: {
    id: 't1_email_check',
    world: 'mundo1',
    title: 'Validador de Email Empresarial',
    sourceRef: 'Boletín T1 — Ejercicio 1',
    epsSignature: 'texto:str -> es_correo() -> valido:bool',
    description:
      'En la empresa hay trabajadores que introducen su usuario en lugar del email. Implementa `es_correo(texto)` que devuelva `True` si contiene `@`, tiene texto antes de la `@` y al menos un punto `.` en el dominio después de la `@`.',
    starterCode: `# Diseño E.P.S: texto:str -> es_correo() -> valido:bool
def es_correo(texto):
    # Comprueba si hay '@' y si el dominio posterior incluye '.'
    pass
`,
    solutionCode: `def es_correo(texto):
    if "@" not in texto:
        return False
    partes = texto.split("@")
    return len(partes[0]) > 0 and "." in partes[1] and len(partes[1]) > 2
`,
    hints: [
      'Primero comprueba con `if "@" not in texto: return False`.',
      'Usa `partes = texto.split("@")` para separar usuario (`partes[0]`) y dominio (`partes[1]`).',
      'Verifica que `len(partes[0]) > 0` y `"." in partes[1]`.',
    ],
    xp: 45,
  },
  t1_coste_ia: {
    id: 't1_coste_ia',
    world: 'mundo1',
    title: 'Contador de Coste IA por Carácter',
    sourceRef: 'Boletín T1 — Ejercicio 3',
    epsSignature: 'texto:str -> calcular_coste_ia() -> (n_caracteres:int, coste_centimos:float)',
    description:
      'Tu empresa paga 0,25 céntimos por cada carácter enviado a un modelo de IA. Implementa `calcular_coste_ia(texto)` que devuelva una tupla `(num_caracteres, coste_total_centimos)`.',
    starterCode: `# Diseño E.P.S: texto:str -> calcular_coste_ia() -> (n:int, coste:float)
def calcular_coste_ia(texto):
    # Cuenta los caracteres y multiplica por 0.25
    pass
`,
    solutionCode: `def calcular_coste_ia(texto):
    total = 0
    for _ in texto:
        total += 1
    return (total, round(total * 0.25, 2))
`,
    hints: [
      'Puedes contar recorriendo `for c in texto:` sumando 1 a un acumulador, o usar `len(texto)`.',
      'Devuelve dos valores en tupla: `return (total, round(total * 0.25, 2))`.',
    ],
    xp: 45,
  },

  // ================= MUNDO 2 =================
  t2_p2_clasificador: {
    id: 't2_p2_clasificador',
    world: 'mundo2',
    title: 'Clasificador de Pedidos con Límites en Lista',
    sourceRef: 'Práctica 2 — Parte 5, Ejercicio 1',
    epsSignature: 'importe:float -> clasificar_pedido() -> categoria:str',
    description:
      'Clasifica un pedido según su importe usando una lista `limites = [50, 200]`: menos de 50 € → `"Pedido pequeño"`, entre 50 € y 200 € (ambos inclusive) → `"Pedido estándar"`, más de 200 € → `"Pedido grande"`.',
    starterCode: `# Diseño E.P.S: importe:float -> clasificar_pedido() -> categoria:str
def clasificar_pedido(importe):
    limites = [50, 200]
    # Usa limites[0] y limites[1] en tus condiciones if / elif / else
    pass
`,
    solutionCode: `def clasificar_pedido(importe):
    limites = [50, 200]
    if importe < limites[0]:
        return "Pedido pequeño"
    elif importe <= limites[1]:
        return "Pedido estándar"
    else:
        return "Pedido grande"
`,
    hints: [
      'El límite inferior es `limites[0]` (50) y el superior es `limites[1]` (200).',
      'Ojo con los bordes: 50 y 200 deben devolver `"Pedido estándar"`, así que usa `< limites[0]` y `<= limites[1]`.',
    ],
    xp: 50,
  },
  t2_p2_stock: {
    id: 't2_p2_stock',
    world: 'mundo2',
    title: 'Control de Stock de Pedido Online (Diccionario)',
    sourceRef: 'Práctica 2 — Parte 5, Ejercicio 2',
    epsSignature: 'producto:dict -> procesar_pedido() -> mensaje:str',
    description:
      'Recibes un diccionario `producto` con `"nombre"`, `"disponible"`, `"n_stock"` y `"cantidad"`. Devuelve exactamente:\n- Si `disponible` es `False`: `"El producto {nombre} no está disponible."`\n- Si está disponible pero `cantidad > n_stock`: `"No queda suficiente nivel de existencias del producto {nombre}, por lo que no se permite la compra."`\n- En caso contrario: `"La compra se ha realizado correctamente."`',
    starterCode: `def procesar_pedido(producto):
    # Accede a producto["disponible"], producto["nombre"], producto["cantidad"], producto["n_stock"]
    pass
`,
    solutionCode: `def procesar_pedido(producto):
    if not producto["disponible"]:
        return f"El producto {producto['nombre']} no está disponible."
    elif producto["cantidad"] > producto["n_stock"]:
        return f"No queda suficiente nivel de existencias del producto {producto['nombre']}, por lo que no se permite la compra."
    else:
        return "La compra se ha realizado correctamente."
`,
    hints: [
      'Comprueba primero `if not producto["disponible"]:` (equivale a `== False`).',
      'Usa f-strings como `f"El producto {producto[\'nombre\']} no está disponible."`.',
    ],
    xp: 55,
  },
  t2_b2_ej3_diccionario: {
    id: 't2_b2_ej3_diccionario',
    world: 'mundo2',
    title: 'Clientes VIP en Diccionario con .items()',
    sourceRef: 'Boletín T2 — Ejercicio 3',
    epsSignature: 'clientes:dict -> clientes_vip_dict() -> filtrados:dict',
    description:
      'Recorre un diccionario `{nombre: gasto}` usando un bucle `for` con `.items()` y devuelve un nuevo diccionario únicamente con los clientes cuyo gasto supere estrictamente los `1000` €.',
    starterCode: `def clientes_vip_dict(clientes):
    # Recorre clientes.items() y construye el diccionario filtrado
    pass
`,
    solutionCode: `def clientes_vip_dict(clientes):
    resultado = {}
    for nombre, gasto in clientes.items():
        if gasto > 1000:
            resultado[nombre] = gasto
    return resultado
`,
    hints: [
      'Inicializa `resultado = {}` antes del bucle.',
      'Itera con `for nombre, gasto in clientes.items():` y añade `resultado[nombre] = gasto` si `gasto > 1000`.',
    ],
    examRuleBadge: 'Exige bucle for',
    xp: 50,
  },
  t2_b2_ej5_while: {
    id: 't2_b2_ej5_while',
    world: 'mundo2',
    title: 'Primera Venta > 1000€ con Bucle while',
    sourceRef: 'Boletín T2 — Ejercicios 5 y 7',
    epsSignature: 'ventas:list[float] -> primera_venta_alta() -> float | None',
    description:
      'Implementa `primera_venta_alta(ventas)` recorriendo la lista con un bucle `while` (por índice) y devolviendo la **primera** venta estrictamente mayor a `1000`. Si no hay ninguna, devuelve `None`.',
    starterCode: `def primera_venta_alta(ventas):
    # Debes usar un bucle while recorriendo con un índice i
    pass
`,
    solutionCode: `def primera_venta_alta(ventas):
    i = 0
    while i < len(ventas):
        if ventas[i] > 1000:
            return ventas[i]
        i += 1
    return None
`,
    hints: [
      'Crea un índice `i = 0` y repite `while i < len(ventas):`.',
      'Si `ventas[i] > 1000`, haz `return ventas[i]` inmediatamente. ¡No olvides `i += 1` al final del bucle!',
    ],
    examRuleBadge: 'Exige bucle while',
    xp: 60,
  },
  t2_b2_ej6_tuplas: {
    id: 't2_b2_ej6_tuplas',
    world: 'mundo2',
    title: 'Desempaquetado de Lista de Tuplas',
    sourceRef: 'Boletín T2 — Ejercicio 6',
    epsSignature: 'ventas:list[tuple] -> clientes_superan_umbral() -> list[str]',
    description:
      'Dada una lista de tuplas `(cliente, importe)` (ej. `[("Alex", 1250), ("Ana", 750)]`), devuelve una lista con los **nombres** de quienes superan los `1000` €.',
    starterCode: `def clientes_superan_umbral(ventas):
    # Desempaqueta cada tupla (cliente, importe) con un bucle for
    pass
`,
    solutionCode: `def clientes_superan_umbral(ventas):
    vip = []
    for cliente, importe in ventas:
        if importe > 1000:
            vip.append(cliente)
    return vip
`,
    hints: [
      'Python permite desempaquetar directamente en el `for`: `for cliente, importe in ventas:`.',
      'Si `importe > 1000`, usa `vip.append(cliente)`.',
    ],
    examRuleBadge: 'Exige bucle for',
    xp: 55,
  },
  t2_b2_ej9_max_indice: {
    id: 't2_b2_ej9_max_indice',
    world: 'mundo2',
    title: 'Búsqueda Manual de Máximo e Índice',
    sourceRef: 'Boletín T2 — Ejercicio 9 (y PA1)',
    epsSignature: 'ventas:list[float] -> mayor_venta_con_indice() -> (mayor, posicion)',
    description:
      'Recorre una lista no vacía de ventas manualmente (sin usar `max()` ni `.index()`) y devuelve una tupla `(mayor_importe, posicion)` con el valor máximo y su índice en la lista.',
    starterCode: `def mayor_venta_con_indice(ventas):
    # Prohibido usar max() o .index() — ¡hazlo como en PA1!
    pass
`,
    solutionCode: `def mayor_venta_con_indice(ventas):
    mayor = ventas[0]
    pos = 0
    for i in range(1, len(ventas)):
        if ventas[i] > mayor:
            mayor = ventas[i]
            pos = i
    return (mayor, pos)
`,
    hints: [
      'Inicializa `mayor = ventas[0]` y `pos = 0` antes del bucle.',
      'Recorre con `for i in range(1, len(ventas)):` y actualiza ambos cuando `ventas[i] > mayor`.',
    ],
    examRuleBadge: 'Prohibido max() y .index()',
    xp: 65,
  },
  t2_p4_estadisticas: {
    id: 't2_p4_estadisticas',
    world: 'mundo2',
    title: 'Analizador de Ventas TPV con statistics',
    sourceRef: 'Práctica 4 — Parte 3, Ejercicio 1',
    epsSignature: 'lista_ventas:list[float] -> analizar_ventas() -> metricas:dict',
    description:
      'Importa `statistics` e implementa `analizar_ventas(lista_ventas)`. Debe devolver un diccionario con `"suma_ventas"`, `"promedio_ventas"`, `"venta_maxima"`, `"venta_minima"` y `"ventas_realizadas"`. Si la lista está vacía, devuelve todas esas claves a `0` sin lanzar error.',
    starterCode: `import statistics

def analizar_ventas(lista_ventas):
    # 1. Gestiona el caso de lista vacía: if not lista_ventas: ...
    # 2. Usa sum(), statistics.mean(), max(), min() y len()
    pass
`,
    solutionCode: `import statistics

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
`,
    hints: [
      'Pon `if not lista_ventas:` al principio para evitar `StatisticsError` en `statistics.mean([])`.',
      'Redondea suma y promedio a 2 decimales con `round(..., 2)`.',
    ],
    xp: 65,
  },
  t2_p4_facturacion: {
    id: 't2_p4_facturacion',
    world: 'mundo2',
    title: 'Modularización: Importar facturacion.py',
    sourceRef: 'Práctica 4 — Parte 3, Ejercicio 2',
    epsSignature: 'lista_productos:list[dict] -> procesar_productos() -> total:float',
    description:
      'El módulo real `facturacion.py` de la Práctica 4 ya está disponible en tu sandbox. Importa `calcular_precio_final` desde `facturacion` y úsala en `procesar_productos(lista_productos)` para acumular el importe final (con descuento e IVA 21%) de todos los productos.',
    starterCode: `from facturacion import calcular_precio_final

def procesar_productos(lista_productos):
    # Cada producto tiene claves "nombre", "precio" y "descuento"
    # Llama a calcular_precio_final(producto["precio"], producto["descuento"])
    pass
`,
    solutionCode: `from facturacion import calcular_precio_final

def procesar_productos(lista_productos):
    total_facturacion = 0.0
    for producto in lista_productos:
        precio = calcular_precio_final(producto["precio"], producto["descuento"])
        total_facturacion += precio
    return round(total_facturacion, 2)
`,
    hints: [
      'Cada elemento `producto` es un diccionario con `"precio"` y `"descuento"`.',
      'Llama a `calcular_precio_final(producto["precio"], producto["descuento"])` y ve sumando al acumulador.',
    ],
    xp: 70,
  },
  t2_burbuja: {
    id: 't2_burbuja',
    world: 'mundo2',
    title: 'Algoritmo de Burbuja (Bubble Sort) Sin sort()',
    sourceRef: 'Actividad Algoritmo Burbuja',
    epsSignature: 'lista:list, orden:str -> ordenar_burbuja() -> ordenada:list',
    description:
      'Implementa `ordenar_burbuja(lista, orden="creciente")` admitiendo `"creciente"` y `"decreciente"`. **Restricciones oficiales:** prohibido `.sort()` y `sorted()`, y **no debes modificar la lista original** (trabaja sobre una copia).',
    starterCode: `def ordenar_burbuja(lista, orden="creciente"):
    # 1. Haz una copia: copia = list(lista)
    # 2. Doble bucle for comparando copia[j] y copia[j + 1]
    pass
`,
    solutionCode: `def ordenar_burbuja(lista, orden="creciente"):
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
`,
    hints: [
      'Empieza con `copia = list(lista)` para no mutar `lista`.',
      'Necesitas dos bucles: `for i in range(n - 1):` y `for j in range(n - 1 - i):`.',
      'En Python puedes intercambiar dos elementos en una línea: `copia[j], copia[j + 1] = copia[j + 1], copia[j]`.',
    ],
    examRuleBadge: 'Prohibido .sort() y sorted()',
    xp: 90,
  },

  // ================= MUNDO 3 =================
  t3_txt_buscar: {
    id: 't3_txt_buscar',
    world: 'mundo3',
    title: 'Búsqueda Eficiente en Archivo de Texto (.txt)',
    sourceRef: 'Tema 3.1 — Ejercicio 2',
    epsSignature: 'ruta:str, texto_clave:str -> buscar_fecha_en_notas() -> (linea:int, texto:str) | None',
    description:
      'Abre el archivo `ruta` (`"notas_de_empresa.txt"`) con `with open(..., "r", encoding="utf-8")`, recórrelo línea a línea y devuelve una tupla `(numero_linea, texto_limpio)` (empezando en línea 1) donde aparezca `texto_clave` (ej. `"05 Nov"`), o `None` si no aparece.',
    starterCode: `def buscar_fecha_en_notas(ruta, texto_clave):
    # Usa with open(ruta, "r", encoding="utf-8") y enumerate(..., start=1)
    pass
`,
    solutionCode: `def buscar_fecha_en_notas(ruta, texto_clave):
    with open(ruta, "r", encoding="utf-8") as archivo:
        for num, linea in enumerate(archivo, start=1):
            if texto_clave in linea:
                return (num, linea.strip())
    return None
`,
    hints: [
      'Usa `enumerate(archivo, start=1)` para tener el número de línea empezando en 1.',
      'Aplica `.strip()` a la línea para eliminar el salto de línea `\\n` final.',
    ],
    xp: 55,
  },
  t3_csv_ventas: {
    id: 't3_csv_ventas',
    world: 'mundo3',
    title: 'Suma de Ventas en Archivo CSV (Omitiendo Cabecera)',
    sourceRef: 'Tema 3.1 — Ejercicio 3',
    epsSignature: 'ruta:str -> sumar_ventas_csv() -> total:float',
    description:
      'El archivo `ventas.csv` tiene cabecera (`mes,importe`) y 5 filas mensuales. Usa el módulo nativo `csv` (`csv.reader`) para leerlo, omitir la primera fila de cabecera, convertir cada importe a `float` y devolver la suma total.',
    starterCode: `import csv

def sumar_ventas_csv(ruta):
    # Abre el CSV, convierte csv.reader(f) en lista y suma datos[1:]
    pass
`,
    solutionCode: `import csv

def sumar_ventas_csv(ruta):
    total = 0.0
    with open(ruta, "r", encoding="utf-8") as f:
        datos = list(csv.reader(f))
    for fila in datos[1:]:
        total += float(fila[1])
    return round(total, 2)
`,
    hints: [
      'Recuerda que `csv.reader` devuelve todo como cadenas `str`; debes convertir `fila[1]` con `float(fila[1])`.',
      'Usa slicing `datos[1:]` para saltarte la fila de cabecera `datos[0]`.',
    ],
    xp: 60,
  },
  t3_p5_produccion: {
    id: 't3_p5_produccion',
    world: 'mundo3',
    title: 'Análisis Modular de Producción Real (produccion.csv)',
    sourceRef: 'Práctica 5 — calculos.py',
    epsSignature: 'valores:list -> calcular_media() & distribuir_respecto_media()',
    description:
      'Implementa las dos funciones analíticas reales de la Práctica 5 que el evaluador ejecutará sobre los **150 operarios reales** de `produccion.csv`:\n1. `calcular_media(valores)` → media aritmética redondeada a 2 decimales.\n2. `distribuir_respecto_media(valores, media)` → retorna dos listas `(sup_media, inf_igual_media)` (`>` vs `<=`).',
    starterCode: `def calcular_media(valores):
    # Devuelve la media redondeada a 2 decimales
    pass

def distribuir_respecto_media(valores, media):
    # Devuelve dos listas: mayores que media, y menores o iguales a media
    pass
`,
    solutionCode: `def calcular_media(valores):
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
`,
    hints: [
      'En `distribuir_respecto_media`, usa `if v > media:` para `sup_media` y `else:` para `inf_igual_media`.',
      'En Python puedes devolver dos listas directamente con `return sup_media, inf_igual_media`.',
    ],
    xp: 75,
  },
  t3_p6_clientes_json: {
    id: 't3_p6_clientes_json',
    world: 'mundo3',
    title: 'Filtrado y Ordenación de Morosos (clientes.json)',
    sourceRef: 'Práctica 6b — calculos.py',
    epsSignature: 'clientes:list[dict], provincia:str, deuda_minima:float -> filtrar_clientes_afectados() -> list[dict]',
    description:
      'Implementa `filtrar_clientes_afectados(clientes, provincia, deuda_minima)` para el plan de contingencia sobre `clientes.json`. Debe devolver solo los clientes cuya `"provincia"` coincida y cuya `"deuda"` supere estrictamente `deuda_minima`, ordenados de **mayor a menor deuda**.',
    starterCode: `def filtrar_clientes_afectados(clientes, provincia, deuda_minima):
    # Filtra por provincia y deuda > deuda_minima, luego ordena de mayor a menor deuda
    pass
`,
    solutionCode: `def filtrar_clientes_afectados(clientes, provincia, deuda_minima):
    afectados = []
    for c in clientes:
        if c["provincia"] == provincia and c["deuda"] > deuda_minima:
            afectados.append(c)
    return sorted(afectados, key=lambda c: c["deuda"], reverse=True)
`,
    hints: [
      'Recorre `clientes` y comprueba `c["provincia"] == provincia and c["deuda"] > deuda_minima`.',
      'Para ordenar diccionarios de mayor a menor deuda: `sorted(afectados, key=lambda c: c["deuda"], reverse=True)`.',
    ],
    xp: 75,
  },
  t3_xml_leer: {
    id: 't3_xml_leer',
    world: 'mundo3',
    title: 'Extracción de Clientes Activos en XML',
    sourceRef: 'Tema 3.1 — ElementTree',
    epsSignature: 'ruta:str -> clientes_activos_xml() -> list[str]',
    description:
      'Lee `clientes.xml` usando `xml.etree.ElementTree as ET`. Cada etiqueta `<cliente>` contiene `<nombre>` y `<activo>` (`"true"` o `"false"` como texto). Devuelve una lista con los nombres de los clientes activos.',
    starterCode: `import xml.etree.ElementTree as ET

def clientes_activos_xml(ruta):
    # Parsea el XML, obtén la raíz y recorre root.findall("cliente")
    pass
`,
    solutionCode: `import xml.etree.ElementTree as ET

def clientes_activos_xml(ruta):
    arbol = ET.parse(ruta)
    raiz = arbol.getroot()
    activos = []
    for cliente in raiz.findall("cliente"):
        if cliente.find("activo").text == "true":
            activos.append(cliente.find("nombre").text)
    return activos
`,
    hints: [
      'Recuerda que en XML todo lo que hay entre etiquetas es texto (`str`): compara `.find("activo").text == "true"`.',
    ],
    xp: 60,
  },

  // ================= MUNDO 4 =================
  t3_fecha_plazo: {
    id: 't3_fecha_plazo',
    world: 'mundo4',
    title: 'Control de Plazos de Entrega (+15 días)',
    sourceRef: 'Tema 3.5 — Ejercicio Oficial',
    epsSignature: 'fecha_pedido:str, fecha_limite:str -> llega_a_tiempo() -> bool',
    description:
      'Una empresa guarda fechas en formato `"AAAA-MM-DD"`. Cada envío tarda exactamente **15 días**. Implementa `llega_a_tiempo(fecha_pedido, fecha_limite)` usando `datetime.strptime` y `timedelta(days=15)`, devolviendo `True` si llega **antes** (`<`) de la fecha límite, o `False` en caso contrario.',
    starterCode: `from datetime import datetime, timedelta

def llega_a_tiempo(fecha_pedido, fecha_limite):
    # Convierte ambas cadenas con datetime.strptime(..., "%Y-%m-%d")
    # Suma timedelta(days=15) a la fecha del pedido y compara < fecha_limite
    pass
`,
    solutionCode: `from datetime import datetime, timedelta

def llega_a_tiempo(fecha_pedido, fecha_limite):
    dt_pedido = datetime.strptime(fecha_pedido, "%Y-%m-%d")
    dt_limite = datetime.strptime(fecha_limite, "%Y-%m-%d")
    fecha_llegada = dt_pedido + timedelta(days=15)
    return fecha_llegada < dt_limite
`,
    hints: [
      '`strptime` = String Parse Time (de texto a objeto `datetime`). El formato para `"2026-10-21"` es `"%Y-%m-%d"`.',
      'Usa comparación estricta `<` porque el enunciado pide "antes de la fecha límite".',
    ],
    xp: 65,
  },
  t3_odoo_consulta: {
    id: 't3_odoo_consulta',
    world: 'mundo4',
    title: 'API REST Odoo 19: Consulta y Filtro de Crédito',
    sourceRef: 'Práctica 7 — odoo_cliente.py & calculos_financieros.py',
    epsSignature: 'api_key:str -> obtener_clientes() -> list[dict] | filtrar_clientes_por_credito()',
    description:
      'Conéctate al servidor Odoo simulado local usando `requests.post` (`{BASE_URL}/json/2/res.partner/search_read`) con Bearer Token en cabeceras. Luego implementa `filtrar_clientes_por_credito(clientes, credito_minimo)` devolviendo `[{"nombre": ..., "ciudad": ..., "credit": ...}]` para los que superen `credito_minimo`, **sustituyendo `city == False` por `"Sin ciudad"`**.',
    starterCode: `import os
import requests

BASE_URL = os.environ.get("PRGN_MOCK_ODOO_BASE", "http://127.0.0.1:8765/mock-odoo")

def obtener_clientes(api_key, limite=50):
    url = f"{BASE_URL}/json/2/res.partner/search_read"
    # Configura cabeceras ("Authorization": f"bearer {api_key}", "Content-Type": "application/json")
    # y cuerpo {"domain": [], "fields": ["name", "email", "city", "credit"], "limit": limite}
    pass

def filtrar_clientes_por_credito(clientes, credito_minimo):
    # Ojo con la trampa de Odoo: si c["city"] es False, guarda "Sin ciudad"
    pass
`,
    solutionCode: `import os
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
    respuesta = requests.post(url, headers=cabeceras, json=cuerpo, timeout=10)
    if respuesta.ok:
        return respuesta.json()
    return []

def filtrar_clientes_por_credito(clientes, credito_minimo):
    resultado = []
    for c in clientes:
        if c["credit"] > credito_minimo:
            ciudad = c["city"] if c["city"] is not False else "Sin ciudad"
            resultado.append({
                "nombre": c["name"],
                "ciudad": ciudad,
                "credit": c["credit"],
            })
    return resultado
`,
    hints: [
      'Recuerda pasar `headers=cabeceras` y `json=cuerpo` a `requests.post(...)`.',
      'En `filtrar_clientes_por_credito`, comprueba `if c["city"] is False:` (o `not c["city"]`) para poner `"Sin ciudad"`.',
    ],
    xp: 90,
  },
  t3_odoo_crear: {
    id: 't3_odoo_crear',
    world: 'mundo4',
    title: 'API REST Odoo 19: Alta de Cliente (create)',
    sourceRef: 'Práctica 7 — Ejercicio 1',
    epsSignature: 'api_key, nombre, ciudad, email, credito -> crear_cliente() -> id:int | None',
    description:
      'Implementa `crear_cliente(api_key, nombre, ciudad, email, credito=0.0)` enviando un POST a `{BASE_URL}/json/2/res.partner/create` con el diccionario `"vals"` (incluyendo `"is_company": True`). Si `respuesta.ok` es verdadero, devuelve el ID (`respuesta.json()`); si hay error (ej. `401`), devuelve `None`.',
    starterCode: `import os
import requests

BASE_URL = os.environ.get("PRGN_MOCK_ODOO_BASE", "http://127.0.0.1:8765/mock-odoo")

def crear_cliente(api_key, nombre, ciudad, email, credito=0.0):
    url = f"{BASE_URL}/json/2/res.partner/create"
    # Envía {"vals": {"name": nombre, "city": ciudad, "email": email, "credit": credito, "is_company": True}}
    pass
`,
    solutionCode: `import os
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
    respuesta = requests.post(url, headers=cabeceras, json=cuerpo, timeout=10)
    if respuesta.ok:
        return respuesta.json()
    return None
`,
    hints: [
      'No olvides envolver los campos dentro de la clave `"vals"` en el diccionario `cuerpo`.',
      'Comprueba `if respuesta.ok: return respuesta.json()` y en `else: return None`.',
    ],
    xp: 80,
  },

  // ================= MUNDO 5 (SIMULACROS DE EXAMEN) =================
  exam1_p2: {
    id: 'exam1_p2',
    world: 'mundo5',
    title: 'EXAMEN 1 — Pregunta 2 (2.5 pt): Mínimo con while',
    sourceRef: 'EXAMEN 1 Oficial — plantilla_examen1_python.py',
    epsSignature: 'gastos:list -> Bucle while -> print(minimo)',
    description:
      'Dada la lista `gastos = [100, 45, 20, 130, 400, 30, 65]`, escribe un programa que recorra todos sus elementos **mediante un bucle `while`** (prohibido usar `min()`, `sort()` o `sorted()`) para obtener el gasto mínimo y mostrarlo por pantalla al finalizar.',
    starterCode: `gastos = [100, 45, 20, 130, 400, 30, 65]

# Escribe tu solución usando obligatoriamente un bucle while:
`,
    solutionCode: `gastos = [100, 45, 20, 130, 400, 30, 65]

i = 0
minimo = gastos[0]
while i < len(gastos):
    if gastos[i] < minimo:
        minimo = gastos[i]
    i += 1
print(minimo)
`,
    hints: [
      'Inicializa `minimo = gastos[0]` e `i = 0` antes del `while i < len(gastos):`.',
    ],
    examRuleBadge: 'Exige while · Prohibido min()',
    xp: 100,
  },
  exam1_p3: {
    id: 'exam1_p3',
    world: 'mundo5',
    title: 'EXAMEN 1 — Pregunta 3 (2.5 pt): Filtrado por tipo int',
    sourceRef: 'EXAMEN 1 Oficial — plantilla_examen1_python.py',
    epsSignature: 'clientes:list -> Bucle for -> print(enteros)',
    description:
      'Dada la lista `clientes = ["Juan", 23, 40, "Pepe"]`, escribe un programa que recorra sus elementos con un bucle `for` y muestre por pantalla, en cada iteración, únicamente los elementos de tipo entero (`int`).',
    starterCode: `clientes = ["Juan", 23, 40, "Pepe"]

# Escribe tu solución usando un bucle for:
`,
    solutionCode: `clientes = ["Juan", 23, 40, "Pepe"]

for elemento in clientes:
    if type(elemento) == int:
        print(elemento)
`,
    hints: [
      'Usa `if type(elemento) == int:` (o `isinstance(elemento, int)` si no hay booleanos).',
    ],
    examRuleBadge: 'Exige bucle for',
    xp: 100,
  },
  exam1_p4: {
    id: 'exam1_p4',
    world: 'mundo5',
    title: 'EXAMEN 1 — Pregunta 4 (3.5 pt): Sumar dos listas elemento a elemento',
    sourceRef: 'EXAMEN 1 Oficial — plantilla_examen1_python.py',
    epsSignature: 'lista1:list, lista2:list -> sumar_listas() -> total:int',
    description:
      'Diseña e implementa `sumar_listas(lista1, lista2)` que reciba dos listas de pagos del mismo tamaño y devuelva el total de sumar ambas listas elemento a elemento y acumular el resultado (para `[30,18,54,45,90]` y `[100,2,50,30,10]` debe dar `429`). **Sin librerías externas.**',
    starterCode: `def sumar_listas(lista1, lista2):
    # Suma elemento a elemento por índice y acumula el total
    pass

pagos1 = [30, 18, 54, 45, 90]
pagos2 = [100, 2, 50, 30, 10]
print(sumar_listas(pagos1, pagos2))
`,
    solutionCode: `def sumar_listas(lista1, lista2):
    total = 0
    for i in range(len(lista1)):
        total += lista1[i] + lista2[i]
    return total

pagos1 = [30, 18, 54, 45, 90]
pagos2 = [100, 2, 50, 30, 10]
print(sumar_listas(pagos1, pagos2))
`,
    hints: [
      'Recorre por índice con `for i in range(len(lista1)):` y suma `lista1[i] + lista2[i]` a `total`.',
    ],
    examRuleBadge: 'Sin librerías externas',
    xp: 120,
  },
  exam_global_p1: {
    id: 'exam_global_p1',
    world: 'mundo5',
    title: 'RECUPERACIÓN — Parte Práctica E2 (JSON + Fechas + Reglas)',
    sourceRef: 'Integración T3.1 + T3.5 + P6',
    epsSignature: 'ruta_json, provincia, umbral, fecha_base -> plan_pagos_provincia() -> list[dict]',
    description:
      'Implementa `plan_pagos_provincia(ruta_json, provincia, umbral, fecha_base)`: lee el JSON (`clientes.json`), filtra clientes de esa `provincia` con `deuda > umbral`, ordénalos de mayor a menor deuda y devuelve una lista de diccionarios con `"nombre"`, `"cuota_inicial"` (20% redondeado a 2 dec.), `"cuota_restante"` (80% redondeado a 2 dec.) y `"fecha_15_dias"` (`fecha_base + 15 días` en `"AAAA-MM-DD"`).',
    starterCode: `import json
from datetime import datetime, timedelta

def plan_pagos_provincia(ruta_json, provincia, umbral, fecha_base):
    pass
`,
    solutionCode: `import json
from datetime import datetime, timedelta

def plan_pagos_provincia(ruta_json, provincia, umbral, fecha_base):
    with open(ruta_json, "r", encoding="utf-8") as f:
        clientes = json.load(f)
    dt_15 = datetime.strptime(fecha_base, "%Y-%m-%d") + timedelta(days=15)
    fecha_15 = dt_15.strftime("%Y-%m-%d")
    afectados = [c for c in clientes if c["provincia"] == provincia and c["deuda"] > umbral]
    afectados.sort(key=lambda c: c["deuda"], reverse=True)
    resultado = []
    for c in afectados:
        resultado.append({
            "nombre": c["nombre"],
            "cuota_inicial": round(c["deuda"] * 0.20, 2),
            "cuota_restante": round(c["deuda"] * 0.80, 2),
            "fecha_15_dias": fecha_15,
        })
    return resultado
`,
    hints: [
      'Combina `json.load`, `datetime.strptime(..., "%Y-%m-%d") + timedelta(days=15)` y `.strftime("%Y-%m-%d")`.',
    ],
    xp: 140,
  },
  exam_global_p2: {
    id: 'exam_global_p2',
    world: 'mundo5',
    title: 'RECUPERACIÓN — Parte Práctica Odoo REST + Resumen',
    sourceRef: 'Integración T3.6 + P7',
    epsSignature: 'api_key, credito_minimo -> resumen_credito_odoo() -> dict',
    description:
      'Implementa `resumen_credito_odoo(api_key, credito_minimo)`: consulta `{BASE_URL}/json/2/res.partner/search_read` (campos `name`, `city`, `credit`), filtra empresas con `credit > credito_minimo` (cambiando `city == False` por `"Sin ciudad"`) y devuelve `{"total_empresas": int, "credito_acumulado": float, "empresas": [...]}`.',
    starterCode: `import os
import requests

BASE_URL = os.environ.get("PRGN_MOCK_ODOO_BASE", "http://127.0.0.1:8765/mock-odoo")

def resumen_credito_odoo(api_key, credito_minimo):
    pass
`,
    solutionCode: `import os
import requests

BASE_URL = os.environ.get("PRGN_MOCK_ODOO_BASE", "http://127.0.0.1:8765/mock-odoo")

def resumen_credito_odoo(api_key, credito_minimo):
    url = f"{BASE_URL}/json/2/res.partner/search_read"
    cabeceras = {
        "Authorization": f"bearer {api_key}",
        "Content-Type": "application/json",
    }
    cuerpo = {"domain": [], "fields": ["name", "city", "credit"], "limit": 50}
    resp = requests.post(url, headers=cabeceras, json=cuerpo, timeout=10)
    empresas = []
    acumulado = 0.0
    if resp.ok:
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
`,
    hints: [
      'Recuerda enviar `Authorization: f"bearer {api_key}"` y gestionar `c["city"] is False`.',
    ],
    xp: 140,
  },
};
