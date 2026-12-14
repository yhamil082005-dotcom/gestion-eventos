# 🎟️ EventosBo – Sistema Web de Gestión de Eventos y Venta de Entradas

Sistema web que permite **publicar eventos, vender entradas, gestionar asistentes y controlar accesos** mediante código QR.

**👤 Autor / Creador:** Yhamil William Nina Calani
**📍 País:** Bolivia · **📅 Año:** 2026

## Funcionalidades
- Catálogo visual de eventos con búsqueda y filtro por categoría
- Detalle del evento con **mapa de ubicación**
- Compra de entradas con registro de asistentes y **pago** (simulado)
- **Generación de código QR** por entrada
- Panel del organizador: **dashboard de ventas**, publicación de eventos
- **Control de acceso** por QR (permitido / rechazado) y **reporte de asistencia**

## Modelos del proyecto
| Modelo | Ubicación |
|---|---|
| Contenido (BD lógica) | [`database/schema.sql`](database/schema.sql) |
| Navegacional y de proceso (UWE) | [`docs/modelos-uwe.md`](docs/modelos-uwe.md) |
| Presentación | Vistas en `index.html` + `css/style.css` |

Entidades: Usuario, Organizador, Evento, CategoríaEvento, Entrada, Compra, Pago, Asistente, Acceso, Ubicación.

## Cómo ejecutarlo
1. Descarga o clona el repositorio.
2. Abre `index.html` en el navegador (no necesita instalación).

Los datos se guardan en el navegador (`localStorage`). Para reiniciar los datos, borra los datos del sitio.

**Usuarios de prueba (CI):** `7019495` (Eventos Andes) · `9948144` (Fiesta Show)
Códigos QR de prueba para validar acceso: `QR-0001`, `QR-0002`.

## Publicar en GitHub Pages
Settings → Pages → Branch: `main` / carpeta `/ (root)` → Save.

## Tecnologías
HTML5 · CSS3 · JavaScript · QRCode.js · OpenStreetMap

## Licencia
MIT © 2026 Yhamil William Nina Calani
