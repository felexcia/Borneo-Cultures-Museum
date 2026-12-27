/* If a photo is missing, try the other common endings */
function nextPhoto(src) {
  const m = src.match(/^(.*?)(\.jpg\.jpeg|\.jpg\.png|\.jpg|\.jpeg|\.png)$/);
  const order = ['.jpg', '.jpeg', '.jpg.jpeg', '.jpg.png', '.png'];
  const i = m ? order.indexOf(m[2]) : -1;
  return i >= 0 && i < order.length - 1 ? m[1] + order[i + 1] : '';
}
document.querySelectorAll('.slides img').forEach(img => {
  const retry = () => { const n = nextPhoto(img.getAttribute('src')); if (n) img.src = n; };
  img.onerror = retry;
  if (img.complete && img.naturalWidth === 0) retry();
});

/* Accessibility panel (all pages). Settings are saved in localStorage. */
(function () {
  const root = document.documentElement, KEY = 'bcm-a11y';
  let s = { scale: 1, contrast: false, dyslexia: false, motion: false };
  try { Object.assign(s, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  s.scale = Math.min(1.5, Math.max(0.9, Number(s.scale) || 1));

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'a11y-toggle';
  btn.setAttribute('aria-label', 'Accessibility options');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'a11y-panel');
  btn.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="4" r="1.6"/><path d="M4 8l8 1.5L20 8M12 9.5V14m0 0l-4 7m4-7l4 7"/></svg>';

  const panel = document.createElement('div');
  panel.className = 'a11y-panel'; panel.id = 'a11y-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'a11y-title');
  panel.innerHTML = '<h2 id="a11y-title" tabindex="-1">Accessibility options</h2>' +
    '<p>Choose a setting to turn it on or off. Use Tab to move, Enter or Space to select, and Esc to close.</p>' +
    '<div class="a11y-row" role="group" aria-label="Text size"><button type="button" data-size="-1">Smaller text</button><button type="button" data-size="1">Larger text</button></div>' +
    [['contrast', 'High contrast'], ['dyslexia', 'Dyslexia-friendly font'], ['motion', 'Reduce animations']]
      .map(o => '<button type="button" class="a11y-opt" data-key="' + o[0] + '" data-name="' + o[1] + '"></button>').join('') +
    '<button type="button" class="a11y-opt" data-reset>Reset all settings</button><p role="status" id="a11y-status"></p>';
  document.body.append(btn, panel);

  function apply(message) {
    root.style.setProperty('--a11y-scale', s.scale);
    root.classList.toggle('a11y-big', s.scale > 1);
    ['contrast', 'dyslexia', 'motion'].forEach(k => root.classList.toggle('a11y-' + k, !!s[k]));
    panel.querySelectorAll('[data-key]').forEach(b => {
      b.setAttribute('aria-pressed', String(!!s[b.dataset.key]));
      b.textContent = b.dataset.name + (s[b.dataset.key] ? ': on' : ': off');
    });
    panel.querySelector('[data-size="-1"]').disabled = s.scale <= 0.9;
    panel.querySelector('[data-size="1"]').disabled = s.scale >= 1.5;
    if (s.dyslexia && !document.getElementById('a11y-font')) {
      const l = document.createElement('link');
      l.id = 'a11y-font'; l.rel = 'stylesheet';
      l.href = 'https://cdn.jsdelivr.net/npm/@fontsource/opendyslexic@5.3.1/400.css';
      document.head.append(l);
    }
    if (s.motion) document.querySelectorAll('video[autoplay]').forEach(v => { v.autoplay = false; v.pause(); });
    if (message) {
      panel.querySelector('#a11y-status').textContent = message;
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    }
  }
  function setOpen(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    (open ? panel.querySelector('h2') : btn).focus();
  }
  btn.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
  panel.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.size) {
      s.scale = Math.round((s.scale + 0.1 * b.dataset.size) * 10) / 10;
      apply('Text size ' + Math.round(s.scale * 100) + '%');
    } else if (b.dataset.key) {
      const k = b.dataset.key; s[k] = !s[k];
      if (k === 'motion' && !s[k]) document.querySelectorAll('#hero-video').forEach(v => v.play().catch(() => {}));
      apply(b.dataset.name + (s[k] ? ' on' : ' off'));
    } else {
      const wasStill = s.motion;
      s = { scale: 1, contrast: false, dyslexia: false, motion: false };
      if (wasStill) document.querySelectorAll('#hero-video').forEach(v => v.play().catch(() => {}));
      apply('Settings reset');
    }
  });
  apply();
})();

