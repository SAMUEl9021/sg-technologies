(function (global) {
  'use strict';

  var SGTech = (global.SGTech = global.SGTech || {});
  SGTech.services = SGTech.services || {};

  /**
   * Normaliza y valida cada registro del catálogo para blindar la capa UI
   * frente a datos incompletos, independientemente de si provienen de JSON local o API.
   *
   * @param {Object} item
   * @param {number} index
   * @returns {Object|null}
   */
  function normalizeService(item, index) {
    if (!item || typeof item !== 'object') {
      return null;
    }

    var nombre = typeof item.nombre === 'string' ? item.nombre.trim() : '';
    var slug = typeof item.slug === 'string' ? item.slug.trim() : '';
    var id = typeof item.id === 'string' || typeof item.id === 'number'
      ? String(item.id).trim()
      : slug || 'srv-' + (index + 1);

    if (!nombre || !slug) {
      return null;
    }

    var capacidades = [];
    if (Array.isArray(item.capacidades)) {
      for (var i = 0; i < item.capacidades.length; i += 1) {
        if (typeof item.capacidades[i] === 'string' && item.capacidades[i].trim()) {
          capacidades.push(item.capacidades[i].trim());
        }
      }
    }

    return Object.freeze({
      id: id,
      slug: slug,
      nombre: nombre,
      descripcion: typeof item.descripcion === 'string' ? item.descripcion.trim() : '',
      capacidades: Object.freeze(capacidades),
      icono: typeof item.icono === 'string' ? item.icono.trim() : '',
      orden: typeof item.orden === 'number' && !isNaN(item.orden) ? item.orden : index + 1,
      activo: item.activo !== false
    });
  }

  /**
   * Extrae la colección desde el JSON local (array directo) o desde el contrato
   * propuesto de API ({ data: [...] }), filtra inactivos y ordena por `orden`.
   *
   * @param {Array|Object} rawPayload
   * @returns {Array<Object>}
   */
  function processCatalog(rawPayload) {
    var list = Array.isArray(rawPayload)
      ? rawPayload
      : rawPayload && Array.isArray(rawPayload.data)
        ? rawPayload.data
        : null;

    if (!list) {
      throw SGTech.services.http.createError(
        'INVALID_CATALOG',
        'El catálogo de servicios no tiene el formato esperado.'
      );
    }

    var normalized = [];
    for (var i = 0; i < list.length; i += 1) {
      var item = normalizeService(list[i], i);
      if (item && item.activo) {
        normalized.push(item);
      }
    }

    normalized.sort(function (a, b) {
      return a.orden - b.orden;
    });

    return normalized;
  }

  /**
   * Determina la URL fuente según SGTech.config.dataMode ('local' o 'api').
   * Permite migrar a backend sin modificar servicios.ui.js ni contacto.ui.js.
   *
   * @returns {string}
   */
  function resolveCatalogUrl() {
    var config = SGTech.config || {};
    var http = SGTech.services.http;

    if (config.dataMode === 'api') {
      var api = config.api || {};
      var isReady =
        api.status === 'ACTIVA' &&
        typeof api.baseUrl === 'string' &&
        api.baseUrl.trim() !== '';

      if (!isReady) {
        throw http.createError(
          'API_PENDIENTE',
          'El modo API está seleccionado, pero la API de servicios aún se encuentra pendiente de configuración.'
        );
      }

      return http.buildUrl(api.baseUrl, api.endpoints.servicios);
    }

    return (config.localData && config.localData.serviciosUrl) || 'data/servicios.json';
  }

  /**
   * Obtiene el catálogo activo y ordenado de servicios.
   * Interfaz estable para la capa UI tanto en modo local como con futura API.
   *
   * @returns {Promise<Array<Object>>}
   */
  function obtenerServicios() {
    var http = SGTech.services.http;
    var url;

    try {
      url = resolveCatalogUrl();
    } catch (error) {
      return Promise.reject(error);
    }

    return http.requestJson(url, { method: 'GET' }).then(processCatalog);
  }

  /**
   * Obtiene un servicio individual por su slug.
   * En modo local consulta el catálogo; en modo API consulta GET /api/v1/servicios/:slug.
   *
   * @param {string} slug
   * @returns {Promise<Object|null>}
   */
  function obtenerServicioPorSlug(slug) {
    var cleanSlug = typeof slug === 'string' ? slug.trim() : '';
    var http = SGTech.services.http;

    if (!cleanSlug) {
      return Promise.resolve(null);
    }

    var config = SGTech.config || {};
    if (config.dataMode === 'api' && config.api && config.api.status === 'ACTIVA') {
      var path = config.api.endpoints.servicioPorSlug.replace(
        ':slug',
        encodeURIComponent(cleanSlug)
      );
      var url = http.buildUrl(config.api.baseUrl, path);
      return http.requestJson(url, { method: 'GET' }).then(function (payload) {
        var raw = payload && payload.data ? payload.data : payload;
        return normalizeService(raw, 0);
      });
    }

    return obtenerServicios().then(function (servicios) {
      for (var i = 0; i < servicios.length; i += 1) {
        if (servicios[i].slug === cleanSlug) {
          return servicios[i];
        }
      }
      return null;
    });
  }

  SGTech.services.servicios = Object.freeze({
    obtenerServicios: obtenerServicios,
    obtenerServicioPorSlug: obtenerServicioPorSlug
  });
})(window);

