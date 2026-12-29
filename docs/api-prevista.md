# Propuesta de API Prevista — S&G Technologies

> **Estado actual: PENDIENTE.**  
> No existe backend ni base de datos implementados en esta etapa. Este documento define la propuesta inicial de contratos HTTP/JSON para alinear el frontend con la futura capa de servidor.

---

## 1. Principios de diseño de la API

- Prefijo versionado: `/api/v1`.
- Formato de intercambio: `application/json; charset=utf-8`.
- Separación clara entre **endpoints públicos** (consumidos por el sitio corporativo) y **operaciones administrativas** (gestión de catálogo y revisión de contactos), que deberán ejecutarse únicamente en el servidor bajo autenticación y autorización estrictas.
- El navegador nunca contiene credenciales, tokens privados ni sentencias SQL.

---

## 2. Formato estándar de errores

Todas las respuestas de error (`4xx` y `5xx`) deben seguir un esquema uniforme para que `js/services/http.service.js` las procese sin lógica acoplada a cada endpoint:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Los datos enviados contienen errores de validación.",
    "fields": {
      "correo": "El formato del correo electrónico no es válido.",
      "mensaje": "El mensaje debe contener al menos 10 caracteres."
    },
    "requestId": "req_01J9..."
  }
}
```

Códigos sugeridos:
- `400 BAD_REQUEST`: JSON mal formado o parámetros inválidos.
- `404 NOT_FOUND`: recurso solicitado inexistente (p. ej. `slug` de servicio).
- `422 VALIDATION_ERROR`: fallo en reglas de validación de campos.
- `429 RATE_LIMITED`: exceso de envíos en ventana de tiempo.
- `500 INTERNAL_ERROR`: error interno del servidor (sin exponer trazas ni detalles de base de datos).

---

## 3. Endpoints públicos propuestos

### 3.1 `GET /api/v1/servicios`
Devuelve el catálogo de servicios activos ordenados por el campo `orden`.

**Respuesta exitosa (`200 OK`):**
```json
{
  "data": [
    {
      "id": "srv-software-engineering",
      "slug": "software-engineering",
      "nombre": "S&G Software Engineering",
      "descripcion": "Sistemas empresariales, ERP, CRM, aplicaciones web, móviles, PWA, SaaS e integración de APIs.",
      "capacidades": [
        "ERP y CRM",
        "Web y Móvil",
        "PWA y SaaS",
        "APIs"
      ],
      "icono": "assets/icons/software-engineering.svg",
      "orden": 1,
      "activo": true
    }
  ],
  "meta": {
    "total": 6
  }
}
```

**Reglas esperadas:**
- Retornar únicamente registros con `activo = true` en el endpoint público.
- Ordenar ascendentemente por `orden` y secundariamente por `nombre`.

---

### 3.2 `GET /api/v1/servicios/:slug`
Devuelve el detalle de un servicio activo por su identificador legible (`slug`).

**Ejemplo:** `GET /api/v1/servicios/cloud-solutions`

**Respuesta exitosa (`200 OK`):**
```json
{
  "data": {
    "id": "srv-cloud-solutions",
    "slug": "cloud-solutions",
    "nombre": "S&G Cloud Solutions",
    "descripcion": "AWS, Azure, migraciones, servidores, Docker e infraestructura cloud.",
    "capacidades": [
      "AWS y Azure",
      "Migraciones",
      "Servidores",
      "Docker"
    ],
    "icono": "assets/icons/cloud-solutions.svg",
    "orden": 3,
    "activo": true
  }
}
```

**Errores esperados:**
- `404 NOT_FOUND` si el `slug` no existe o corresponde a un servicio inactivo.

---

### 3.3 `POST /api/v1/contactos`
Registra una nueva solicitud de contacto empresarial en la base de datos.

**Cuerpo de la solicitud (`Request JSON`):**
```json
{
  "nombre": "Ana Morales",
  "empresa": "Industrias Horizonte",
  "correo": "ana.morales@ejemplo.com",
  "servicioSlug": "cloud-solutions",
  "mensaje": "Buscamos evaluar una migración progresiva de servidores hacia Azure con contenedores Docker."
}
```

**Validaciones obligatorias en servidor:**
| Campo | Tipo | Regla |
| --- | --- | --- |
| `nombre` | `string` | Obligatorio, trim, entre 2 y 120 caracteres. |
| `empresa` | `string \| null` | Opcional; si se envía, máximo 120 caracteres. |
| `correo` | `string` | Obligatorio, trim, formato de correo válido, máximo 160 caracteres. |
| `servicioSlug` | `string` | Obligatorio; debe corresponder a un servicio activo existente en catálogo. |
| `mensaje` | `string` | Obligatorio, trim, entre 10 y 2000 caracteres. |

**Respuesta exitosa (`201 Created`):**
```json
{
  "data": {
    "id": "cnt_01J9...",
    "estado": "recibido",
    "creadoEn": "2026-12-28T21:30:00Z"
  }
}
```

**Controles de seguridad esperados en servidor:**
- Validación y sanitización estricta de todos los campos.
- Límite de tasa (`rate limiting`) por IP / origen y protección anti-spam.
- Política CORS restringida únicamente a los orígenes autorizados del sitio corporativo.

---

## 4. Administración futura de servicios (solo en servidor)

La creación, actualización, reordenamiento o desactivación de servicios (futuros `POST/PUT/PATCH/DELETE`) **no forma parte de la interfaz pública**:
- Deberá implementarse únicamente mediante rutas administrativas protegidas y autorizadas en el backend (autenticación verificada, control de roles y auditoría de cambios).
- El frontend corporativo permanecerá en modo solo lectura para el catálogo de servicios.

---

## 5. Decisiones que requieren confirmación antes de implementar el backend

1. **Stack del backend**: tecnología a utilizar (p. ej. Node.js/Express, .NET ASP.NET Core, Java Spring Boot o Python FastAPI).
2. **Motor de base de datos**: PostgreSQL, SQL Server, MySQL u otro, junto con la estrategia de migraciones.
3. **Alojamiento y dominio público**: URL base definitiva para `SGTech.config.api.baseUrl` y configuración CORS.
4. **Identificadores**: confirmar si `id` será UUID, cadena semántica o entero autoincremental.
5. **Gestión de solicitudes de contacto**: confirmar si además de persistir en base de datos se enviará notificación interna por correo o integración con CRM.
6. **Protección anti-abuso**: definir estrategia (rate limit, honeypot o captcha aprobado) antes de abrir `POST /api/v1/contactos` a Internet.