/* =========================================================
   Borneo Cultures Museum (BCM) – IMD318 academic project
   Vanilla JavaScript, shared by all pages.
   ---------------------------------------------------------
   EDIT PRICES HERE: BCM_CONFIG is the single central place
   for ticket prices and booking rules.
   ========================================================= */
'use strict';

const BCM_CONFIG = {
  currency: 'RM',
  /* Source: Sarawak Government service catalogue – "Admission Ticket To Museums
     In Sarawak Under Sarawak Museum Department" (sarawak.gov.my). Re-check at
     museum.sarawak.gov.my before any real use. */
  pricesSource: 'Sarawak Government service catalogue (sarawak.gov.my), Borneo Cultures Museum admission table',
  prices: {
    sarawakian:    { adult: 10, child: 0,  student: 5,  senior: 5 },
    malaysian:     { adult: 20, child: 0,  student: 5,  senior: 10 },  // Malaysian, non-Sarawakian
    international: { adult: 50, child: 20, student: 25, senior: 25 }
  },
  ageLabels: {
    adult:   'Adult (18–60 years)',
    child:   'Child (12 years and below)',
    student: 'Student (13–17 years, or student with ID)',
    senior:  'Senior citizen (61 years and above)'
  },
  basisLabels: {
    sarawakian: 'Malaysian (Sarawakian)',
    malaysian: 'Malaysian (non-Sarawakian)',
    international: 'International visitor'
  },
  categoryLabels: {
    local: 'Local Sarawakian visitor',
    other: 'Other Malaysian / international visitor',
    group: 'Group booking'
  },
  /* Group discounts are NOT confirmed on the official site (it only says group
     tickets are advisable at the counter). Group bookings are therefore
     calculated at standard individual prices. If you verify a group rate,
     set enabled:true and fill in per-person prices. */
  groupRates: {
    enabled: true,
    perPerson: { sarawakian: 8, malaysian: 16, international: 40 }
  },
  groupMinSize: 10,        // editable placeholder – 10 or more persons
  maxPerType: 50,
  maxDaysAhead: 365,
  specialDatesNote: {      // dates the official page lists separately; verify before visiting
    '2026-10-10': 'The official page lists this date (Birthday of the Governor of Sarawak) separately. Check opening status.',
    '2026-12-25': 'The official page lists Christmas Day separately. Check opening status.'
  }
};

