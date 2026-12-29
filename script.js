/* DetailLab: vanilla JS, no dependencies.
   Every feature lives in its own init function and only touches its own markup. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const formatNumber = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

  /** Gallery content. Add a photo here and it appears in the grid, filters and lightbox. */
  const GALLERY = [
    { file: 'pearl', category: 'lakier', w: 1200, h: 800, caption: 'Perłowa biel po korekcie jednoetapowej' },
    { file: 'wheel', category: 'detale', shape: 'tall', w: 900, h: 1200, caption: 'Felga i opona po dekontaminacji' },
    { file: 'side', category: 'ochrona', shape: 'wide', w: 1600, h: 890, caption: 'Pełne oklejenie folią PPF, profil' },
    { file: 'hood', category: 'lakier', w: 1200, h: 800, caption: 'Miedziany metalik, odbicie bez hologramów' },
    { file: 'interior', category: 'wnetrze', w: 1200, h: 900, caption: 'Skóra w kolorze koniaku po odżywieniu' },
    { file: 'ceramic', category: 'ochrona', w: 1200, h: 900, caption: 'Kropelkowanie na świeżej powłoce' },
    { file: 'top', category: 'lakier', shape: 'wide', w: 1600, h: 1000, caption: 'Karminowe coupé, widok z góry' },
    { file: 'seats', category: 'wnetrze', shape: 'tall', w: 900, h: 1200, caption: 'Jasna tapicerka po praniu i zabezpieczeniu' },
    { file: 'headlight', category: 'detale', w: 1200, h: 900, caption: 'Reflektor po renowacji i nowej warstwie UV' },
    { file: 'rear', category: 'lakier', w: 1600, h: 1066, caption: 'Grafitowy metalik, tył auta' },
    { file: 'wheel_int', category: 'wnetrze', w: 1200, h: 900, caption: 'Kokpit i kierownica po czyszczeniu' },
    { file: 'ppf', category: 'ochrona', w: 1200, h: 900, caption: 'Układanie folii na masce' },
  ];

  /* ---------- Header, mobile menu, back to top ---------- */
  function initHeader() {
    const header = $('[data-header]');
    const burger = $('[data-burger]');
    const label = $('[data-burger-label]');
    const menu = $('[data-menu]');
    const toTop = $('[data-to-top]');
    const desktop = window.matchMedia('(min-width: 62em)');
    const outside = [$('main'), $('.footer'), toTop];

    const setMenu = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Zamknij menu' : 'Otwórz menu';
      menu.classList.toggle('is-open', open);
      header.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
      outside.forEach((el) => { el.inert = open; });
    };
    const isOpen = () => burger.getAttribute('aria-expanded') === 'true';

    burger.addEventListener('click', () => setMenu(!isOpen()));
    menu.addEventListener('click', (event) => { if (event.target.closest('a') && isOpen()) setMenu(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) { setMenu(false); burger.focus(); }
    });
    desktop.addEventListener('change', () => { if (isOpen()) setMenu(false); });

    const onScroll = () => {
      header.classList.toggle('is-solid', window.scrollY > 40);
      toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Highlight the section currently crossing the middle of the screen.
    const links = new Map($$('.nav__list a').map((link) => [link.hash.slice(1), link]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        const link = links.get(target.id);
        if (!link) return;
        if (isIntersecting) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    $$('main section[id]').forEach((section) => spy.observe(section));
  }

  /* ---------- Scroll reveals ---------- */
  function initReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add('is-visible');
        observer.unobserve(target);
      });
    }, { threshold: 0.15 });
    $$('.reveal').forEach((el) => observer.observe(el));
  }

  /* ---------- Animated statistics ---------- */
  function initStats() {
    const stats = $('[data-stats]');
    if (reducedMotion.matches) return; // final values are already in the HTML

    const run = (el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      const duration = 1800;
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - (1 - progress) ** 4;
        el.textContent = formatNumber(Math.round(target * eased)) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      $$('[data-count]', stats).forEach(run);
    }, { threshold: 0.4 }).observe(stats);
  }

  /* ---------- Inspection lamp ----------
     Swirl marks have random directions, but only those lying across the light
     catch it. That is why real scratches seem to form circles around a lamp.
     The canvas repeats that rule for a few thousand scratches. */
  function initLamp() {
    const stage = $('[data-lamp-stage]');
    const canvas = $('[data-lamp-canvas]');
    const range = $('[data-lamp-range]');
    const ctx = canvas.getContext('2d');
    const LEVELS = 6;
    let width = 0;
    let height = 0;
    let scratches = [];
    let lamp = { x: 0.36, y: 0.46 };
    let target = { ...lamp };
    let touched = false;
    let visible = false;
    let frame = 0;

    // Seeded generator, so the paint looks the same after every resize.
    const createRandom = (seed) => () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = stage.clientWidth;
      height = stage.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const random = createRandom(7);
      const count = Math.min(Math.round((width * height) / 55), 16000);
      scratches = Array.from({ length: count }, () => {
        const angle = random() * Math.PI;
        const length = 8 + random() ** 2 * 46;
        return {
          x: random() * width, y: random() * height,
          dx: Math.cos(angle), dy: Math.sin(angle),
          length, bend: (random() - 0.5) * length * 0.3, strength: 0.35 + random() * 0.65,
        };
      });
      requestDraw();
    };

    const draw = () => {
      const x = lamp.x * width;
      const y = lamp.y * height;
      const edge = (range.value / 100) * width;
      const reach = Math.max(Math.min(width, height) * 0.62, 240);
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // Damaged side: scratches scatter the light into a wide haze.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, edge, height);
      ctx.clip();
      const haze = ctx.createRadialGradient(x, y, 0, x, y, reach);
      haze.addColorStop(0, 'rgba(255,240,215,.5)');
      haze.addColorStop(0.25, 'rgba(255,236,205,.17)');
      haze.addColorStop(1, 'rgba(255,236,205,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, edge, height);

      const levels = Array.from({ length: LEVELS }, () => new Path2D());
      scratches.forEach((s) => {
        if (s.x > edge + 30) return;
        const toX = s.x - x;
        const toY = s.y - y;
        const distance = Math.hypot(toX, toY);
        if (distance > reach || distance < 4) return;
        const across = Math.abs((s.dx * -toY + s.dy * toX) / distance);
        const light = across ** 14 * (1 - distance / reach) ** 1.4 * s.strength;
        if (light < 0.04) return;
        const half = s.length / 2;
        const path = levels[Math.min(Math.floor(light * LEVELS * 1.3), LEVELS - 1)];
        path.moveTo(s.x - s.dx * half, s.y - s.dy * half);
        path.quadraticCurveTo(s.x - s.dy * s.bend, s.y + s.dx * s.bend, s.x + s.dx * half, s.y + s.dy * half);
      });
      ctx.lineWidth = 0.8;
      levels.forEach((path, i) => {
        ctx.strokeStyle = `rgba(255,244,226,${0.12 + (i / LEVELS) * 0.85})`;
        ctx.stroke(path);
      });
      ctx.restore();

      // Corrected side: the same lamp is a small, sharp reflection.
      ctx.save();
      ctx.beginPath();
      ctx.rect(edge, 0, width - edge, height);
      ctx.clip();
      const gloss = ctx.createRadialGradient(x, y, 0, x, y, reach * 0.42);
      gloss.addColorStop(0, 'rgba(255,240,215,.34)');
      gloss.addColorStop(0.2, 'rgba(255,240,215,.07)');
      gloss.addColorStop(1, 'rgba(255,240,215,0)');
      ctx.fillStyle = gloss;
      ctx.fillRect(edge, 0, width - edge, height);
      ctx.restore();

      const core = ctx.createRadialGradient(x, y, 0, x, y, 26);
      core.addColorStop(0, '#fff');
      core.addColorStop(0.45, 'rgba(255,250,240,.95)');
      core.addColorStop(1, 'rgba(255,240,215,0)');
      ctx.fillStyle = core;
      ctx.fillRect(x - 26, y - 26, 52, 52);

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#c9a96e';
      ctx.fillRect(edge - 0.5, 0, 1, height);
    };

    const loop = (now) => {
      frame = 0;
      if (!touched && !reducedMotion.matches) { // slow demo sweep until first use
        target = { x: 0.38 + Math.sin(now / 2600) * 0.24, y: 0.46 + Math.cos(now / 3700) * 0.14 };
      }
      lamp.x += (target.x - lamp.x) * 0.18;
      lamp.y += (target.y - lamp.y) * 0.18;
      draw();
      const moving = Math.hypot(target.x - lamp.x, target.y - lamp.y) > 0.0008;
      if (visible && (moving || (!touched && !reducedMotion.matches))) requestDraw();
    };
    function requestDraw() { if (!frame) frame = requestAnimationFrame(loop); }

    const moveLamp = (event) => {
      const box = stage.getBoundingClientRect();
      touched = true;
      target = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
      requestDraw();
    };
    stage.addEventListener('pointermove', moveLamp);
    stage.addEventListener('pointerdown', moveLamp);
    range.addEventListener('input', requestDraw);

    new ResizeObserver(resize).observe(stage);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestDraw();
    }).observe(stage);
  }

  /* ---------- Gallery, filters, lightbox ---------- */
  function initGallery() {
    const grid = $('[data-gallery]');
    const status = $('[data-gallery-status]');
    const buttons = $$('[data-filter]');
    const lightbox = $('[data-lightbox]');
    const image = $('[data-lb-img]');
    const caption = $('[data-lb-caption]');
    const count = $('[data-lb-count]');
    let current = 0;
    let shown = GALLERY;

    const large = (item) => `assets/img/${item.file}-${item.w}.webp`;

    const items = GALLERY.map((item) => {
      const li = document.createElement('li');
      li.className = `gallery__item${item.shape ? ` gallery__item--${item.shape}` : ''}`;
      const button = document.createElement('button');
      button.type = 'button';
      const img = new Image(item.w, item.h);
      img.loading = 'lazy';
      img.decoding = 'async';
      img.sizes = item.shape === 'wide' ? '(min-width: 62em) 50vw, 100vw' : '(min-width: 62em) 25vw, 50vw';
      img.srcset = `assets/img/${item.file}-800.webp 800w, ${large(item)} ${item.w}w`;
      img.src = `assets/img/${item.file}-800.webp`;
      img.alt = '';
      const text = document.createElement('span');
      text.textContent = item.caption;
      button.append(img, text);
      button.addEventListener('click', () => open(shown.indexOf(item)));
      li.append(button);
      grid.append(li);
      return li;
    });

    const applyFilter = (filter) => {
      shown = GALLERY.filter((item) => filter === 'all' || item.category === filter);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
      items.forEach((li, i) => { li.hidden = !shown.includes(GALLERY[i]); });
      status.textContent = `Liczba zdjęć: ${shown.length}`;
    };
    buttons.forEach((button) => button.addEventListener('click', () => {
      const update = () => applyFilter(button.dataset.filter);
      if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(update);
      else update();
    }));

    const show = (index) => {
      current = (index + shown.length) % shown.length;
      const item = shown[current];
      image.width = item.w;
      image.height = item.h;
      image.src = large(item);
      image.alt = item.caption;
      caption.textContent = item.caption;
      count.textContent = `${current + 1} / ${shown.length}`;
    };
    function open(index) {
      show(index);
      lightbox.showModal(); // native dialog: focus trap, Escape and focus return
      document.body.classList.add('is-locked');
    }

    $('[data-lb-prev]').addEventListener('click', () => show(current - 1));
    $('[data-lb-next]').addEventListener('click', () => show(current + 1));
    $('[data-lb-close]').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('close', () => document.body.classList.remove('is-locked'));
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox) lightbox.close(); });
    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    });

    let touchX = null;
    lightbox.addEventListener('touchstart', (event) => {
      touchX = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    lightbox.addEventListener('touchend', (event) => {
      if (touchX === null) return;
      const delta = event.changedTouches[0].clientX - touchX;
      if (Math.abs(delta) > 50) show(current + (delta < 0 ? 1 : -1));
      touchX = null;
    });
  }

  /* ---------- Prices by car size ---------- */
  function initPricing() {
    $('[data-size]').addEventListener('change', (event) => {
      $$('[data-prices]').forEach((el) => {
        el.textContent = formatNumber(el.dataset.prices.split(',')[Number(event.target.value)]);
      });
    });
  }

  /* ---------- Booking form (no backend: submission is simulated) ---------- */
  function initBooking() {
    const form = $('[data-form]');
    const success = $('[data-success]');
    const submit = $('[data-submit]');
    const { name, email, phone, car, service, date, message } = form.elements;
    const MAX_DAYS = 120;

    const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const inDays = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return toISO(d); };
    const parseDate = (iso) => new Date(`${iso}T12:00:00`);
    date.min = inDays(1);
    date.max = inDays(MAX_DAYS);

    /** Each rule returns an error message, or an empty string when the value is fine. */
    const rules = new Map([
      [name, (v) => (v.length >= 3 && /\p{L}/u.test(v) ? '' : 'Wpisz imię i nazwisko.')],
      [email, (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Wpisz adres w formacie nazwa@domena.pl.')],
      [phone, (v) => {
        const digits = v.replace(/[\s()-]/g, '').replace(/^(\+48|0048)/, '');
        return /^\d{9}$/.test(digits) || /^\+(?!48)\d{8,14}$/.test(digits) ? '' : 'Wpisz 9 cyfr, np. 600 000 000. Numer zagraniczny zacznij od +.';
      }],
      [car, (v) => (v.length >= 2 ? '' : 'Wpisz markę i model auta.')],
      [service, (v) => (v ? '' : 'Wybierz usługę lub pakiet.')],
      [date, (v) => {
        if (!v) return 'Wybierz datę.';
        if (v < inDays(1)) return 'Najbliższy termin to jutro.';
        if (v > inDays(MAX_DAYS)) return 'Przyjmujemy zapisy do 4 miesięcy naprzód.';
        return parseDate(v).getDay() === 0 ? 'W niedzielę jest nieczynne. Wybierz inny dzień.' : '';
      }],
    ]);

    const validate = (field) => {
      const error = rules.get(field)(field.value.trim());
      field.setAttribute('aria-invalid', String(Boolean(error)));
      $(`#e-${field.name}`).textContent = error;
      return !error;
    };

    rules.forEach((_, field) => {
      field.addEventListener('blur', () => { if (field.value) validate(field); });
      field.addEventListener(field === service || field === date ? 'change' : 'input', () => {
        if (field.getAttribute('aria-invalid') === 'true') validate(field);
      });
    });

    // "Book" links across the page preselect the matching option.
    $$('[data-book]').forEach((link) => link.addEventListener('click', () => {
      if (!success.hidden) reset();
      service.value = link.dataset.book;
      validate(service);
    }));

    const showSuccess = () => {
      const day = parseDate(date.value).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      $('[data-success-text]').textContent = `Dziękujemy, ${name.value.trim().split(/\s+/)[0]}. Oddzwonimy w ciągu jednego dnia roboczego, żeby potwierdzić termin.`;
      const rows = [['Usługa', service.value], ['Auto', car.value.trim()], ['Termin', day], ['Telefon', phone.value.trim()]];
      if (message.value.trim()) rows.push(['Uwagi', message.value.trim()]);
      $('[data-success-list]').replaceChildren(...rows.map(([term, value]) => {
        const row = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = term;
        dd.textContent = value; // textContent: user input is never parsed as HTML
        row.append(dt, dd);
        return row;
      }));
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      success.scrollIntoView({ block: 'center' });
    };

    function reset() {
      form.reset();
      rules.forEach((_, field) => field.removeAttribute('aria-invalid'));
      success.hidden = true;
      form.hidden = false;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (submit.getAttribute('aria-disabled') === 'true') return;
      const invalid = [...rules.keys()].filter((field) => !validate(field));
      if (invalid.length) { invalid[0].focus(); return; }

      submit.setAttribute('aria-disabled', 'true');
      submit.textContent = 'Wysyłanie…';
      // Replace this timeout with a fetch() call to connect a real backend.
      setTimeout(() => {
        submit.removeAttribute('aria-disabled');
        submit.textContent = 'Wyślij zgłoszenie';
        showSuccess();
      }, 900);
    });
    $('[data-reset]').addEventListener('click', () => { reset(); name.focus(); });
  }

  /* ---------- FAQ accordion ---------- */
  function initAccordion() {
    const buttons = $$('[data-accordion] button');
    const set = (button, open) => {
      button.setAttribute('aria-expanded', String(open));
      button.closest('.accordion__item').classList.toggle('is-open', open);
    };
    buttons.forEach((button) => {
      set(button, button.getAttribute('aria-expanded') === 'true');
      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-expanded') !== 'true';
        buttons.forEach((other) => set(other, other === button && open));
      });
    });
  }

  $('[data-year]').textContent = new Date().getFullYear();
  [initHeader, initReveal, initStats, initLamp, initGallery, initPricing, initBooking, initAccordion].forEach((init) => init());
})();
