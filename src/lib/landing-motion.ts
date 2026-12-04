/** Small shared enhancement for the HTML landing page and hydrated route. */
export function setupLandingMotion(root: HTMLElement) {
  const documentRoot = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set<Element>();
  const scenes = root.querySelectorAll<HTMLElement>('[data-motion-scene]');
  const faqs = root.querySelectorAll<HTMLDetailsElement>('#faq details');
  const running = new Map<HTMLDetailsElement, { animation: Animation; expanded: boolean }>();
  let paused = false;
  root.dataset.motionReady = '';
  try { paused = localStorage.getItem('landing-motion') === 'paused'; } catch { /* Optional preference. */ }

  const sync = () => {
    const stopped = paused || reduced.matches || document.hidden;
    documentRoot.toggleAttribute('data-motion-paused', stopped);
    scenes.forEach(scene => scene.toggleAttribute('data-in-view', !stopped && visible.has(scene)));
    root.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach(button => {
      button.setAttribute('aria-pressed', String(paused || reduced.matches));
      const label = button.querySelector('[data-motion-label]');
      if (label) label.textContent = paused || reduced.matches ? 'Animations paused' : 'Pause animations';
      button.disabled = reduced.matches;
    });
    if (stopped) running.forEach(({ animation, expanded }, details) => {
      animation.cancel();
      details.open = expanded;
      running.delete(details);
    });
  };
  const sceneObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        visible.add(entry.target);
        entry.target.setAttribute('data-motion-started', '');
      } else visible.delete(entry.target);
    });
    sync();
  }, { threshold: 0.05, rootMargin: '120px 0px' });
  // Observing a descendant of content-visibility:auto can force its skipped layout.
  // Gate observation at section boundaries, then watch individual visible scenes.
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.querySelectorAll('[data-motion-scene]').forEach(scene => {
        if (entry.isIntersecting) sceneObserver.observe(scene);
        else {
          sceneObserver.unobserve(scene);
          visible.delete(scene);
        }
      });
    });
    sync();
  }, { rootMargin: '160px 0px' });
  root.querySelectorAll('#hero, #features, #workflow, #pricing').forEach(section => sectionObserver.observe(section));

  // Retain native details semantics and no-JS behavior. Enhance only panel motion.
  faqs.forEach(details => details.removeAttribute('name'));
  function setExpanded(details: HTMLDetailsElement, expanded: boolean, animate: boolean) {
    const panel = details.querySelector<HTMLElement>('.faq-answer');
    if (!panel) return;
    details.toggleAttribute('data-instant', !animate || reduced.matches || paused);
    const previous = running.get(details);
    const from = details.open ? panel.getBoundingClientRect().height : 0;
    const opacity = details.open ? getComputedStyle(panel).opacity : '0';
    previous?.animation.cancel();
    running.delete(details);
    if (!animate || reduced.matches || paused || !panel.animate) {
      details.open = expanded;
      return;
    }
    details.open = true;
    const animation = panel.animate([
      { height: `${from}px`, opacity },
      { height: `${expanded ? panel.scrollHeight : 0}px`, opacity: expanded ? 1 : 0 },
    ], { duration: expanded ? 220 : 180, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    running.set(details, { animation, expanded });
    animation.onfinish = () => {
      details.open = expanded;
      running.delete(details);
    };
  }
  const click = (event: MouseEvent) => {
    const element = event.target instanceof Element ? event.target : null;
    if (element?.closest('[data-motion-toggle]')) {
      paused = !paused;
      try { localStorage.setItem('landing-motion', paused ? 'paused' : 'running'); } catch { /* Optional preference. */ }
      sync();
      return;
    }
    const summary = element?.closest('#faq summary');
    const details = summary?.parentElement;
    if (!(details instanceof HTMLDetailsElement)) return;
    event.preventDefault();
    const expanded = !(running.get(details)?.expanded ?? details.open);
    // Keyboard activation changes state instantly; pointer activation bridges the layout change.
    const animate = event.detail > 0;
    if (expanded) faqs.forEach(other => {
      if (other !== details && (running.get(other)?.expanded ?? other.open)) setExpanded(other, false, animate);
    });
    setExpanded(details, expanded, animate);
  };
  root.addEventListener('click', click);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
  return () => {
    sectionObserver.disconnect();
    sceneObserver.disconnect();
    running.forEach(({ animation }) => animation.cancel());
    root.removeEventListener('click', click);
    document.removeEventListener('visibilitychange', sync);
    reduced.removeEventListener('change', sync);
    faqs.forEach(details => details.setAttribute('name', 'product-questions'));
    delete documentRoot.dataset.motionPaused;
    delete root.dataset.motionReady;
  };
}
