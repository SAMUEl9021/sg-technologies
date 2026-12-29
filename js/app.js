(function (global, doc) {
  'use strict';

  var SGTech = (global.SGTech = global.SGTech || {});

  /**
   * Actualiza el enlace activo de la barra de navegación principal.
   * @param {string} sectionId
   */
  function setActiveNav(sectionId) {
    var links = doc.querySelectorAll('.sg-navbar .sg-nav-link[data-nav-link]');
    for (var i = 0; i < links.length; i += 1) {
      var isMatch = links[i].getAttribute('data-nav-link') === sectionId;
      links[i].classList.toggle('active', isMatch);
      if (isMatch) {
        links[i].setAttribute('aria-current', 'page');
      } else {
        links[i].removeAttribute('aria-current');
      }
    }
  }

  /**
   * Cierra el menú colapsable de Bootstrap en pantallas móviles al navegar.
   */
  function closeMobileMenu() {
    var navCollapse = doc.getElementById('sgNavMenu');
    if (!navCollapse || !navCollapse.classList.contains('show')) {
      return;
    }

    if (global.bootstrap && global.bootstrap.Collapse) {
      var instance = global.bootstrap.Collapse.getOrCreateInstance(navCollapse);
      instance.hide();
    } else {
      navCollapse.classList.remove('show');
    }
  }

  /**
   * Configura la navegación entre secciones y la detección visual de sección activa.
   */
  function initNavigation() {
    var navLinks = doc.querySelectorAll('[data-nav-link]');
    for (var i = 0; i < navLinks.length; i += 1) {
      navLinks[i].addEventListener('click', function (event) {
        var sectionId = event.currentTarget.getAttribute('data-nav-link');
        if (sectionId) {
          setActiveNav(sectionId);
        }
        closeMobileMenu();
      });
    }

    var sections = doc.querySelectorAll('main section[id]');
    if (!sections.length || typeof global.IntersectionObserver !== 'function') {
      return;
    }

    var observer = new global.IntersectionObserver(
      function (entries) {
        for (var j = 0; j < entries.length; j += 1) {
          if (entries[j].isIntersecting) {
            setActiveNav(entries[j].target.id);
            break;
          }
        }
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
      }
    );

    for (var k = 0; k < sections.length; k += 1) {
      observer.observe(sections[k]);
    }
  }

  /**
   * Coordina la selección de un servicio desde su tarjeta hacia el formulario de contacto.
   * @param {Object} servicio
   */
  function handleServiceSelected(servicio) {
    if (SGTech.ui && SGTech.ui.contacto && servicio) {
      SGTech.ui.contacto.selectService(servicio.slug);
    }

    var contactSection = doc.getElementById('contacto');
    if (contactSection) {
      setActiveNav('contacto');
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /**
   * Carga el catálogo desde servicios.service.js y actualiza tarjetas + selector de contacto.
   * @returns {Promise<void>}
   */
  function loadCatalogo() {
    var serviciosService = SGTech.services && SGTech.services.servicios;
    var serviciosUi = SGTech.ui && SGTech.ui.servicios;
    var contactoUi = SGTech.ui && SGTech.ui.contacto;

    if (!serviciosService || !serviciosUi) {
      return Promise.resolve();
    }

    serviciosUi.setState('cargando');
    if (contactoUi) {
      contactoUi.renderServiceOptions([], 'cargando');
    }

    return serviciosService
      .obtenerServicios()
      .then(function (servicios) {
        serviciosUi.render(servicios, handleServiceSelected);
        if (contactoUi) {
          var status = servicios.length > 0 ? 'listo' : 'vacio';
          contactoUi.renderServiceOptions(servicios, status);
        }
      })
      .catch(function (error) {
        var message =
          error && error.message
            ? error.message
            : 'No fue posible cargar el catálogo de servicios.';

        serviciosUi.setState('error', {
          message: message,
          onRetry: loadCatalogo
        });

        if (contactoUi) {
          contactoUi.renderServiceOptions([], 'error');
        }
      });
  }

  /**
   * Mantiene actualizado el año del pie de página.
   */
  function initFooterYear() {
    var yearEl = doc.getElementById('sg-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /**
   * Punto de entrada principal de la aplicación.
   */
  function init() {
    initNavigation();
    if (SGTech.ui && SGTech.ui.contacto) {
      SGTech.ui.contacto.init();
    }
    loadCatalogo();
    initFooterYear();
  }

  SGTech.app = Object.freeze({
    init: init,
    reloadServicios: loadCatalogo,
    setActiveNav: setActiveNav
  });

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
