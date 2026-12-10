const CONTACT = {
  whatsapp: '34XXXXXXXXX',
  instagram: 'crochetbysofi',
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

function init() {
  initContactLinks();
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
