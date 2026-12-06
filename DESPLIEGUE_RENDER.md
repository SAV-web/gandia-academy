# Cómo publicar Gandía Academy gratis en Render

Toda esta carpeta (`academia_prgn/`) ya está configurada para desplegarse como servicio aislado en **Render** (sin exponer tu PC).

## 1. Subir solo `academia_prgn` a un repositorio de GitHub

Abre una terminal dentro de `academia_prgn/` y ejecuta:

```powershell
cd academia_prgn
git init
git add .
git commit -m "Gandía Academy lista para Render"
```

Crea un repositorio nuevo en GitHub (puede ser **privado** o **público**) llamado por ejemplo `gandia-academy`, y sube la carpeta siguiendo los comandos que te muestra GitHub (`git remote add origin ...` y `git push -u origin main`).

> **Nota:** `web/dist/` ya va compilado e incluido para que Render arranque directo con Python sin pasos largos de Node. Si editas el frontend en el futuro, ejecuta `cd web; npm run build` antes de hacer `git push`.

## 2. Crear el servicio en Render (0 €, sin tarjeta)

1. Entra en [render.com](https://render.com) e inicia sesión con tu cuenta de GitHub.
2. Pulsa **New +** -> **Blueprint** (detecta automáticamente `render.yaml`), selecciona tu repositorio `gandia-academy` y pulsa **Apply**.
   - *(Alternativa manual: **New +** -> **Web Service**, entorno **Python 3**, Build Command `pip install -r requirements.txt`, Start Command `python server.py --host 0.0.0.0 --no-browser` y Health Check Path `/api/health`.)*
3. En unos 60 segundos tendrás tu enlace definitivo `https://gandia-academy.onrender.com` (o similar) listo para compartir en PC y móvil.

## 3. Notas importantes de uso

- **Progreso independiente:** cada alumno guarda su progreso y código en el navegador de su propio dispositivo (`localStorage`).
- **Reposo en plan gratuito:** tras 15 minutos sin tráfico, Render duerme el contenedor y la siguiente primera visita tarda ~30–50 segundos en despertar.
- **Estado de Odoo Mock:** al reiniciar el servidor tras reposo, la lista de clientes simulados vuelve a sus 11 registros iniciales.
