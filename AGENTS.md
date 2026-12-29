# AGENTS.md — Reglas de organización para S&G Technologies

Este documento define las normas que debe respetar cualquier desarrollador o agente al trabajar sobre el sitio corporativo de **S&G Technologies** (`./sg-technologies`).

## 1. Principios generales
- Trabajar siempre sobre el proyecto existente sin crear subproyectos duplicados ni reemplazar archivos completos sin necesidad.
- Revisar `README.md`, `AGENTS.md`, `package.json` y la estructura actual antes de modificar código.
- Avanzar por tareas acotadas y verificables. No implementar funcionalidades futuras por adelantado (login, panel admin, pagos, despliegues ni backend).
- Mantener el stack acordado: **HTML5 semántico, Bootstrap 5 y JavaScript puro**, usando `npm` solo para herramientas concretas de desarrollo (sin frameworks frontend ni compiladores).

## 2. Separación estricta de responsabilidades
- `index.html`: estructura semántica y contenido base. No escribir tarjetas de servicios una por una en el HTML ni incluir `<style>`, `style=""`, `<script>` inline o manejadores `onclick=""`.
- `css/styles.css`: variables visuales, diseño corporativo, responsive y accesibilidad visual.
- `data/servicios.json`: catálogo inicial de servicios (`id`, `slug`, `nombre`, `descripcion`, `capacidades`, `icono`, `orden`, `activo`).
- `js/config.js`: configuración pública y modo de datos (`local` | `api`). **Prohibido** guardar secretos, credenciales o tokens privados.
- `js/services/http.service.js`: peticiones HTTP con timeout y formato uniforme de errores.
- `js/services/servicios.service.js`: obtención y normalización del catálogo con interfaz estable para `local` y futura API. No manipular el DOM.
- `js/services/contacto.service.js`: comunicación HTTP de contacto (`POST /api/v1/contactos`). No manipular el DOM.
- `js/ui/servicios.ui.js` y `js/ui/contacto.ui.js`: renderizado seguro, eventos de usuario, validación y estados visuales (`vacio`, `cargando`, `enviando`, `exito`, `error`).
- `js/app.js`: únicamente inicialización, navegación y coordinación entre `services` y `ui`.

## 3. Espacio de nombres, carga y seguridad
- Encapsular cada módulo JS en una IIFE con `'use strict'` bajo `window.SGTech` sin variables globales sueltas.
- Cargar los scripts con `defer` en orden estricto:
  1. Bootstrap JS bundle
  2. `js/config.js`
  3. `js/services/http.service.js`
  4. `js/services/servicios.service.js`
  5. `js/services/contacto.service.js`
  6. `js/ui/servicios.ui.js`
  7. `js/ui/contacto.ui.js`
  8. `js/app.js`
- **Renderizado seguro**: construir nodos dinámicos con `document.createElement` y `textContent`. **No insertar texto externo ni datos de catálogo mediante `innerHTML`.**
- **Prohibido** incluir SQL, conexiones directas a base de datos o secretos en el navegador.

## 4. API pendiente y contenido veraz
- Mientras no exista un endpoint real confirmado, **no simular envíos exitosos** en contacto y mostrar de forma transparente que el envío aún no está disponible.
- Ante cualquier error de validación o de envío, **conservar íntegramente los datos del formulario**.
- Toda operación futura de administración de servicios (crear, editar, eliminar) deberá residir en el servidor bajo autenticación y autorización.
- **No inventar** clientes, testimonios, cifras, certificaciones, direcciones ni datos de contacto.

## 5. Diseño, accesibilidad y documentación
- Conservar estética empresarial futurista (azul noche, azul acero, iluminación discreta, tipografía clara y legible), interfaz en español, adaptación móvil y navegación por teclado.
- Mantener `.gitignore` excluyendo `node_modules/` y archivos de secretos (`.env`, `.env.*`, claves).
- Actualizar `README.md` y `docs/` cuando cambien la arquitectura, contratos previstos o estado real.
- Reportar únicamente verificaciones realmente ejecutadas, detallando con honestidad cualquier limitación del entorno.
