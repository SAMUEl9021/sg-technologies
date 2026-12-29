(function (global, doc) {
  'use strict';

  var SGTech = (global.SGTech = global.SGTech || {});
  SGTech.ui = SGTech.ui || {};

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /**
   * Limpia nodos hijos de forma segura.
   * @param {HTMLElement} element
   */
  function clearChildren(element) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  }

  /**
   * Muestra un error accesible en un campo individual.
   * @param {HTMLElement} field
   * @param {string} message
   */
  function showFieldError(field, message) {
    var feedback = doc.getElementById('error-' + field.id);
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
    if (feedback) {
      feedback.textContent = message;
    }
  }

  /**
   * Limpia el error de un campo individual.
   * @param {HTMLElement} field
   */
  function clearFieldError(field) {
    var feedback = doc.getElementById('error-' + field.id);
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
    if (feedback) {
      feedback.textContent = '';
    }
  }

  /**
   * Valida un campo del formulario de contacto.
   * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} field
   * @returns {boolean}
   */
  function validateField(field) {
    var value = field.value.trim();

    if (field.id === 'contacto-nombre') {
      if (!value) {
        showFieldError(field, 'Ingresa tu nombre completo.');
        return false;
      }
      if (value.length < 2) {
        showFieldError(field, 'El nombre debe tener al menos 2 caracteres.');
        return false;
      }
    }

    if (field.id === 'contacto-empresa') {
      if (value.length > 120) {
        showFieldError(field, 'El nombre de la empresa no debe superar los 120 caracteres.');
        return false;
      }
    }

    if (field.id === 'contacto-correo') {
      if (!value) {
        showFieldError(field, 'Ingresa un correo electrónico.');
        return false;
      }
      if (!EMAIL_PATTERN.test(value)) {
        showFieldError(
          field,
          'Ingresa un correo electrónico válido (ejemplo: nombre@empresa.com).'
        );
        return false;
      }
    }

    if (field.id === 'contacto-servicio') {
      if (!value) {
        showFieldError(field, 'Selecciona un servicio de interés.');
        return false;
      }
    }

    if (field.id === 'contacto-mensaje') {
      if (!value) {
        showFieldError(field, 'Describe brevemente tu consulta o proyecto.');
        return false;
      }
      if (value.length < 10) {
        showFieldError(field, 'El mensaje debe tener al menos 10 caracteres.');
        return false;
      }
    }

    clearFieldError(field);
    return true;
  }

  /**
   * Actualiza el estado de la interfaz del formulario:
   * 'vacio' | 'cargando' | 'enviando' | 'exito' | 'error'
   *
   * @param {string} state
   * @param {string} [message]
   */
  function setFormState(state, message) {
    var form = doc.getElementById('contacto-form');
    var statusBox = doc.getElementById('contacto-estado');
    var submitButton = doc.getElementById('contacto-submit');
    var submitText = doc.getElementById('contacto-submit-text');
    var spinner = doc.getElementById('contacto-spinner');

    if (!form || !statusBox || !submitButton || !submitText || !spinner) {
      return;
    }

    var isSending = state === 'enviando';
    form.setAttribute('aria-busy', isSending ? 'true' : 'false');
    submitButton.disabled = isSending;
    spinner.classList.toggle('d-none', !isSending);
    submitText.textContent = isSending ? 'Enviando mensaje...' : 'Enviar consulta';

    statusBox.className = 'sg-alert';
    statusBox.textContent = '';

    if (state === 'vacio') {
      statusBox.classList.add('d-none');
      statusBox.setAttribute('role', 'status');
      statusBox.setAttribute('aria-live', 'polite');
      return;
    }

    if (state === 'cargando') {
      statusBox.classList.add('sg-alert-info');
      statusBox.setAttribute('role', 'status');
      statusBox.setAttribute('aria-live', 'polite');
      statusBox.textContent = message || 'Cargando opciones de servicio...';
      return;
    }

    if (state === 'enviando') {
      statusBox.classList.add('sg-alert-info');
      statusBox.setAttribute('role', 'status');
      statusBox.setAttribute('aria-live', 'polite');
      statusBox.textContent = message || 'Enviando tu consulta...';
      return;
    }

    if (state === 'exito') {
      statusBox.classList.add('sg-alert-success');
      statusBox.setAttribute('role', 'status');
      statusBox.setAttribute('aria-live', 'polite');
      statusBox.textContent = message || 'Tu consulta fue enviada correctamente.';
      return;
    }

    statusBox.classList.add('sg-alert-error');
    statusBox.setAttribute('role', 'alert');
    statusBox.setAttribute('aria-live', 'assertive');
    statusBox.textContent =
      message ||
      'No fue posible completar el envío. Los datos ingresados permanecen en el formulario.';
  }

  /**
   * Pobla el selector de servicios de interés a partir del catálogo cargado.
   * Conserva el valor seleccionado si el usuario ya eligió uno.
   *
   * @param {Array<Object>} servicios
   * @param {'cargando'|'listo'|'vacio'|'error'} status
   */
  function renderServiceOptions(servicios, status) {
    var select = doc.getElementById('contacto-servicio');
    if (!select) {
      return;
    }

    var previousValue = select.value;
    clearChildren(select);

    var placeholder = doc.createElement('option');
    placeholder.value = '';

    if (status === 'cargando') {
      placeholder.textContent = 'Cargando servicios disponibles...';
      select.appendChild(placeholder);
      select.disabled = true;
      return;
    }

    if (status === 'error') {
      placeholder.textContent = 'No fue posible cargar los servicios';
      select.appendChild(placeholder);
      select.disabled = true;
      return;
    }

    if (!Array.isArray(servicios) || servicios.length === 0) {
      placeholder.textContent = 'No hay servicios disponibles por el momento';
      select.appendChild(placeholder);
      select.disabled = true;
      return;
    }

    placeholder.textContent = 'Selecciona un servicio de interés';
    select.appendChild(placeholder);
    select.disabled = false;

    for (var i = 0; i < servicios.length; i += 1) {
      var option = doc.createElement('option');
      option.value = servicios[i].slug;
      option.textContent = servicios[i].nombre;
      select.appendChild(option);
    }

    if (previousValue) {
      select.value = previousValue;
    }
  }

  /**
   * Selecciona un servicio por su slug en el formulario y enfoca el primer campo pendiente.
   * @param {string} slug
   */
  function selectService(slug) {
    var select = doc.getElementById('contacto-servicio');
    if (select && slug) {
      select.value = slug;
      clearFieldError(select);
    }

    var nombreField = doc.getElementById('contacto-nombre');
    var mensajeField = doc.getElementById('contacto-mensaje');
    var targetField = nombreField && !nombreField.value.trim() ? nombreField : mensajeField;

    if (targetField) {
      global.setTimeout(function () {
        targetField.focus({ preventScroll: true });
      }, 320);
    }
  }

  /**
   * Actualiza el indicador visible del estado del servicio de envío.
   */
  function syncApiAvailabilityNotice() {
    var badge = doc.getElementById('contacto-api-badge');
    var copy = doc.getElementById('contacto-api-copy');
    var isReady =
      SGTech.services &&
      SGTech.services.contacto &&
      SGTech.services.contacto.isApiReady();

    if (badge) {
      badge.className = isReady ? 'sg-badge-active' : 'sg-badge-pending';
      badge.textContent = isReady ? 'Envío activo' : 'Envío no disponible';
    }

    if (copy) {
      copy.textContent = isReady
        ? 'El servicio de contacto se encuentra conectado. Al enviar el formulario recibirás confirmación en pantalla.'
        : 'El envío directo aún no está disponible porque la API y la base de datos están pendientes de implementación. Puedes probar la validación y selección de servicios; tus datos nunca se descartan ante un error.';
    }
  }

  /**
   * Inicializa los eventos de validación y envío del formulario de contacto.
   */
  function init() {
    var form = doc.getElementById('contacto-form');
    if (!form) {
      return;
    }

    syncApiAvailabilityNotice();
    setFormState('vacio');

    var fields = [
      doc.getElementById('contacto-nombre'),
      doc.getElementById('contacto-empresa'),
      doc.getElementById('contacto-correo'),
      doc.getElementById('contacto-servicio'),
      doc.getElementById('contacto-mensaje')
    ].filter(Boolean);

    for (var i = 0; i < fields.length; i += 1) {
      var eventName = fields[i].tagName === 'SELECT' ? 'change' : 'input';
      fields[i].addEventListener(eventName, function (event) {
        if (event.target.classList.contains('is-invalid')) {
          validateField(event.target);
        }
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var firstInvalid = null;
      var allValid = true;

      for (var j = 0; j < fields.length; j += 1) {
        var valid = validateField(fields[j]);
        if (!valid) {
          allValid = false;
          if (!firstInvalid) {
            firstInvalid = fields[j];
          }
        }
      }

      if (!allValid) {
        setFormState(
          'error',
          'Revisa los campos obligatorios marcados antes de continuar. Tus datos se conservaron.'
        );
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      var payload = {
        nombre: doc.getElementById('contacto-nombre').value.trim(),
        empresa: doc.getElementById('contacto-empresa').value.trim(),
        correo: doc.getElementById('contacto-correo').value.trim(),
        servicio: doc.getElementById('contacto-servicio').value.trim(),
        mensaje: doc.getElementById('contacto-mensaje').value.trim()
      };

      if (!SGTech.services || !SGTech.services.contacto) {
        setFormState(
          'error',
          'El servicio de contacto no está disponible en este momento. Tus datos se conservaron.'
        );
        return;
      }

      setFormState('enviando', 'Procesando solicitud de contacto...');

      SGTech.services.contacto
        .enviarConsulta(payload)
        .then(function () {
          setFormState(
            'exito',
            'Tu consulta fue enviada correctamente. Pronto nos pondremos en contacto.'
          );
          form.reset();
        })
        .catch(function (error) {
          // No se llama a form.reset(): los datos ingresados se conservan ante cualquier error.
          var message =
            error && error.message
              ? error.message
              : 'No fue posible enviar tu consulta. Tus datos se conservaron en el formulario.';
          setFormState('error', message);
        });
    });
  }

  SGTech.ui.contacto = Object.freeze({
    init: init,
    renderServiceOptions: renderServiceOptions,
    selectService: selectService,
    setFormState: setFormState
  });
})(window, document);