(() => {
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.remove('no-js');

  /* ---------- Header: solid on scroll + mobile menu ---------- */
  const header = $('.site-header');
  const toggle = $('.menu-toggle');
  const nav = $('#site-nav');
  const onScroll = () => {
    if (header) header.classList.toggle('is-solid', window.scrollY > 40);
    const top = $('.to-top');
    if (top) top.classList.toggle('show', window.scrollY > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = open => {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr').textContent = open ? 'Close menu' : 'Open menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && header.classList.contains('menu-open')) { setMenu(false); toggle.focus(); }
    });
    $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
    window.matchMedia('(min-width: 901px)').addEventListener('change', () => setMenu(false));
  }

  /* ---------- Media placeholders: never show broken images ---------- */
  $$('.media img').forEach(img => {
    const fail = () => { const s = img.getAttribute('src') || ''; const next = nextPhoto(s); if (next) { img.src = next; return; } const f = img.closest('.media'); if (f) f.classList.add('is-empty'); img.remove(); };
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('loading') !== 'lazy') fail();
  });
  $$('video').forEach(v => {
    const src = v.querySelector('source');
    const missing = () => {
      const box = v.closest('.video-ph');
      if (box) { box.classList.add('is-missing'); v.remove(); } else { v.remove(); }
    };
    if (src) src.addEventListener('error', missing);
    v.addEventListener('error', missing);
  });
  $$('.video-ph').forEach(box => {
    const btn = $('.vp-play', box);
    btn.addEventListener('click', () => {
      const v = $('video', box);
      if (!v || box.classList.contains('is-missing')) return;
      box.classList.add('is-playing');
      v.controls = true;
      v.play().catch(() => box.classList.remove('is-playing'));
    });
  });

  /* ---------- Smooth anchor scrolling (offset for fixed header) ---------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const t = id && document.getElementById(id);
      if (!t) return;
      e.preventDefault();
      const y = t.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: (reduceMotion || document.documentElement.classList.contains('a11y-motion')) ? 'auto' : 'smooth' });
      t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
    });
  });

  /* ---------- Back to top ---------- */
  const topBtn = $('.to-top');
  if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: (reduceMotion || document.documentElement.classList.contains('a11y-motion')) ? 'auto' : 'smooth' }));

  /* ---------- Scroll reveal ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => io.observe(el));
  } else { reveals.forEach(el => el.classList.add('in')); }

  /* ---------- FAQ accordion ---------- */
  $$('.acc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- Exhibition filter ---------- */
  const filterBar = $('.filter-bar');
  if (filterBar) {
    const items = $$('.exh');
    const count = $('#filter-count');
    $$('.filter-btn', filterBar).forEach(btn => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        $$('.filter-btn', filterBar).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        let n = 0;
        items.forEach(it => {
          const show = f === 'all' || it.dataset.tags.split(' ').includes(f);
          it.hidden = !show;
          if (show) { n++; it.classList.remove('fade-in'); void it.offsetWidth; it.classList.add('fade-in'); }
        });
        if (count) count.textContent = n === 0 ? 'No exhibitions match this filter.' : `Showing ${n} of ${items.length} galleries.`;
      });
    });
  }

  /* ---------- Generic field validation ---------- */
  const RULES = {
    required: v => v.trim() !== '',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: v => /^[+()\d][\d\s\-()+]{5,19}$/.test(v.trim()) && (v.match(/\d/g) || []).length >= 7,
    min20: v => v.trim().length >= 20
  };
  const MESSAGES = {
    required: l => `Enter ${l}.`,
    email: () => 'Enter a valid email address, for example name@example.com.',
    phone: () => 'Enter a valid phone number with at least 7 digits, for example +60 12 345 6789.',
    min20: () => 'Write at least 20 characters so the museum can understand your enquiry.'
  };
  function validateField(input) {
    if (input.closest('[hidden]')) { clearError(input); return true; }
    const rules = (input.dataset.rule || '').split(' ').filter(Boolean);
    const label = input.dataset.label || 'this field';
    const val = input.value || '';
    for (const r of rules) {
      if (r !== 'required' && val.trim() === '') continue;     // optional unless required
      if (!RULES[r](val)) { showError(input, MESSAGES[r](label)); return false; }
    }
    clearError(input); return true;
  }
  function showError(input, msg) {
    const err = document.getElementById(input.id + '-err');
    if (err) err.textContent = msg;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', input.id + '-err');
  }
  function clearError(input) {
    const err = document.getElementById(input.id + '-err');
    if (err) err.textContent = '';
    input.removeAttribute('aria-invalid');
  }
  function liveValidate(form) {
    $$('[data-rule]', form).forEach(i => {
      i.addEventListener('blur', () => validateField(i));
      i.addEventListener('input', () => { if (i.getAttribute('aria-invalid')) validateField(i); });
    });
  }

  /* ---------- Contact form (demonstration only) ---------- */
  const cform = $('#contact-form');
  if (cform) {
    liveValidate(cform);
    cform.addEventListener('submit', e => {
      e.preventDefault();
      const fields = $$('[data-rule]', cform);
      const bad = fields.filter(f => !validateField(f));
      const out = $('#contact-result');
      if (bad.length) {
        out.hidden = false; out.className = 'result'; out.style.borderColor = '#9B2C2C';
        out.textContent = `Please fix ${bad.length} field${bad.length > 1 ? 's' : ''} marked below before sending.`;
        bad[0].focus(); return;
      }
      out.style.borderColor = ''; out.hidden = false;
      out.innerHTML = '';
      const h = document.createElement('h3'); h.textContent = 'Demonstration submission complete';
      const p = document.createElement('p');
      p.textContent = `Thank you, ${$('#c-name').value.trim()}. Your details passed validation in the browser. This is an academic demonstration: no email was sent and no message reached Borneo Cultures Museum. For real enquiries, use the official contact details on this page.`;
      out.append(h, p); cform.reset(); out.scrollIntoView({ behavior: (reduceMotion || document.documentElement.classList.contains('a11y-motion')) ? 'auto' : 'smooth', block: 'center' });
      out.setAttribute('tabindex', '-1'); out.focus({ preventScroll: true });
    });
  }

  /* =========================================================
     BOOKING DEMONSTRATION
     ========================================================= */
  const form = $('#booking-form');
  if (!form) return;

  const money = n => `${BCM_CONFIG.currency} ${n.toFixed(2)}`;
  const TYPES = ['adult', 'child', 'student', 'senior'];
  const state = {
    step: 1, category: '', nationality: '', groupType: '', groupBasis: '',
    date: '', qty: { adult: 0, child: 0, student: 0, senior: 0 }
  };
  const steps = $$('.step', form);
  const crumbs = $$('#progress li');
  const prevBtn = $('#prevBtn'), nextBtn = $('#nextBtn'), confirmBtn = $('#confirmBtn');
  const dateInput = $('#visitDate');
  const radioVal = name => { const r = $(`input[name="${name}"]:checked`, form); return r ? r.value : ''; };

  const basis = () => state.category === 'local' ? 'sarawakian'
    : state.category === 'other' ? state.nationality
    : state.category === 'group' ? state.groupBasis : '';

  function unitPrice(type) {
    const b = basis(); if (!b) return 0;
    const g = BCM_CONFIG.groupRates;
    if (state.category === 'group' && g.enabled && g.perPerson[b] != null) return Math.min(g.perPerson[b], BCM_CONFIG.prices[b][type]);
    return BCM_CONFIG.prices[b][type];
  }
  const total = () => TYPES.reduce((s, t) => s + state.qty[t] * unitPrice(t), 0);
  const persons = () => TYPES.reduce((s, t) => s + state.qty[t], 0);

  /* Date limits */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const maxD = new Date(today); maxD.setDate(maxD.getDate() + BCM_CONFIG.maxDaysAhead);
  /* After last admission (4:00 pm), today can no longer be booked */
  const LAST_ADMISSION_HOUR = 16;
  const earliest = () => { const d = new Date(today); if (new Date().getHours() >= LAST_ADMISSION_HOUR) d.setDate(d.getDate() + 1); return d; };
  dateInput.min = iso(earliest()); dateInput.max = iso(maxD);

  const fmtDate = s => {
    if (!s) return '';
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };
  const hoursFor = s => {
    const [y, m, d] = s.split('-').map(Number); const wd = new Date(y, m - 1, d).getDay();
    return (wd === 0 || wd === 6) ? '9:30 am – 4:30 pm (Saturday, Sunday and public holidays)' : '9:00 am – 4:45 pm (Monday to Friday)';
  };

  /* Sub-panels for step 1 */
  function syncSubPanels() {
    $('#sub-other').hidden = state.category !== 'other';
    $('#sub-group').hidden = state.category !== 'group';
    $('#groupNameField').hidden = state.category !== 'group';
    const gm = $('#group-min'); if (gm) gm.hidden = state.category !== 'group';
  }

  function readInputs() {
    state.category = radioVal('category');
    state.nationality = radioVal('nationality');
    state.groupBasis = radioVal('groupBasis');
    state.groupType = $('#groupType').value;
    state.date = dateInput.value;
  }

  /* Quantity rows */
  function renderQty() {
    $$('.qty-row', form).forEach(row => {
      const t = row.dataset.type, v = state.qty[t];
      $('output', row).textContent = v;
      $('[data-act="dec"]', row).disabled = v <= 0;
      $('[data-act="inc"]', row).disabled = v >= BCM_CONFIG.maxPerType;
      const p = unitPrice(t);
      $('.qty-price', row).textContent = basis() ? (p === 0 ? 'Free' : `${money(p)} each`) : 'Select category first';
    });
  }
  $$('.qty-row', form).forEach(row => {
    row.addEventListener('click', e => {
      const b = e.target.closest('button[data-act]'); if (!b) return;
      const t = row.dataset.type;
      state.qty[t] = Math.max(0, Math.min(BCM_CONFIG.maxPerType, state.qty[t] + (b.dataset.act === 'inc' ? 1 : -1)));
      $('#err-3').textContent = '';
      renderQty(); updateSummary();
    });
  });

  /* Summary panel */
  function updateSummary() {
    $('#sum-category').textContent = state.category ? BCM_CONFIG.categoryLabels[state.category] : 'Not selected';
    $('#sum-basis').textContent = basis() ? BCM_CONFIG.basisLabels[basis()] : 'Not selected';
    $('#sum-date').textContent = state.date ? fmtDate(state.date) : 'Not selected';
    const lines = $('#sum-lines'); lines.innerHTML = '';
    TYPES.filter(t => state.qty[t] > 0).forEach(t => {
      const d = document.createElement('div'); d.className = 'sum-line';
      const a = document.createElement('span'); a.textContent = `${state.qty[t]} × ${t.charAt(0).toUpperCase() + t.slice(1)}`;
      const b = document.createElement('span'); b.textContent = money(state.qty[t] * unitPrice(t));
      d.append(a, b); lines.append(d);
    });
    if (!lines.children.length) { const d = document.createElement('div'); d.className = 'sum-line'; d.textContent = 'No tickets selected yet'; lines.append(d); }
    $('#sum-total').textContent = money(total());
  }

  /* Step navigation */
  function goTo(n, silent) {
    state.step = n;
    steps.forEach(s => s.classList.toggle('active', Number(s.dataset.step) === n));
    crumbs.forEach((c, i) => {
      c.classList.toggle('current', i + 1 === n); c.classList.toggle('done', i + 1 < n);
      if (i + 1 === n) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current');
    });
    prevBtn.hidden = n === 1; nextBtn.hidden = n === 6; confirmBtn.hidden = n !== 6;
    if (n === 3) renderQty();
    if (n === 5) renderReview();
    if (silent) return;
    const h = $(`.step[data-step="${n}"] h2`, form);
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    const y = form.getBoundingClientRect().top + window.scrollY - 100;
    window.scrollTo({ top: y, behavior: (reduceMotion || document.documentElement.classList.contains('a11y-motion')) ? 'auto' : 'smooth' });
  }

  function validateStep(n) {
    readInputs();
    if (n === 1) {
      const err = $('#err-1'); err.textContent = '';
      if (!state.category) { err.textContent = 'Choose a visitor category to continue.'; return false; }
      if (state.category === 'other' && !state.nationality) { err.textContent = 'Choose whether you are Malaysian (other states) or an international visitor.'; return false; }
      if (state.category === 'group') {
        if (!state.groupType) { err.textContent = 'Select the type of group.'; $('#groupType').focus(); return false; }
        if (!state.groupBasis) { err.textContent = 'Select the pricing basis for the group (residency of most visitors).'; return false; }
      }
      return true;
    }
    if (n === 2) {
      const err = $('#visitDate-err'); err.textContent = ''; dateInput.removeAttribute('aria-invalid');
      const bad = m => { err.textContent = m; dateInput.setAttribute('aria-invalid', 'true'); dateInput.setAttribute('aria-describedby', 'visitDate-err'); return false; };
      if (!state.date) return bad('Select your planned visit date.');
      const [y, m, d] = state.date.split('-').map(Number); const dt = new Date(y, m - 1, d);
      if (isNaN(dt)) return bad('Enter a valid date.');
      if (dt < today) return bad('Choose today or a future date.');
      if (dt < earliest()) return bad('Last admission today was 4:00 pm. Choose another date.');
      if (dt > maxD) return bad(`Choose a date within the next ${BCM_CONFIG.maxDaysAhead} days.`);
      return true;
    }
    if (n === 3) {
      const err = $('#err-3'); err.textContent = '';
      const n_ = persons();
      if (n_ < 1) { err.textContent = 'Add at least one ticket to continue.'; return false; }
      if (state.category === 'group' && n_ < BCM_CONFIG.groupMinSize) {
        err.textContent = `Group bookings need at least ${BCM_CONFIG.groupMinSize} visitors in this demonstration. You have ${n_}.`; return false;
      }
      if (state.qty.child + state.qty.student > 0 && state.qty.adult + state.qty.senior === 0 && state.category !== 'group') {
        err.textContent = 'Add at least one adult or senior citizen to accompany children and students.'; return false;
      }
      return true;
    }
    if (n === 4) {
      const fields = $$('[data-rule]', $('.step[data-step="4"]', form));
      const bad = fields.filter(f => !validateField(f));
      if (bad.length) { bad[0].focus(); return false; }
      return true;
    }
    return true;
  }

  /* Review (step 5) */
  function renderReview() {
    const box = $('#review'); box.innerHTML = '';
    const block = (title, lines, goto) => {
      const d = document.createElement('div'); d.className = 'review-block';
      const l = document.createElement('div'); const h = document.createElement('h4'); h.textContent = title; l.append(h);
      lines.forEach(t => { const p = document.createElement('p'); p.textContent = t; l.append(p); });
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Edit'; b.setAttribute('aria-label', `Edit ${title}`);
      b.addEventListener('click', () => goTo(goto)); d.append(l, b); box.append(d);
    };
    const cat = [BCM_CONFIG.categoryLabels[state.category], `Pricing: ${BCM_CONFIG.basisLabels[basis()]}`];
    if (state.category === 'group') cat.push(`Group type: ${$('#groupType').selectedOptions[0].textContent}`);
    block('Visitor category', cat, 1);
    block('Visit date', [fmtDate(state.date), `Opening hours that day: ${hoursFor(state.date)}`], 2);
    block('Tickets', TYPES.filter(t => state.qty[t] > 0).map(t => `${state.qty[t]} × ${BCM_CONFIG.ageLabels[t]} – ${money(state.qty[t] * unitPrice(t))}`).concat(`Estimated total: ${money(total())}`), 3);
    const c = [];
    if (state.category === 'group') c.push(`Group / institution: ${$('#groupName').value.trim()}`);
    c.push(`Contact person: ${$('#fullName').value.trim()}`, `Email: ${$('#email').value.trim()}`, `Phone: ${$('#phone').value.trim()}`);
    const rq = $('#requests').value.trim(); if (rq) c.push(`Additional requests: ${rq}`);
    block('Contact details', c, 4);
  }

  /* Events */
  nextBtn.addEventListener('click', () => { if (validateStep(state.step)) goTo(state.step + 1); });
  prevBtn.addEventListener('click', () => goTo(Math.max(1, state.step - 1)));
  form.addEventListener('keydown', e => {      // Enter should advance, not submit early
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio') {
      e.preventDefault(); if (state.step < 6) nextBtn.click();
    }
  });
  $$('input[name="category"],input[name="nationality"],input[name="groupBasis"],#groupType', form).forEach(el =>
    el.addEventListener('change', () => { readInputs(); syncSubPanels(); $('#err-1').textContent = ''; renderQty(); updateSummary(); }));
  dateInput.addEventListener('change', () => {
    readInputs(); updateSummary();
    const info = $('#date-info'); info.textContent = '';
    if (state.date) {
      let t = `Museum hours on this day: ${hoursFor(state.date)}.`;
      if (BCM_CONFIG.specialDatesNote[state.date]) t += ' ' + BCM_CONFIG.specialDatesNote[state.date];
      info.textContent = t;
    }
  });
  liveValidate($('.step[data-step="4"]', form));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ack = $('#ack'), err = $('#err-ack'); err.textContent = '';
    if (!ack.checked) { err.textContent = 'Tick the box to confirm you understand this is a demonstration.'; ack.focus(); return; }
    showConfirmation();
  });

  function reference() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = '';
    for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return `BCM-DEMO-${state.date.replace(/-/g, '')}-${s}`;
  }
  function showConfirmation() {
    const tb = $('#conf-body'); tb.innerHTML = '';
    const row = (k, v) => { const tr = document.createElement('tr'); const th = document.createElement('th'); th.scope = 'row'; th.textContent = k; const td = document.createElement('td'); td.textContent = v; tr.append(th, td); tb.append(tr); };
    $('#conf-ref').textContent = reference();
    row('Visitor category', `${BCM_CONFIG.categoryLabels[state.category]} (${BCM_CONFIG.basisLabels[basis()]})`);
    if (state.category === 'group') row('Group', `${$('#groupName').value.trim()} – ${$('#groupType').selectedOptions[0].textContent}`);
    row('Visit date', fmtDate(state.date));
    TYPES.filter(t => state.qty[t] > 0).forEach(t => row(BCM_CONFIG.ageLabels[t], `${state.qty[t]} × ${unitPrice(t) === 0 ? 'Free' : money(unitPrice(t))} = ${money(state.qty[t] * unitPrice(t))}`));
    row('Total estimated price', money(total()));
    /* QR code: booking summary only, no personal details */
    const box = $('#conf-qr'); box.innerHTML = '';
    if (window.QRCode) {
      const text = ['BCM DEMO - NOT A REAL TICKET', 'Ref: ' + $('#conf-ref').textContent, 'Date: ' + state.date,
        ...TYPES.filter(t => state.qty[t] > 0).map(t => `${t}: ${state.qty[t]}`), 'Total: ' + money(total())].join('\n');
      new QRCode(box, { text, width: 200, height: 200, correctLevel: QRCode.CorrectLevel.L });
    } else box.textContent = 'QR code needs an internet connection.';
    row('Contact person', $('#fullName').value.trim());
    row('Email', $('#email').value.trim());
    row('Phone', $('#phone').value.trim());
    const rq = $('#requests').value.trim(); if (rq) row('Additional requests', rq);
    $('#booking-wrap').hidden = true;
    const c = $('#confirmation'); c.hidden = false;
    const h = $('h2', c); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    window.scrollTo({ top: c.getBoundingClientRect().top + window.scrollY - 100, behavior: (reduceMotion || document.documentElement.classList.contains('a11y-motion')) ? 'auto' : 'smooth' });
  }
  $('#printBtn').addEventListener('click', () => window.print());
  $('#newBooking').addEventListener('click', () => {
    form.reset(); Object.assign(state, { category: '', nationality: '', groupType: '', groupBasis: '', date: '' });
    state.qty = { adult: 0, child: 0, student: 0, senior: 0 };
    $$('[aria-invalid]', form).forEach(i => i.removeAttribute('aria-invalid'));
    $$('.error', form).forEach(e => e.textContent = ''); $('#date-info').textContent = '';
    $('#confirmation').hidden = true; $('#booking-wrap').hidden = false;
    syncSubPanels(); renderQty(); updateSummary(); goTo(1);
  });

  syncSubPanels(); renderQty(); updateSummary(); goTo(1, true);
})();
/* Give each content photo frame the same shape as its photo, so nothing is cropped */
document.querySelectorAll('.media:not(.r-fill):not(.feat .media) img').forEach(img => {
  const fit = () => { if (img.naturalWidth) img.closest('.media').style.aspectRatio = img.naturalWidth + ' / ' + img.naturalHeight; };
  img.addEventListener('load', fit);
  if (img.complete) fit();
});

