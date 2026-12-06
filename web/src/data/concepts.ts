export interface ConceptLesson {
  id: string;
  title: string;
  analogy: string;
  explanation: string[];
  exampleLabel: string;
  exampleCode: string;
  goldenRule: string;
}

export const WORLD_CONCEPTS: Record<'mundo1' | 'mundo2' | 'mundo3' | 'mundo4', ConceptLesson[]> = {
  mundo1: [
    {
      id: 'm1_c1_eps',
      title: '¿Qué es E.P.S. (Entrada, Proceso, Salida)?',
      analogy:
        'Piensa en una máquina de café: tú metes monedas y eliges café (Entrada), la máquina muele y calienta agua (Proceso), y te entrega el vaso listo (Salida).',
      explanation: [
        'Antes de escribir una sola línea de Python, en la UPV siempre se divide el problema en tres preguntas: qué datos recibe el programa (Entrada), qué cálculo o comprobación hace con ellos (Proceso) y qué devuelve o muestra al final (Salida).',
        'En los ejercicios y exámenes, una función suele recibir la Entrada por sus parámetros entre paréntesis y entregar la Salida con la palabra return.',
      ],
      exampleLabel: 'Ejemplo aplicado a negocio',
      exampleCode: `def calcular_iva(precio_sin_iva):      # ENTRADA: precio_sin_iva
    total = precio_sin_iva * 1.21     # PROCESO: sumar el 21%
    return round(total, 2)            # SALIDA: resultado listo`,
      goldenRule:
        'Si sabes identificar Entrada, Proceso y Salida en papel, ya tienes el 70 % del ejercicio resuelto antes de programar.',
    },
    {
      id: 'm1_c2_tipos',
      title: 'Variables y los 4 tipos básicos de datos',
      analogy:
        'Una variable es una caja con etiqueta donde guardas un dato. El tipo indica qué clase de cosa hay dentro de la caja.',
      explanation: [
        'int (entero): números sin decimales, como unidades vendidas (5, -2, 0).',
        'float (decimal): números con punto decimal, como precios o porcentajes (19.95, 0.21). Ojo: en Python se usa punto, nunca coma.',
        'str (cadena de texto): cualquier texto entre comillas ("Juan", "hola@empresa.es"). Aunque escribas "23" entre comillas, para Python es texto y no se puede sumar directamente con números.',
        'bool (booleano): solo puede valer True o False (con mayúscula inicial). Sirve para decisiones tipo sí/no, disponible/agotado.',
      ],
      exampleLabel: 'Cómo distinguirlos rápidamente',
      exampleCode: `unidades = 4          # int
precio = 12.50        # float
cliente = "Ana"       # str
pagado = True         # bool

# Cuidado: "10" + "5" da "105" (texto), no 15`,
      goldenRule:
        'Comprueba siempre si un dato viene como texto ("25") o como número (25). Si viene como texto, conviértelo con int() o float().',
    },
    {
      id: 'm1_c3_diagramas',
      title: 'Simbología estricta de diagramas de flujo UPV',
      analogy:
        'Un diagrama de flujo es el plano visual del programa: cada forma geométrica significa una acción concreta, igual que las señales de tráfico.',
      explanation: [
        'Óvalo: solo para Inicio y Fin del algoritmo.',
        'Romboide (paralelogramo inclinado): solo para pedir datos al usuario (Entrada) o mostrar resultados (Salida). Nunca uses un rectángulo para leer o imprimir.',
        'Rectángulo: para operaciones internas, cálculos o asignaciones (por ejemplo, total = total + precio o i = i + 1).',
        'Rombo: para decisiones o preguntas con respuesta Sí/No (V y F). De todo rombo salen siempre dos flechas etiquetadas con V (Verdadero) y F (Falso).',
      ],
      exampleLabel: 'Orden típico en un diagrama con bucle',
      exampleCode: `(Inicio) -> [i = 0] -> <¿i < 5?> --(V)--> /Mostrar i/ -> [i = i + 1] -> vuelve al rombo
                         |
                        (F)
                         v
                       (Fin)`,
      goldenRule:
        'En el Examen 1 quitan puntos si pones un print o input dentro de un rectángulo en vez de un romboide, o si olvidas escribir V y F en las salidas del rombo.',
    },
    {
      id: 'm1_c4_bucles',
      title: '¿Cuándo usar while y cuándo usar for?',
      analogy:
        'for es revisar cada carpeta de una bandeja una por una hasta terminar. while es seguir haciendo llamadas mientras no hayas alcanzado tu objetivo.',
      explanation: [
        'Usa for cuando ya tienes una lista, texto o rango conocido y quieres recorrer sus elementos uno tras otro de forma automática.',
        'Usa while cuando necesitas repetir algo mientras se cumpla una condición (por ejemplo, recorrer con un índice manual i = 0 mientras i < len(lista), o parar en cuanto encuentres el primer valor que buscas).',
        'En un bucle while con índice manual, tú eres responsable de tres pasos: 1) inicializar i = 0 antes del bucle, 2) comprobar i < len(lista) en el while, y 3) sumar i += 1 en cada vuelta para no quedarte atrapado para siempre.',
      ],
      exampleLabel: 'Comparación directa',
      exampleCode: `# Con FOR (automático)
for precio in [10, 20, 30]:
    print(precio)

# Con WHILE (índice manual, muy preguntado en Examen 1)
i = 0
while i < len([10, 20, 30]):
    print([10, 20, 30][i])
    i += 1`,
      goldenRule:
        'Lee con calma el enunciado del examen: si dice "usando while", no uses for aunque sea más corto.',
    },
  ],
  mundo2: [
    {
      id: 'm2_c1_estructuras',
      title: 'Listas, Tuplas y Diccionarios: para qué sirve cada uno',
      analogy:
        'Una lista es un carrito de la compra modificable; una tupla es un ticket cerrado que no se altera; un diccionario es una agenda donde buscas por nombre en vez de por número.',
      explanation: [
        'Lista [10, 20, 30]: guarda elementos en orden y permite añadir (.append), cambiar o borrar. Se accede por posición empezando en 0: lista[0] es el primer elemento y lista[-1] es el último.',
        'Tupla ("Ana", 1200): igual que una lista pero inmutable (va entre paréntesis). Ideal para devolver varios valores juntos desde una función o representar registros fijos.',
        'Diccionario {"nombre": "Café", "precio": 4.5}: guarda parejas clave: valor entre llaves. En lugar de recordar la posición 0 o 1, pides producto["precio"] directamente.',
      ],
      exampleLabel: 'Acceso rápido a cada estructura',
      exampleCode: `gastos = [100, 45, 20]         # Lista -> gastos[0] es 100
registro = ("Juan", 1500)      # Tupla -> nombre, importe = registro
cliente = {"nombre": "Pepe", "vip": True}  # Diccionario -> cliente["vip"]`,
      goldenRule:
        'Para recorrer un diccionario con clave y valor a la vez, usa siempre: for clave, valor in diccionario.items():',
    },
    {
      id: 'm2_c2_mutabilidad',
      title: 'Mutabilidad y paso por referencia (por qué cambian las listas)',
      analogy:
        'Pasar un número a una función es darle una fotocopia de un papel; pasar una lista es darle la llave del almacén compartido.',
      explanation: [
        'Los tipos simples (int, float, str, tuple) son inmutables: si los modificas dentro de una función, fuera siguen valiendo lo mismo salvo que hagas return.',
        'Las listas (list) y diccionarios (dict) son mutables y se pasan por referencia: si haces lista.append(...) dentro de una función, estás modificando la misma lista que existe fuera.',
        'Además, si escribes b = a con dos listas, no creas una copia: ambas apuntan al mismo objeto en memoria. Para copiar de verdad usa a.copy() o a[:].',
      ],
      exampleLabel: 'Diferencia clave en memoria',
      exampleCode: `def añadir_gasto(lista, nuevo):
    lista.append(nuevo)   # Modifica la lista original

mis_gastos = [10, 20]
añadir_gasto(mis_gastos, 30)
print(mis_gastos)         # Imprime [10, 20, 30]`,
      goldenRule:
        'Si una pregunta de examen muestra dos variables apuntando a la misma lista (b = a) y modifica b[0], recuerda que a[0] también cambia.',
    },
    {
      id: 'm2_c3_return_print',
      title: 'return vs print(): el error más común al empezar',
      analogy:
        'print() es gritar el resultado por el altavoz para que lo oiga una persona; return es entregar el paquete al siguiente departamento para que pueda seguir trabajando con él.',
      explanation: [
        'print() solo escribe texto en la consola, pero la función devuelve None por defecto.',
        'return termina la función y entrega el valor calculado al código que la llamó (para guardarlo en una variable, sumarlo o comprobarlo en un test).',
        'En los ejercicios autocorregibles (y casi siempre en prácticas), el corrector llama a tu función esperando un return. Si solo pones print(), el corrector recibirá None y marcará error.',
      ],
      exampleLabel: 'Correcto vs Incorrecto',
      exampleCode: `# INCORRECTO si te piden devolver el resultado:
def doble_mal(x):
    print(x * 2)      # Devuelve None

# CORRECTO:
def doble_bien(x):
    return x * 2      # Puedes hacer res = doble_bien(5) -> 10`,
      goldenRule:
        'Mira siempre el enunciado: si dice "devuelve" o "retorna", usa return. Solo usa print() cuando pida explícitamente "imprime" o "muestra por pantalla".',
    },
    {
      id: 'm2_c4_burbuja',
      title: 'Cómo entender el Algoritmo de Burbuja y buscar mínimos sin min()/sort()',
      analogy:
        'En una fila de personas, vas comparando de dos en dos: si el de la izquierda es más alto que el de la derecha, los intercambias. Al final de la pasada, el más alto ha "subido como una burbuja" hasta el final.',
      explanation: [
        'En Examen 1 suelen prohibir min(), max() y .sort() para comprobar que sabes pensar el algoritmo.',
        'Para encontrar el mínimo a mano: empieza asumiendo que el primero es el mínimo (minimo = lista[0]) y luego recorre el resto comparando: si encuentras uno menor, actualizas minimo = lista[i].',
        'Para ordenar con Burbuja: haces dos bucles anidados. El bucle interior compara vecinos lista[j] y lista[j + 1]; si están desordenados, los intercambias con lista[j], lista[j + 1] = lista[j + 1], lista[j].',
      ],
      exampleLabel: 'Mínimo manual con while (estilo Examen 1)',
      exampleCode: `gastos = [100, 45, 20, 130]
minimo = gastos[0]
i = 1
while i < len(gastos):
    if gastos[i] < minimo:
        minimo = gastos[i]
    i += 1`,
      goldenRule:
        'Para intercambiar dos valores en Python sin perder ninguno, usa siempre en una línea: a, b = b, a.',
    },
  ],
  mundo3: [
    {
      id: 'm3_c1_path_open',
      title: 'Rutas seguras (pathlib) y abrir ficheros con with open()',
      analogy:
        'with open() es como abrir la puerta de un archivador, sacar los papeles y tener un muelle automático que cierra la puerta aunque tropieces.',
      explanation: [
        'En Windows las rutas usan \\ y en Mac/Linux usan /. Con pathlib.Path("carpeta") / "archivo.csv" Python construye la ruta bien en cualquier ordenador.',
        'Usa siempre with open(ruta, "r", encoding="utf-8") as f: para leer. El encoding="utf-8" evita errores raros con tildes y eñes.',
        'El modo "r" lee, "w" escribe borrando lo anterior y "a" añade al final sin borrar.',
      ],
      exampleLabel: 'Plantilla segura universal',
      exampleCode: `from pathlib import Path

ruta = Path("sandbox_data") / "notas_de_empresa.txt"
with open(ruta, "r", encoding="utf-8") as f:
    lineas = f.readlines()`,
      goldenRule:
        'Nunca olvides encoding="utf-8" ni dejes un open() suelto sin with.',
    },
    {
      id: 'm3_c2_csv_json_xml',
      title: 'TXT, CSV, JSON y XML: qué formato es cada uno',
      analogy:
        'TXT es una libreta libre; CSV es una tabla de Excel sencilla separada por comas; JSON es un diccionario de Python guardado en texto; XML es un archivo con etiquetas tipo HTML.',
      explanation: [
        'TXT: texto sin estructura fija. Se lee línea a línea con .readlines() o for linea in f: y se limpia con .strip().',
        'CSV: filas y columnas. Con csv.DictReader(f) cada fila llega como un diccionario usando la primera fila como nombres de columna. ¡Atención!: todo llega como str, así que convierte números con float() o int().',
        'JSON: guarda listas y diccionarios directamente. Se lee con json.load(f) y ya tienes diccionarios reales con sus números y booleanos.',
        'XML: árbol de etiquetas (<cliente><nombre>Ana</nombre></cliente>). Se lee con xml.etree.ElementTree y se buscan etiquetas con .findall() y .find().text.',
      ],
      exampleLabel: 'Lectura limpia de CSV con conversión',
      exampleCode: `import csv

total = 0.0
with open("ventas.csv", "r", encoding="utf-8") as f:
    for fila in csv.DictReader(f):
        total += float(fila["importe"])  # ¡Convertir str a float!`,
      goldenRule:
        'En CSV los números siempre llegan como texto. Si intentas sumar sin float() o int(), fallará.',
    },
  ],
  mundo4: [
    {
      id: 'm4_c1_fechas',
      title: 'Trabajar con fechas: strptime, timedelta y strftime',
      analogy:
        'Una fecha en texto ("2026-03-15") es solo un dibujo. Para sumar días de vencimiento tienes que convertirla primero en un objeto fecha real.',
      explanation: [
        'datetime.strptime(texto, "%Y-%m-%d"): pasa de texto a fecha real. %Y es año de 4 cifras, %m mes y %d día.',
        'timedelta(days=30): representa una duración (30 días) que puedes sumar o restar a una fecha real.',
        '.strftime("%d/%m/%Y"): convierte la fecha real de vuelta a texto bonito para mostrar en facturas o informes.',
      ],
      exampleLabel: 'Calcular fecha de vencimiento a 30 días',
      exampleCode: `from datetime import datetime, timedelta

emision = datetime.strptime("2026-05-01", "%Y-%m-%d")
vencimiento = emision + timedelta(days=30)
print(vencimiento.strftime("%Y-%m-%d"))  # "2026-05-31"`,
      goldenRule:
        'Recuerda el truco mnemotécnico: strPtime = Parsear (texto -> fecha); strFtime = Formatear (fecha -> texto).',
    },
    {
      id: 'm4_c2_odoo',
      title: 'Cómo se conecta Python con Odoo 19 (API JSON/2)',
      analogy:
        'Es como pedir información por teléfono a un departamento de la empresa: llamas a una extensión concreta (URL), das tu tarjeta de empleado (Bearer Token) y pasas el formulario en JSON.',
      explanation: [
        'Se usa requests.post(url, headers=..., json=...). Siempre POST en la API JSON/2 de Odoo 19.',
        'La cabecera obligatoria lleva Authorization: Bearer <TU_API_KEY>. Si falta o es errónea, Odoo responde código 401 (No autorizado).',
        'Cuando un registro de Odoo tiene un campo vacío (por ejemplo, un cliente sin ciudad), Odoo no devuelve "" ni None: devuelve el booleano False. Compruébalo siempre antes de imprimir o usar .upper().',
      ],
      exampleLabel: 'Petición típica a Odoo res.partner',
      exampleCode: `import requests

headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
payload = {"domain": [["is_company", "=", True]], "fields": ["name", "city", "credit"], "limit": 10}
resp = requests.post(f"{base_url}/json/2/res.partner/search_read", headers=headers, json=payload)
clientes = resp.json()`,
      goldenRule:
        'Si ves False donde esperabas una ciudad o email de Odoo, usa: ciudad = c["city"] if c["city"] else "Sin ciudad".',
    },
    {
      id: 'm4_c3_ia',
      title: 'Prompting RTCFR y diferencia entre Chat y Agente de IA',
      analogy:
        'Pedir algo vago a una IA es como decir "hazme un informe". Usar RTCFR es darle el briefing completo a un analista junior.',
      explanation: [
        'RTCFR son 5 piezas: Rol (quién es), Tarea (qué hace), Contexto (datos de la empresa), Formato (tabla, JSON, bullets) y Reglas/Restricciones (longitud, tono, qué no inventar).',
        'Un modelo de chat normal solo responde con texto a partir de lo que sabe. Un Agente de IA añade Herramientas (Tools para consultar archivos o APIs), Memoria y Guardrails (reglas de seguridad antes de ejecutar acciones).',
      ],
      exampleLabel: 'Ejemplo rápido de prompt RTCFR',
      exampleCode: `Rol: Eres controlador financiero.
Tarea: Resume riesgos de impago de esta tabla CSV.
Contexto: Pyme con plazo máximo de cobro a 30 días.
Formato: Tabla Markdown con Cliente, Días y Riesgo.
Reglas: No inventes cifras; si falta un dato indica "No disponible".`,
      goldenRule:
        'Cuanto más concreto sea el Formato y las Reglas, menos errores inventados cometerá la IA.',
    },
  ],
};
