(function (global) {
  'use strict';

  var SGTech = (global.SGTech = global.SGTech || {});
  SGTech.services = SGTech.services || {};

  /**
   * Verifica si el endpoint de contactos está configurado y activo.
   * @returns {boolean}
   */
  function isApiReady() {
    var apiConfig = SGTech.config && SGTech.config.api;
    if (!apiConfig) {
      return false;
    }

    var hasBaseUrl =
      typeof apiConfig.baseUrl === 'string' && apiConfig.baseUrl.trim() !== '';
    var hasEndpoint =
      apiConfig.endpoints &&
      typeof apiConfig.endpoints.contactos === 'string' &&
      apiConfig.endpoints.contactos.trim() !== '';

    return apiConfig.status === 'ACTIVA' && hasBaseUrl && hasEndpoint;
  }

  /**
   * Envía la solicitud de contacto a POST /api/v1/contactos cuando la API esté activa.
   *
   * ESTADO ACTUAL: PENDIENTE.
   * No realiza envíos ficticios ni simula que el mensaje fue enviado.
   *
   * @param {{ nombre: string, empresa: string, correo: string, servicio: string, mensaje: string }} payload
   * @returns {Promise<Object>}
   */
  function enviarConsulta(payload) {
    var http = SGTech.services.http;

    if (!isApiReady()) {
      return Promise.reject(
        http.createError(
          'API_PENDIENTE',
          'El envío de mensajes todavía no está disponible porque la API de contacto está pendiente de implementación. Tus datos se conservaron en el formulario.'
        )
      );
    }

    var apiConfig = SGTech.config.api;
    var url = http.buildUrl(apiConfig.baseUrl, apiConfig.endpoints.contactos);

    var requestBody = {
      nombre: payload.nombre,
      empresa: payload.empresa || null,
      correo: payload.correo,
      servicioSlug: payload.servicio,
      mensaje: payload.mensaje
    };

    return http.requestJson(url, {
      method: 'POST',
      body: requestBody
    });
  }

  SGTech.services.contacto = Object.freeze({
    isApiReady: isApiReady,
    enviarConsulta: enviarConsulta
  });
})(window);
