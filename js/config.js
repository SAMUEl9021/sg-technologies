(function (global) {
  'use strict';

  var SGTech = (global.SGTech = global.SGTech || {});

  /**
   * Configuración pública del sitio corporativo de S&G Technologies.
   * Decisiones clave:
   * - dataMode = 'local' consume el catálogo desde data/servicios.json en esta etapa.
   * - Cuando el backend esté confirmado, bastará cambiar dataMode a 'api', definir
   *   api.baseUrl y activar api.status = 'ACTIVA' sin modificar la interfaz visual.
   * - Nunca almacenar credenciales, tokens privados ni consultas SQL en este archivo.
   */
  SGTech.config = Object.freeze({
    appName: 'S&G Technologies',
    locale: 'es',
    // Valores permitidos: 'local' | 'api'
    dataMode: 'local',
    localData: Object.freeze({
      serviciosUrl: 'data/servicios.json'
    }),
    api: Object.freeze({
      // URL pública base de la API (vacía mientras la integración esté PENDIENTE).
      baseUrl: '',
      // Valores esperados: 'PENDIENTE' | 'ACTIVA'
      status: 'PENDIENTE',
      timeoutMs: 10000,
      endpoints: Object.freeze({
        servicios: '/api/v1/servicios',
        servicioPorSlug: '/api/v1/servicios/:slug',
        contactos: '/api/v1/contactos'
      })
    })
  });

  SGTech.services = SGTech.services || {};
  SGTech.ui = SGTech.ui || {};
})(window);
