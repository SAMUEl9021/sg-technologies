# Arquitectura Frontend — S&G Technologies

## 1. Objetivo arquitectónico

El sitio corporativo de **S&G Technologies** está organizado en capas desacopladas con **HTML5 semántico, Bootstrap 5 y JavaScript puro**, preparado para evolucionar desde datos locales (`data/servicios.json`) hacia una API REST y una base de datos sin rehacer la interfaz ni migrar a frameworks.

---

## 2. Capas y responsabilidades

| Capa / Archivo | Responsabilidad |
| --- | --- |
| `index.html` | Estructura semántica, landmarks ARIA, navegación, secciones estáticas (`Inicio`, `Nosotros`, `Cómo trabajamos`, `Contacto`, pie) y contenedores vacíos donde la capa UI monta el catálogo dinámico. |
| `css/styles.css` | Sistema visual (cabecera/pie blancos, portada/metodología azul noche con acentos cian, superficies gris azulado claro y tarjetas blancas), tipografía, responsive, estados de alerta, foco visible y soporte de `prefers-reduced-motion`. |
| `data/servicios.json` | Fuente inicial del catálogo de servicios en modo local. |
| `js/config.js` | Configuración pública (`SGTech.config`): `dataMode` (`'local'` \| `'api'`), rutas de datos locales, URL base pública y estado de la API (`'PENDIENTE'` \| `'ACTIVA'`). |
| `js/services/http.service.js` | Cliente HTTP común (`fetch`, timeout con `AbortController`, parseo seguro de JSON y errores estructurados). |
| `js/services/servicios.service.js` | Acceso estable al catálogo (`obtenerServicios()`, `obtenerServicioPorSlug(slug)`). Normaliza registros, filtra `activo: true` y ordena por `orden`. |
| `js/services/contacto.service.js` | Envío de consultas (`POST /api/v1/contactos`). Verifica `isApiReady()` y rechaza de forma controlada (`API_PENDIENTE`) mientras no exista backend real. |
| `js/ui/servicios.ui.js` | Renderizado seguro de tarjetas de servicio, estados (`cargando`, `vacio`, `error`, `listo`) y selección de servicio desde tarjeta. |
| `js/ui/contacto.ui.js` | Validación del formulario (`nombre`, `empresa` opcional, `correo`, `servicio`, `mensaje`), sincronización dinámica del `<select>` de servicios, estados (`vacio`, `cargando`, `enviando`, `exito`, `error`) y preservación de datos ante error. |
| `js/app.js` | Inicialización, navegación activa, cierre de menú móvil y coordinación entre `services` y `ui`. |

---

## 3. Espacio de nombres y orden de carga

Todo el código propio se encapsula en IIFE con `'use strict'` bajo `window.SGTech`:

- `SGTech.config`
- `SGTech.services.http`
- `SGTech.services.servicios`
- `SGTech.services.contacto`
- `SGTech.ui.servicios`
- `SGTech.ui.contacto`
- `SGTech.app`

Los scripts se cargan con `defer` en orden estricto dentro de `index.html`:

1. `bootstrap.bundle.min.js`
2. `js/config.js`
3. `js/services/http.service.js`
4. `js/services/servicios.service.js`
5. `js/services/contacto.service.js`
6. `js/ui/servicios.ui.js`
7. `js/ui/contacto.ui.js`
8. `js/app.js`

---

## 4. Flujo actual vs. flujo futuro

### Etapa actual (`dataMode: 'local'`, `api.status: 'PENDIENTE'`)
```text
index.html + js/app.js
  ├──► SGTech.services.servicios.obtenerServicios() ──► data/servicios.json
  │       └──► SGTech.ui.servicios.render() + SGTech.ui.contacto.renderServiceOptions()
  └──► SGTech.ui.contacto (submit) ──► SGTech.services.contacto.enviarConsulta()
          └──► Rechazo controlado API_PENDIENTE (sin simular envío, conservando datos)
```

### Etapa futura (`dataMode: 'api'`, `api.status: 'ACTIVA'`)
```text
Interfaz (servicios.ui.js / contacto.ui.js)
   │
   ▼
Servicios JavaScript (servicios.service.js / contacto.service.js / http.service.js)
   │  HTTP JSON (GET /api/v1/servicios, POST /api/v1/contactos)
   ▼
API Backend (validación, autorización, reglas de negocio)
   │
   ▼
Base de Datos (tablas/colecciones de servicios y contactos)
```

`servicios.service.js` acepta tanto un arreglo JSON directo (archivo local) como un objeto `{ "data": [...] }` (contrato propuesto de API), lo que evita tocar `servicios.ui.js` o `contacto.ui.js` al migrar a backend.

---

## 5. Seguridad en renderizado y datos

- **Sin `innerHTML` para datos externos**: `servicios.ui.js` y `contacto.ui.js` construyen todos los nodos con `document.createElement` y `textContent`.
- **Validación de rutas de iconos**: solo se aceptan rutas locales bajo `assets/` o URLs `https://`. Si falta icono, se renderiza un distintivo numérico seguro.
- **Sin secretos ni SQL en navegador**: el cliente únicamente conoce rutas públicas y nunca accede directamente a la base de datos.

---

## 6. Procedimiento para agregar un servicio

Para añadir un nuevo servicio en la etapa actual **no es necesario editar `index.html`, `servicios.ui.js` ni `contacto.ui.js`**:

1. (Opcional) Agregar un icono SVG limpio en `assets/icons/<nombre>.svg`.
2. Abrir `data/servicios.json` y añadir un nuevo objeto al arreglo con esta estructura:

```json
{
  "id": "srv-devops-sre",
  "slug": "devops-sre",
  "nombre": "S&G DevOps & SRE",
  "descripcion": "Integración continua, automatización de despliegues, observabilidad y confiabilidad operativa.",
  "capacidades": [
    "CI/CD",
    "Observabilidad",
    "Infraestructura como código"
  ],
  "icono": "assets/icons/cloud-solutions.svg",
  "orden": 7,
  "activo": true
}
```

### Cómo se refleja automáticamente en toda la web
- `servicios.service.js` lee el archivo, normaliza el objeto, filtra únicamente registros con `"activo": true` y ordena ascendentemente según `"orden"`.
- `app.js` pasa el catálogo resultante a `servicios.ui.js`, que genera la nueva tarjeta en `#servicios-grid` con su botón `Consultar servicio`.
- En el mismo ciclo, `app.js` envía el mismo catálogo a `contacto.ui.js`, que agrega automáticamente una `<option value="<slug>"><nombre></option>` dentro del selector `<select id="contacto-servicio">` del formulario de contacto.
- Al hacer clic en `Consultar servicio` en la nueva tarjeta, el formulario selecciona automáticamente esa opción mediante su `slug`.
- Para ocultar temporalmente un servicio sin borrarlo del catálogo, basta cambiar `"activo": false`.

