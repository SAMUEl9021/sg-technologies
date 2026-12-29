(function (global) {
  'use strict';

  var SGTech = (global.SGTech = global.SGTech || {});
  SGTech.services = SGTech.services || {};

  /**
   * Crea un error estructurado y consistente para toda la capa de servicios.
   * @param {string} code
   * @param {string} message
   * @param {number} [status]
   * @param {Object} [details]
   * @returns {Error}
   */
  function createError(code, message, status, details) {
    var error = new Error(message);
    error.code = code;
    if (typeof status === 'number') {
      error.status = status;
    }
    if (details) {
      error.details = details;
    }
    return error;
  }

  /**
   * Une una URL base con una ruta relativa evitando barras duplicadas.
   * @param {string} baseUrl
   * @param {string} path
   * @returns {string}
   */
  function buildUrl(baseUrl, path) {
    var cleanBase = String(baseUrl || '').replace(/\/+$/, '');
    var cleanPath = String(path || '').replace(/^\/+/, '');
    if (!cleanBase) {
      return cleanPath;
    }
    return cleanBase + '/' + cleanPath;
  }

  /**
   * Ejecuta una petición HTTP con soporte de timeout y manejo uniforme de errores.
   * Centraliza fetch para que todos los servicios compartan la misma semántica.
   *
   * @param {string} url
   * @param {{ method?: string, headers?: Object, body?: Object, timeoutMs?: number }} [options]
   * @returns {Promise<any>}
   */
  function requestJson(url, options) {
    var opts = options || {};
    var method = opts.method || 'GET';
    var timeoutMs =
      opts.timeoutMs ||
      (SGTech.config && SGTech.config.api && SGTech.config.api.timeoutMs) ||
      10000;

    var headers = {
      Accept: 'application/json'
    };

    if (opts.headers) {
      var headerKeys = Object.keys(opts.headers);
      for (var i = 0; i < headerKeys.length; i += 1) {
        headers[headerKeys[i]] = opts.headers[headerKeys[i]];
      }
    }

    var fetchOptions = {
      method: method,
      headers: headers
    };

    if (typeof opts.body !== 'undefined') {
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
      fetchOptions.body = JSON.stringify(opts.body);
    }

    var controller =
      typeof global.AbortController === 'function' ? new global.AbortController() : null;
    var timeoutId = null;

    if (controller) {
      fetchOptions.signal = controller.signal;
      timeoutId = global.setTimeout(function () {
        controller.abort();
      }, timeoutMs);
    }

    return global
      .fetch(url, fetchOptions)
      .then(function (response) {
        if (timeoutId !== null) {
          global.clearTimeout(timeoutId);
        }

        return response
          .json()
          .catch(function () {
            return null;
          })
          .then(function (data) {
            if (!response.ok) {
              var serverMessage =
                data && data.error && data.error.message
                  ? data.error.message
                  : 'El servidor respondió con estado ' + response.status + '.';
              var serverCode =
                data && data.error && data.error.code ? data.error.code : 'HTTP_ERROR';
              throw createError(serverCode, serverMessage, response.status, data);
            }

            if (data === null) {
              throw createError(
                'INVALID_JSON',
                'La respuesta recibida no contiene un formato JSON válido.',
                response.status
              );
            }

            return data;
          });
      })
      .catch(function (error) {
        if (timeoutId !== null) {
          global.clearTimeout(timeoutId);
        }

        if (error && error.name === 'AbortError') {
          throw createError(
            'TIMEOUT',
            'La solicitud excedió el tiempo máximo de espera.'
          );
        }

        if (error && error.code) {
          throw error;
        }

        throw createError(
          'NETWORK_ERROR',
          'No fue posible completar la solicitud. Verifica la conexión o abre el proyecto desde un servidor local.'
        );
      });
  }

  SGTech.services.http = Object.freeze({
    createError: createError,
    buildUrl: buildUrl,
    requestJson: requestJson
  });
})(window);

