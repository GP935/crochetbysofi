const CONTACT = {
  whatsapp: '34XXXXXXXXX',
  instagram: 'crochetbysofi_handmade',
  email: 'hola@crochetbysofi.com',
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.documentElement.classList.add('js');

function contactHref(kind) {
  if (kind === 'whatsapp') return `https://wa.me/${CONTACT.whatsapp}`;
  if (kind === 'instagram') return `https://instagram.com/${CONTACT.instagram}`;
  if (kind === 'email') return `mailto:${CONTACT.email}`;
  return null;
}

function initContactLinks() {
  document.querySelectorAll('[data-contact]').forEach((a) => {
    const href = contactHref(a.dataset.contact);
    if (href) a.setAttribute('href', href);
  });
}

function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initMenu() {
  const btn = document.getElementById('btn-menu');
  const panel = document.getElementById('menu-panel');
  const backdrop = document.getElementById('menu-backdrop');
  const closeBtn = document.getElementById('btn-menu-close');
  if (!btn || !panel || !backdrop) return;

  const focusable = () => [...panel.querySelectorAll('a[href], button:not([disabled])')];

  function setOpen(open) {
    panel.hidden = !open;
    backdrop.hidden = !open;
    panel.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    if (open) {
      (closeBtn || focusable()[0])?.focus();
    } else {
      btn.focus();
    }
  }

  const isOpen = () => !panel.hidden;

  btn.addEventListener('click', () => setOpen(!isOpen()));
  closeBtn?.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));
  panel.addEventListener('click', (e) => {
    if (e.target.closest('.menu-panel__link')) {
      panel.hidden = true;
      backdrop.hidden = true;
      panel.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menú');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key !== 'Tab') return;
    const items = focusable();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
    if (e.matches && isOpen()) {
      panel.hidden = true;
      backdrop.hidden = true;
      panel.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menú');
    }
  });
}

function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  items.forEach((el) => io.observe(el));
}

function weaveThread(path, duration) {
  if (reducedMotion || !path.animate) return;
  path.animate(
    [
      { strokeDasharray: '1', strokeDashoffset: '1' },
      { strokeDasharray: '1', strokeDashoffset: '0' },
    ],
    { duration, easing: 'cubic-bezier(.45,.05,.25,1)' }
  );
}

function initLogoThread() {
  const header = document.getElementById('site-header');
  const headerPath = header?.querySelector('.logo__thread-path');
  if (headerPath) weaveThread(headerPath, 1600);

  document.querySelectorAll('.logo').forEach((logo) => {
    const path = logo.querySelector('.logo__thread-path');
    if (!path) return;
    logo.addEventListener('mouseenter', () => weaveThread(path, 900));
  });
}

