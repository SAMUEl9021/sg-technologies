(function (global, doc) {
  'use strict';

  var SGTech = (global.SGTech = global.SGTech || {});
  SGTech.ui = SGTech.ui || {};

  var SAFE_ICON_PATTERN = /^(assets\/[a-zA-Z0-9._/-]+|https:\/\/[^\s]+)$/;

  /**
   * Formatea el número de orden visual (1 -> "01").
   * @param {number} orden
   * @returns {string}
   */
  function formatOrder(orden) {
    var num = typeof orden === 'number' && orden > 0 ? Math.floor(orden) : 0;
    return num < 10 ? '0' + num : String(num);
  }

  /**
   * Limpia de forma segura todos los nodos hijos de un contenedor.
   * @param {HTMLElement} element
   */
  function clearChildren(element) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  }

  /**
   * Construye una tarjeta de servicio exclusivamente con DOM API (sin innerHTML)
   * para prevenir inyección al renderizar datos externos de JSON o futura API.
   *
   * @param {Object} servicio
   * @param {function(Object): void} onSelect
   * @returns {HTMLElement}
   */
  function createServiceCard(servicio, onSelect) {
    var col = doc.createElement('div');
    col.className = 'col-md-6 col-lg-4';

    var article = doc.createElement('article');
    article.className = 'sg-service-card h-100';
    article.setAttribute('data-service-id', servicio.id);
    article.setAttribute('data-service-slug', servicio.slug);

    // Cabecera de tarjeta: icono + índice de orden
    var head = doc.createElement('div');
    head.className = 'sg-service-head';

    var iconWrap = doc.createElement('div');
    iconWrap.className = 'sg-service-icon';

    if (servicio.icono && SAFE_ICON_PATTERN.test(servicio.icono)) {
      var img = doc.createElement('img');
      img.src = servicio.icono;
      img.alt = '';
      img.width = 24;
      img.height = 24;
      img.setAttribute('aria-hidden', 'true');
      iconWrap.appendChild(img);
    } else {
      var fallbackMark = doc.createElement('span');
      fallbackMark.className = 'sg-service-fallback-mark';
      fallbackMark.setAttribute('aria-hidden', 'true');
      fallbackMark.textContent = formatOrder(servicio.orden);
      iconWrap.appendChild(fallbackMark);
    }

    var code = doc.createElement('span');
    code.className = 'sg-service-code';
    code.setAttribute('aria-hidden', 'true');
    code.textContent = formatOrder(servicio.orden);

    head.appendChild(iconWrap);
    head.appendChild(code);

    // Título y descripción
    var title = doc.createElement('h3');
    title.className = 'sg-service-title';
    title.textContent = servicio.nombre;

    var desc = doc.createElement('p');
    desc.className = 'sg-service-desc';
    desc.textContent = servicio.descripcion;

    article.appendChild(head);
    article.appendChild(title);
    article.appendChild(desc);

    // Etiquetas de capacidades
    if (servicio.capacidades && servicio.capacidades.length > 0) {
      var tagList = doc.createElement('ul');
      tagList.className = 'sg-tag-list list-unstyled';
      tagList.setAttribute('aria-label', 'Capacidades incluidas en ' + servicio.nombre);

      for (var i = 0; i < servicio.capacidades.length; i += 1) {
        var li = doc.createElement('li');
        li.textContent = servicio.capacidades[i];
        tagList.appendChild(li);
      }

      article.appendChild(tagList);
    }

    // Pie de tarjeta con acción de selección
    var footer = doc.createElement('div');
    footer.className = 'sg-service-footer';

    var button = doc.createElement('button');
    button.type = 'button';
    button.className = 'btn sg-btn-link';
    button.setAttribute('data-select-service', servicio.slug);
    button.textContent = 'Consultar servicio';

    var arrow = doc.createElement('span');
    arrow.className = 'sg-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = ' \u2192';
    button.appendChild(arrow);

    button.addEventListener('click', function () {
      highlightCard(servicio.slug);
      if (typeof onSelect === 'function') {
        onSelect(servicio);
      }
    });

    footer.appendChild(button);
    article.appendChild(footer);
    col.appendChild(article);

    return col;
  }

  /**
   * Resalta visualmente la tarjeta del servicio seleccionado.
   * @param {string} slug
   */
  function highlightCard(slug) {
    var grid = doc.getElementById('servicios-grid');
    if (!grid) {
      return;
    }

    var cards = grid.querySelectorAll('.sg-service-card');
    for (var i = 0; i < cards.length; i += 1) {
      var isMatch = cards[i].getAttribute('data-service-slug') === slug;
      cards[i].classList.toggle('is-highlighted', isMatch);
    }
  }

  /**
   * Muestra el estado visual de la sección de servicios:
   * 'listo' | 'cargando' | 'vacio' | 'error'
   *
   * @param {string} state
   * @param {{ message?: string, onRetry?: function(): void }} [options]
   */
  function setState(state, options) {
    var opts = options || {};
    var stateBox = doc.getElementById('servicios-estado');
    var grid = doc.getElementById('servicios-grid');
    if (!stateBox || !grid) {
      return;
    }

    clearChildren(stateBox);
    stateBox.className = 'sg-state-box';

    if (state === 'listo') {
      stateBox.classList.add('d-none');
      grid.classList.remove('d-none');
      return;
    }

    grid.classList.add('d-none');

    if (state === 'cargando') {
      stateBox.classList.add('sg-state-cargando', 'd-flex', 'align-items-center', 'gap-2');
      stateBox.setAttribute('role', 'status');
      stateBox.setAttribute('aria-live', 'polite');

      var spinner = doc.createElement('span');
      spinner.className = 'spinner-border spinner-border-sm';
      spinner.setAttribute('aria-hidden', 'true');

      var textLoading = doc.createElement('span');
      textLoading.textContent = opts.message || 'Cargando catálogo de servicios...';

      stateBox.appendChild(spinner);
      stateBox.appendChild(textLoading);
      return;
    }

    if (state === 'vacio') {
      stateBox.classList.add('sg-state-vacio');
      stateBox.setAttribute('role', 'status');
      stateBox.setAttribute('aria-live', 'polite');
      stateBox.textContent =
        opts.message || 'Actualmente no hay servicios activos disponibles para mostrar.';
      return;
    }

    stateBox.classList.add(
      'sg-state-error',
      'd-flex',
      'flex-column',
      'flex-sm-row',
      'align-items-sm-center',
      'justify-content-between',
      'gap-3'
    );
    stateBox.setAttribute('role', 'alert');
    stateBox.setAttribute('aria-live', 'assertive');

    var errorText = doc.createElement('span');
    errorText.textContent =
      opts.message || 'No fue posible cargar el catálogo de servicios en este momento.';
    stateBox.appendChild(errorText);

    if (typeof opts.onRetry === 'function') {
      var retryBtn = doc.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'btn btn-sm sg-btn-outline';
      retryBtn.textContent = 'Reintentar';
      retryBtn.addEventListener('click', opts.onRetry);
      stateBox.appendChild(retryBtn);
    }
  }

  /**
   * Renderiza la lista completa de servicios en el contenedor #servicios-grid.
   * @param {Array<Object>} servicios
   * @param {function(Object): void} onSelect
   */
  function renderServicios(servicios, onSelect) {
    var grid = doc.getElementById('servicios-grid');
    if (!grid) {
      return;
    }

    clearChildren(grid);

    if (!Array.isArray(servicios) || servicios.length === 0) {
      setState('vacio');
      return;
    }

    var fragment = doc.createDocumentFragment();
    for (var i = 0; i < servicios.length; i += 1) {
      fragment.appendChild(createServiceCard(servicios[i], onSelect));
    }

    grid.appendChild(fragment);
    setState('listo');
  }

  SGTech.ui.servicios = Object.freeze({
    setState: setState,
    render: renderServicios,
    highlightCard: highlightCard
  });
})(window, document);

