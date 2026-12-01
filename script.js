(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, scope = document) => scope.querySelector(s);
  const $$ = (s, scope = document) => [...scope.querySelectorAll(s)];
  const stored = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const store = (key, value) => { try { localStorage.setItem(key, value); } catch { /* optional */ } };

  // Theme: keep the original preference key, apply before paint in index.html.
  const themeButton = $('#themeToggle');
  const applyTheme = value => {
    root.dataset.theme = value;
    themeButton?.setAttribute('aria-label', `Switch to ${value === 'dark' ? 'light' : 'dark'} theme`);
    $('meta[name="theme-color"]')?.setAttribute('content', value === 'dark' ? '#101715' : '#f7f7f0');
    store('sam-portfolio-theme', value);
  };
  applyTheme(stored('sam-portfolio-theme') === 'light' ? 'light' : 'dark');
  themeButton?.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  // Accessible, persistent motion preference. OS preference always wins.
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const hoverQuery = matchMedia('(hover: hover) and (pointer: fine)');
  const motionButton = $('#motionToggle');
  let userReduce = stored('sam-portfolio-motion') === 'reduce';
  const reduced = () => userReduce || motionQuery.matches;
  function syncMotion() {
    root.classList.toggle('reduce-motion', reduced());
    motionButton?.setAttribute('aria-pressed', String(reduced()));
    if (motionButton) {
      motionButton.textContent = motionQuery.matches ? 'Motion reduced (system)' : userReduce ? 'Enable motion' : 'Reduce motion';
      motionButton.disabled = motionQuery.matches;
    }
  }
  syncMotion();
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', syncMotion);
  else motionQuery.addListener?.(syncMotion);
  motionButton?.addEventListener('click', () => { userReduce = !userReduce; store('sam-portfolio-motion', userReduce ? 'reduce' : 'default'); syncMotion(); });
  root.classList.add('motion-ready');

  // Menu and CV disclosure.
  const nav = $('#primaryNav');
  const menuButton = $('#menuToggle');
  const cv = $('.cv-dropdown');
  const closeMenu = () => {
    nav?.classList.remove('open');
    syncNav();
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  };
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav?.classList.toggle('open', open);
    syncNav();
    if (cv) cv.open = false;
  });
  $$('.primary-nav a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => {
    if (cv && !cv.contains(e.target)) cv.open = false;
    if (nav && menuButton && !nav.contains(e.target) && !menuButton.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (nav?.classList.contains('open')) { closeMenu(); menuButton?.focus(); }
    if (cv?.open) { cv.open = false; $('summary', cv)?.focus(); }
  });
  const compactNav = matchMedia('(max-width: 930px), (max-width: 1100px) and (hover: none) and (pointer: coarse)');
  const syncNav = () => {
    if (!nav) return;
    const closed = compactNav.matches && !nav.classList.contains('open');
    nav.inert = closed;
    if (closed) nav.setAttribute('aria-hidden', 'true'); else nav.removeAttribute('aria-hidden');
  };
  const resetNav = () => { closeMenu(); syncNav(); };
  if (compactNav.addEventListener) compactNav.addEventListener('change', resetNav);
  else compactNav.addListener?.(resetNav);
  syncNav();

  // Scroll progress and stable active section, batched into one animation frame.
  const progress = $('#readingProgress');
  const navLinks = $$('.primary-nav a[href^="#"]');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let pending = false;
  function updateScroll() {
    const max = root.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? Math.min(100, Math.max(0, scrollY / max * 100)) : 0}%`;
    const line = Math.min(innerHeight * .42, 250);
    let active = null;
    for (const section of sections) if (section.getBoundingClientRect().top <= line) active = section.id;
    if ($('#contact')?.getBoundingClientRect().top <= line) active = null;
    navLinks.forEach(link => {
      const current = link.getAttribute('href') === `#${active}`;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
    pending = false;
  }
  function requestScroll() { if (!pending) { pending = true; requestAnimationFrame(updateScroll); } }
  addEventListener('scroll', requestScroll, { passive: true });
  addEventListener('resize', requestScroll, { passive: true });
  addEventListener('load', requestScroll, { once: true });
  updateScroll();

  // One-time reveal on entering viewport. Content is never hidden in the base CSS.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        if (!reduced()) entry.target.classList.add('reveal-in');
        observer.unobserve(entry.target);
        entry.target.addEventListener('animationend', () => entry.target.classList.remove('reveal-in'), { once: true });
      }
    }, { threshold: .12 });
    $$('.section-heading,.bridge-top,.research-feature,.industry-feature,.recognition-grid,.about-top,.contact-grid').forEach(el => observer.observe(el));
  }

  // Small pointer-dependent tilt only on selected cards, never on touch devices.
  $$('.bridge-card,.project-card,.hero-award').forEach(card => {
    card.classList.add('tilt-card');
    let frame = 0;
    const reset = () => { cancelAnimationFrame(frame); card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); };
    card.addEventListener('pointermove', event => {
      if (reduced() || !hoverQuery.matches || event.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      const { clientX, clientY } = event;
      frame = requestAnimationFrame(() => {
        const box = card.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const x = Math.max(-1, Math.min(1, (clientX - box.left) / box.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (clientY - box.top) / box.height * 2 - 1));
        card.style.setProperty('--rx', `${(-y * 2.2).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(x * 2.2).toFixed(2)}deg`);
      });
    }, { passive: true });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
  });
  $$('.bar-spectrum,.flow-wave').forEach(group => [...group.children].forEach((el, i) => el.style.setProperty('--bar-i', i)));

  // Touch/pen feedback uses actual input type, including hybrid tablets.
  // No pointer capture or preventDefault: scrolling, zooming and native links stay native.
  if ('PointerEvent' in window) {
    root.classList.add('pointer-feedback');
    const controls = 'a[href],button:not(:disabled),summary';
    const panels = '.research-viz,.hero-trace,.industry-card,.research-small,.industry-feature';
    let press = null;
    let releaseTimer = 0;
    let releasing = null;
    const clearRelease = () => {
      clearTimeout(releaseTimer);
      if (releasing) releasing.classList.remove('touch-pressed');
      releasing = null;
    };
    const clearPress = (hold = false) => {
      if (!press) return;
      const { el, start } = press;
      press = null;
      if (hold && !reduced()) {
        releasing = el;
        releaseTimer = setTimeout(clearRelease, Math.max(0, 90 - (performance.now() - start)));
      } else el.classList.remove('touch-pressed');
    };
    const cancelFeedback = () => { clearPress(); clearRelease(); };
    document.addEventListener('pointerdown', e => {
      cancelFeedback();
      if (!e.isPrimary || (e.pointerType !== 'touch' && e.pointerType !== 'pen') || reduced()) return;
      const el = e.target.closest?.(controls) || e.target.closest?.(panels);
      if (!el || el.matches(':disabled') || el.closest('[inert]')) return;
      press = { el, id: e.pointerId, x: e.clientX, y: e.clientY, start: performance.now() };
      el.classList.add('touch-pressed');
    }, { passive: true });
    document.addEventListener('pointermove', e => {
      if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) cancelFeedback();
    }, { passive: true });
    document.addEventListener('pointerup', e => { if (press?.id === e.pointerId) clearPress(true); }, { passive: true });
    document.addEventListener('pointercancel', cancelFeedback, { passive: true });
    document.addEventListener('lostpointercapture', () => { if (press) cancelFeedback(); }, { passive: true });
    addEventListener('scroll', cancelFeedback, { passive: true, capture: true });
    addEventListener('blur', cancelFeedback);
    document.addEventListener('visibilitychange', cancelFeedback);
    motionButton?.addEventListener('click', cancelFeedback);
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', cancelFeedback);
    else motionQuery.addListener?.(cancelFeedback);
  }

  // Project filters with screen-reader result count.
  const filterButtons = $$('.project-filter');
  const projects = $$('.project-card');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button)); });
    let count = 0;
    projects.forEach(project => {
      const visible = filter === 'all' || (project.dataset.tags || '').split(' ').includes(filter);
      project.hidden = !visible;
      if (visible) count++;
    });
    if ($('#filterStatus')) $('#filterStatus').textContent = `${count} project${count === 1 ? '' : 's'} shown.`;
  }));

  // Email copy, with manual fallback for restricted browser permissions.
  const copy = $('#copyEmail');
  copy?.addEventListener('click', async () => {
    const link = $('.email-link');
    const email = link?.getAttribute('href')?.replace(/^mailto:/, '') || '';
    const message = $('#copyFeedback');
    if (!email || !message) return;
    try { await navigator.clipboard.writeText(email); message.textContent = 'Email copied.'; }
    catch {
      const range = document.createRange(); range.selectNodeContents(link);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      message.textContent = 'Select and copy the email address manually.';
    }
  });

  // Searchable native dialog. Ctrl/Cmd+K; Enter opens first result; arrows move focus.
  const dialog = $('#commandDialog');
  const commandButton = $('#commandToggle');
  const input = $('#commandInput');
  const results = $('#commandLinks');
  const commands = [
    ['Home', '#top'], ['Research · EEG & neuroscience', '#research'], ['Industry · Speech & applied AI', '#industry'],
    ['Recognition & awards', '#recognition'], ['Publications', '#publications'], ['Public projects', '#work'],
    ['Education & mentoring', '#about'], ['Contact', '#contact'],
    ['Academic CV (PDF)', 'Resumes/Seyed_Abolfazl_Mortazavi_Academic_CV.pdf'],
    ['Industry résumé (PDF)', 'Resumes/Seyed_Abolfazl_Mortazavi_Resume.pdf'],
    ['GitHub', 'https://github.com/SAMortazavi'], ['LinkedIn', 'https://www.linkedin.com/in/SAMortazavi']
  ];
  let returnFocus = null;
  function renderCommands() {
    if (!results || !input) return;
    const q = input.value.toLowerCase().trim();
    results.replaceChildren();
    const matches = commands.filter(([name]) => name.toLowerCase().includes(q));
    for (const [name, href] of matches) {
      const a = document.createElement('a'); a.href = href; a.textContent = name;
      const icon = document.createElement('span'); icon.textContent = href.startsWith('#') ? '↳' : '↗'; icon.setAttribute('aria-hidden', 'true'); a.append(icon);
      if (!href.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.addEventListener('click', () => dialog.close()); results.append(a);
    }
    if (!matches.length) { const p = document.createElement('p'); p.textContent = 'No matching destinations.'; results.append(p); }
  }
  function openCommand() {
    if (!dialog?.showModal || dialog.open || !input) return;
    returnFocus = document.activeElement; closeMenu(); if (cv) cv.open = false;
    input.value = ''; renderCommands(); dialog.showModal(); input.focus();
  }
  if (!dialog?.showModal && commandButton) commandButton.hidden = true;
  commandButton?.addEventListener('click', openCommand);
  $('#commandClose')?.addEventListener('click', () => dialog.close());
  input?.addEventListener('input', renderCommands);
  dialog?.addEventListener('close', () => { if (returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true }); });
  dialog?.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && dialog?.showModal) { e.preventDefault(); if (dialog.open) dialog.close(); else openCommand(); }
    if (!dialog?.open) return;
    const links = $$('a', results);
    if (e.key === 'Enter' && document.activeElement === input && links.length) { e.preventDefault(); links[0].click(); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && links.length) {
      e.preventDefault(); const current = links.indexOf(document.activeElement);
      if (current < 0) (e.key === 'ArrowDown' ? links[0] : links.at(-1)).focus();
      else if (current === 0 && e.key === 'ArrowUp') input.focus();
      else links[(current + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
    }
  });
  const year = $('#currentYear'); if (year) year.textContent = String(new Date().getFullYear());
})();