function initCustomForm() {
  const form = document.getElementById('form-personalizado');
  if (!form) return;

  const fields = ['nombre', 'tipo', 'detalle'];
  const notice = document.createElement('p');
  notice.className = 'form-card__notice';
  notice.setAttribute('role', 'status');
  notice.hidden = true;
  form.appendChild(notice);

  function setError(name, show) {
    const input = form.elements[name];
    const msg = form.querySelector(`[data-error-for="${name}"]`);
    if (msg) msg.hidden = !show;
    if (input) {
      if (show) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }

  const isValid = (name) => form.elements[name].value.trim() !== '';

  fields.forEach((name) => {
    const input = form.elements[name];
    const clear = () => {
      if (isValid(name)) setError(name, false);
      notice.hidden = true;
    };
    input.addEventListener('input', clear);
    input.addEventListener('change', clear);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    notice.hidden = true;

    let firstInvalid = null;
    fields.forEach((name) => {
      const ok = isValid(name);
      setError(name, !ok);
      if (!ok && !firstInvalid) firstInvalid = form.elements[name];
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const wa = document.querySelector('a[data-contact="whatsapp"]');
    const href = wa ? wa.getAttribute('href') : contactHref('whatsapp');
    if (!href || href.includes('XXX')) {
      notice.textContent = 'Mockup: falta el número de WhatsApp.';
      notice.hidden = false;
      return;
    }

    const nombre = form.elements.nombre.value.trim();
    const tipo = form.elements.tipo.value.trim();
    const detalle = form.elements.detalle.value.trim();
    const text = `Hola Sofi, soy ${nombre}. Me gustaría un pedido a medida: ${tipo}.\n\n${detalle}`;
    const base = href.split('?')[0];
    window.open(`${base}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}

function initCarta() {
  const carta = document.querySelector('.carta');
  const sobre = carta?.querySelector('.carta-sobre');
  if (!sobre) return;

  const root = document.documentElement;
  const pista = carta.querySelector('.carta-pista');
  const btnTodos = document.getElementById('carta-todos');
  const btnRepetir = document.getElementById('carta-repetir');
  const slides = [...carta.querySelectorAll('.carta-slide')];
  const puntos = [...carta.querySelectorAll('.carta-punto')];
  const contador = carta.querySelector('.carta-n');

  const PISTA_CERRADA = 'Toca el sello o desliza para abrir';
  const PISTA_ABIERTA = 'Desliza para ver las categorías ↓';
  const VOLVER = 'carta-volver';
  const BLOQUEO_MS = 1250;

  let timer = 0;
  let intro = null;

  const isOpen = () => carta.classList.contains('carta--abierta');
  const isGrid = () => carta.classList.contains('carta--rejilla');
  const isLocked = () => root.classList.contains('carta-bloqueo');

  function release() {
    clearTimeout(timer);
    root.classList.remove('carta-bloqueo');
  }

  function stopIntroListeners() {
    intro?.abort();
    intro = null;
  }

  function showOpen() {
    stopIntroListeners();
    carta.classList.add('carta--abierta');
    sobre.setAttribute('aria-label', 'Ver las categorías');
    if (pista) pista.textContent = PISTA_ABIERTA;
  }

  function open() {
    if (isOpen() || isGrid()) return;
    showOpen();
    if (pista) pista.textContent = '';
    root.classList.add('carta-bloqueo');
    timer = setTimeout(() => {
      release();
      if (pista) pista.textContent = PISTA_ABIERTA;
    }, BLOQUEO_MS);
  }

  function close() {
    release();
    stopIntroListeners();
    carta.classList.remove('carta--abierta');
    sobre.setAttribute('aria-label', 'Abrir el sobre');
    if (pista) pista.textContent = PISTA_CERRADA;
    root.classList.add('carta-bloqueo');

    intro = new AbortController();
    const { signal } = intro;
    const menuOpen = () => document.body.classList.contains('menu-open');
    let startY = null;

    window.addEventListener('wheel', (e) => {
      if (e.deltaY > 0 && !menuOpen()) open();
    }, { passive: true, signal });

    window.addEventListener('touchstart', (e) => {
      startY = e.touches[0].clientY;
    }, { passive: true, signal });

    // iOS ignora overflow:hidden al deslizar: hay que cancelar el gesto
    window.addEventListener('touchmove', (e) => {
      if (menuOpen() || !carta.contains(e.target)) return;
      e.preventDefault();
      if (startY !== null && startY - e.touches[0].clientY > 24) open();
    }, { passive: false, signal });

    window.addEventListener('keydown', (e) => {
      if (menuOpen() || !['ArrowDown', 'PageDown', ' '].includes(e.key)) return;
      if (e.target.closest('a, button, input, textarea, select, [role="button"]')) return;
      e.preventDefault();
      open();
    }, { signal });

    // Anclas, foco o scroll restaurado sacan de la intro: no dejar la página bloqueada
    window.addEventListener('scroll', () => {
      if (window.scrollY <= 8) return;
      showOpen();
      release();
    }, { passive: true, signal });
  }

  function setGrid(on) {
    carta.classList.toggle('carta--rejilla', on);
    btnTodos?.setAttribute('aria-pressed', String(on));
    if (btnTodos) btnTodos.textContent = on ? 'Ver uno a uno' : 'Ver todos';
    if (on) {
      release();
      stopIntroListeners();
    }
  }

  const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' });

  function replay() {
    setGrid(false);
    toTop();
    close();
  }

  function goToSlide(i) {
    slides[i]?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function activate(target) {
    if (!isOpen()) {
      open();
      return;
    }
    if (isLocked()) return;
    const polaroid = target.closest('.carta-polaroid');
    goToSlide(polaroid ? Number(polaroid.dataset.cartaI) : 0);
  }

  sobre.addEventListener('click', (e) => activate(e.target));
  sobre.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) activate(e.target);
  });

  btnRepetir?.addEventListener('click', replay);
  btnTodos?.addEventListener('click', () => {
    if (isGrid()) {
      replay();
      return;
    }
    setGrid(true);
    toTop();
  });

  carta.querySelectorAll('.carta-enlace').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (a.getAttribute('href') === '#') {
        e.preventDefault();
        return;
      }
      try {
        sessionStorage.setItem(VOLVER, a.closest('.carta-slide').dataset.cartaI);
      } catch { /* almacenamiento bloqueado */ }
    });
  });

  if ('IntersectionObserver' in window) {
    const visibles = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          target.classList.toggle('is-in', isIntersecting);
          if (!isIntersecting) {
            visibles.delete(target);
            return;
          }
          visibles.add(target);
          const i = Number(target.dataset.cartaI);
          puntos.forEach((p, n) => p.classList.toggle('is-on', n === i));
          if (contador) contador.textContent = `${i + 1} de ${slides.length}`;
        });
        carta.classList.toggle('carta--viendo', visibles.size > 0);
      },
      // Solo cuenta la pantalla que cruza la franja central
      { rootMargin: '-45% 0px -45% 0px' }
    );
    slides.forEach((s) => io.observe(s));
  } else {
    slides.forEach((s) => s.classList.add('is-in'));
  }

  function takeReturnSlide() {
    try {
      const value = sessionStorage.getItem(VOLVER);
      sessionStorage.removeItem(VOLVER);
      return value;
    } catch {
      return null;
    }
  }

  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    takeReturnSlide();
    if (isOpen()) release();
  });

  const volver = takeReturnSlide();
  const anchor = window.location.hash.length > 1
    ? document.getElementById(window.location.hash.slice(1))
    : null;

  carta.classList.add('carta--lista');

  if (reducedMotion) {
    setGrid(true);
  } else if (window.location.hash.length > 1 || window.scrollY > 0 || volver !== null) {
    showOpen();
  } else {
    close();
  }

  // .carta--lista cambia el alto de la página: recolocar el destino
  const destino = anchor || (volver !== null ? slides[Number(volver)] : null);
  if (destino) {
    const recolocar = () => destino.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (document.readyState === 'complete') recolocar();
    else window.addEventListener('load', recolocar, { once: true });
  }
}

function initCatalog() {
  const list = document.querySelector('.catalog-list');
  if (!list) return;

  const items = [...list.querySelectorAll('.cat-item')];
  const pills = [...document.querySelectorAll('.catalog-pills .cat-pill')];
  const verTodo = document.getElementById('ver-todo-catalogo');
  const categorias = new Set(pills.map((p) => p.dataset.cat).filter(Boolean));

  const catFromURL = () => new URLSearchParams(window.location.search).get('cat') || '';

  function apply(cat) {
    const activa = categorias.has(cat) ? cat : '';
    items.forEach((item) => {
      item.hidden = activa !== '' && item.dataset.category !== activa;
    });
    pills.forEach((pill) => {
      const on = pill.dataset.cat === activa;
      pill.classList.toggle('is-active', on);
      if (on) pill.setAttribute('aria-current', 'true');
      else pill.removeAttribute('aria-current');
    });
    if (verTodo) verTodo.hidden = !activa;
    return activa;
  }

  function firstResult() {
    return list.querySelector('.cat-item:not([hidden])');
  }

  function select(cat) {
    const activa = apply(cat);
    const url = activa ? `catalogo.html?cat=${activa}` : 'catalogo.html';
    const actual = window.location.search + window.location.hash;
    if (actual !== (activa ? `?cat=${activa}` : '')) window.history.pushState(null, '', url);
    return activa;
  }

  const isPlainClick = (e) => !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey);

  pills.forEach((pill) => {
    pill.addEventListener('click', (e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      if (select(pill.dataset.cat)) {
        firstResult()?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  verTodo?.addEventListener('click', (e) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    select('');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  window.addEventListener('popstate', () => apply(catFromURL()));

  const inicial = apply(catFromURL());
  const id = window.location.hash.slice(1);
  const anchor = id ? document.getElementById(id) : null;
  const destino = anchor && !anchor.hidden ? anchor : (inicial ? firstResult() : null);
  if (destino) {
    // Filtrar cambia el alto de la página: aterrizar después
    const aterrizar = () => destino.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (document.readyState === 'complete') aterrizar();
    else window.addEventListener('load', aterrizar, { once: true });
  }
}

function setOrderHref(link) {
  const text = `Hola Sofi, me gustaría pedir: ${link.dataset.product}.`;
  link.setAttribute('href', `${contactHref('whatsapp')}?text=${encodeURIComponent(text)}`);
}

function initOrderLinks() {
  document.querySelectorAll('.cat-item__pedir').forEach(setOrderHref);
}

function initVariants() {
  document.querySelectorAll('.cat-item--variantes').forEach((item) => {
    const swatches = [...item.querySelectorAll('.variant-swatch')];
    const panels = [...item.querySelectorAll('.variant-panel')];
    const media = item.querySelector('[data-variant-media]');
    const pedir = item.querySelector('.cat-item__pedir');

    swatches.forEach((swatch) => {
      swatch.addEventListener('click', () => {
        swatches.forEach((s) => {
          const on = s === swatch;
          s.classList.toggle('is-active', on);
          s.setAttribute('aria-pressed', String(on));
        });
        panels.forEach((panel) => {
          panel.hidden = panel.id !== swatch.getAttribute('aria-controls');
        });
        if (media) {
          media.src = swatch.dataset.image;
          media.alt = swatch.dataset.alt;
        }
        if (pedir) {
          pedir.dataset.product = swatch.dataset.product;
          setOrderHref(pedir);
        }
      });
    });
  });
}

function init() {
  initCarta();
  initCatalog();
  initContactLinks();
  initOrderLinks();
  initVariants();
  initYear();
  initHeader();
  initMenu();
  initReveal();
  initLogoThread();
  initCustomForm();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