/* Home page slideshow: changes every 5 seconds, with a pause button */
(function () {
  const slides = document.querySelectorAll('.slides img'), btn = document.getElementById('slide-btn');
  if (!slides.length || !btn) return;
  const root = document.documentElement;
  let i = 0, paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = () => { btn.textContent = paused ? 'Play slideshow' : 'Pause slideshow'; };
  btn.addEventListener('click', () => { paused = !paused; label(); });
  setInterval(() => {
    if (paused || root.classList.contains('a11y-motion')) return;
    slides[i].classList.remove('on');
    i = (i + 1) % slides.length;
    slides[i].classList.add('on');
  }, 5000);
  label();
})();

/* Gallery videos: save video-level-1.mp4 ... video-level-5.mp4 in the website folder and they appear automatically */
['level-1', 'love-our-rivers', 'in-harmony-with-nature', 'time-changes', 'objects-of-desire'].forEach((id, n) => {
  const box = document.querySelector('article.exh#' + id);
  if (!box) return;
  const level = n + 1, v = document.createElement('video');
  const names = ['video-level-' + level + '.mp4#t=1', 'video-level-' + level + '.mp4.mp4#t=1']; /* #t=1 shows the frame at 1 second before play */
  v.controls = true; v.playsInline = true; v.preload = 'metadata';
  v.className = 'level-video';
  v.setAttribute('aria-label', 'Level ' + level + ' gallery video');
  v.addEventListener('loadedmetadata', () => box.append(v), { once: true });
  v.addEventListener('error', () => { if (names.length) v.src = names.shift(); });
  v.src = names.shift();
});

