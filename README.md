# S&G Technologies — Sitio Corporativo

Sitio web corporativo de **S&G Technologies**, orientado a empresas que requieren soluciones tecnológicas empresariales. Construido con **HTML5 semántico, Bootstrap 5 y JavaScript puro**, organizado por capas para integrar posteriormente una API y una base de datos sin rehacer el frontend.

---

## Estructura del proyecto

```text
sg-technologies/
├── index.html                      # Estructura semántica y secciones base
├── css/
│   └── styles.css                  # Variables visuales, diseño azul noche/acero y responsive
├── js/
│   ├── config.js                   # Configuración pública y modo de datos (SGTech.config)
│   ├── app.js                      # Inicialización y coordinación (SGTech.app)
│   ├── services/
│   │   ├── http.service.js         # Cliente HTTP común (timeout, JSON y errores)
│   │   ├── servicios.service.js    # Acceso al catálogo (JSON local o futura API)
│   │   └── contacto.service.js     # Envío de contacto a POST /api/v1/contactos (PENDIENTE)
│   └── ui/
│       ├── servicios.ui.js         # Renderizado seguro del catálogo y selección por tarjeta
│       └── contacto.ui.js          # Validación, selector dinámico y estados del formulario
├── data/
│   └── servicios.json              # Catálogo inicial de servicios (6 líneas)
├── assets/
│   ├── img/
│   │   ├── sg-logo-oficial.jpg     # Logotipo oficial de S&G Technologies
│   │   ├── hero-processor.svg      # Ilustración vectorial de procesador para la portada
│   │   └── sg-logo.svg             # Monograma SVG usado como favicon
│   └── icons/                      # Iconos vectoriales por línea de servicio
├── docs/
│   ├── arquitectura.md             # Arquitectura frontend y guía para agregar servicios
│   └── api-prevista.md             # Contratos propuestos de la API y decisiones pendientes
├── package.json                    # Scripts de desarrollo npm (`npm run dev`)
├── README.md                       # Documentación principal
├── AGENTS.md                       # Reglas para conservar la organización del proyecto
└── .gitignore                      # Exclusiones de node_modules, secretos y temporales
```

---

## Instalación y ejecución local

> El catálogo se carga mediante `fetch('data/servicios.json')`, por lo que la web debe abrirse a través de un **servidor HTTP local** (no mediante doble clic directo `file://`).

### Con Node.js y npm (configuración del proyecto)
1. Asegúrate de tener instalado Node.js LTS (incluye `npm`).
2. Desde la carpeta `sg-technologies/`, instala la herramienta local de desarrollo (`http-server`) y genera `package-lock.json`:

```powershell
npm install
```

3. Inicia el servidor local:

```powershell
npm run dev
```

4. Abre en tu navegador: `http://localhost:5173`.

En PowerShell puedes usar `npm.cmd install` y `npm.cmd run dev`. El script `dev` ejecuta `http-server` directamente con Node para evitar que el lanzador `.cmd` interprete los caracteres `&` de la ruta del proyecto como comandos.

### Alternativa temporal sin npm instalado
Si aún no tienes Node.js/npm en el equipo y dispones de JDK 21+, puedes servir la carpeta de forma estática desde `sg-technologies/`:

```powershell
jwebserver -p 5173 -d .
```

---

## Cómo agregar un servicio al catálogo

No necesitas editar `index.html` ni el código de renderizado:

1. Añade un nuevo objeto en `data/servicios.json` con los campos `id`, `slug`, `nombre`, `descripcion`, `capacidades`, `icono`, `orden` y `activo: true`.
2. Recarga la página.
3. El servicio aparecerá automáticamente como tarjeta en `#servicios` (ordenado por `orden`) y como opción dentro del selector **Servicio de interés** del formulario de contacto.

Consulta el detalle completo en [docs/arquitectura.md](docs/arquitectura.md).

---

## Estado real del proyecto

| Componente | Estado | Detalle |
| --- | --- | --- |
| Estructura modular (`services/`, `ui/`, `data/`, `docs/`) | Completado | Separación clara bajo el espacio de nombres `SGTech`. |
| Secciones (`Inicio`, `Servicios`, `Nosotros`, `Cómo trabajamos`, `Contacto`, pie) | Completado | Cabecera y pie blancos, portada y metodología azul noche, servicios/contacto sobre gris azulado claro con tarjetas y formulario blancos. |
| Catálogo dinámico desde `data/servicios.json` | Completado | 6 líneas de servicio cargadas vía `servicios.service.js`, renderizadas sin `innerHTML` en cuadrícula 3 × 2 con botón `Consultar servicio`. |
| Formulario de contacto (`nombre`, `empresa` opcional, `correo`, `servicio`, `mensaje`) | Completado | Validación accesible, preselección desde tarjeta y preservación de datos ante error. |
| Logotipo oficial | Completado | Integrado `assets/img/sg-logo-oficial.jpg` en cabecera y pie sin redibujar ni deformar. |
| `package.json` y script `npm run dev` | Verificado | `package-lock.json` generado; arranque mediante `npm run dev` y revisión visual/interactiva comprobados en escritorio y móvil. |
| API backend y base de datos | **PENDIENTE** | `SGTech.config.dataMode = 'local'` y `api.status = 'PENDIENTE'`. No se simulan envíos exitosos. |

---

## Limitaciones actuales

- **Sin envío real de mensajes**: el formulario indica de forma transparente que el envío todavía no está disponible hasta implementar `POST /api/v1/contactos`.
- **Sin datos comerciales ni canales directos inventados**: no se incluyeron clientes, cifras, testimonios, certificaciones, direcciones, teléfonos ni correos ficticios.
- **Sin backend, base de datos, autenticación ni panel administrativo**: fuera del alcance de esta etapa.
- **Dependencia de CDN para Bootstrap 5 y Google Fonts**: en entornos sin acceso a Internet se aplican estilos/tipografías de respaldo del sistema.

---

## Siguiente etapa recomendada

1. Confirmar si deseas ajustar algún detalle visual tras contrastar la implementación con las capturas 2 a 5 de referencia.
2. Incorporar los canales de contacto corporativos confirmados (cuando estén definidos).
3. Confirmar las decisiones técnicas listadas en [docs/api-prevista.md](docs/api-prevista.md) (tecnología backend, base de datos, URL pública y seguridad) para implementar `GET /api/v1/servicios`, `GET /api/v1/servicios/:slug` y `POST /api/v1/contactos`, y activar `dataMode: 'api'` en `js/config.js`.