/* Language selector (all pages), using Google Translate */
(function () {
  const btn = document.createElement('button'), box = document.createElement('div');
  btn.type = 'button'; btn.className = 'lang-toggle notranslate'; btn.textContent = '🌐 Language';
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'lang-panel');
  box.id = 'lang-panel'; box.className = 'lang-panel'; box.hidden = true;
  box.innerHTML = '<p>Choose a language (machine translation, needs internet)</p><div id="google_translate_element"></div>';
  document.body.append(btn, box);
  let loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    window.googleTranslateElementInit = () => new google.translate.TranslateElement({ pageLanguage: 'en' }, 'google_translate_element');
    const s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.onerror = () => { box.querySelector('p').textContent = 'Translation could not load. Check your internet connection.'; };
    document.body.append(s);
  }
  const setOpen = open => { box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) load(); };
  btn.addEventListener('click', () => setOpen(box.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { setOpen(false); btn.focus(); } });
  if (document.cookie.includes('googtrans=')) load();
})();
/* Live date and time (Kuching), header only, under the museum name */
(function () {
  const name = document.querySelector('.site-header .brand-name');
  if (!name) return;
  const el = document.createElement('span'); el.className = 'live-clock';
  name.appendChild(el);
  const tick = () => {
    el.textContent = new Date().toLocaleString('en-MY', { timeZone: 'Asia/Kuching', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
  };
  tick(); setInterval(tick, 1000);
})();

/* Show the Facebook page name instead of just "Facebook" */
document.querySelectorAll('a[href="https://www.facebook.com/borneoculturesmuseum"]').forEach(a => {
  a.textContent = 'Borneo Cultures Museum';
  const before = a.previousSibling;
  if (before && before.nodeType === 3) before.textContent = 'Facebook: ';
  else a.before('Facebook: ');
});