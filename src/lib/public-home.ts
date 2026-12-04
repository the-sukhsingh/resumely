import { signIn } from './auth-actions';
import { setupLandingMotion } from './landing-motion';

const landing = document.getElementById('main-content');
if (landing) setupLandingMotion(landing);

// Progressive enhancement for the signed-out, server-rendered marketing page.
// Account changes reload it into the authenticated app with a verified session.
function connectSession() {
  if (!('BroadcastChannel' in window)) return;
  const channel = new BroadcastChannel('resumely-session');
  channel.onmessage = () => window.location.reload();
  return channel;
}
let channel = connectSession();
window.addEventListener('pagehide', () => channel?.close());
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  channel = connectSession();
  document.querySelectorAll<HTMLButtonElement>('[data-home-signin]').forEach(button => {
    button.disabled = false;
    button.removeAttribute('aria-busy');
  });
  try { applyTheme(localStorage.getItem('theme')); } catch { applyTheme(null); }
});

const colorScheme = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(theme: string | null) {
  const dark = theme === 'dark' || (theme !== 'light' && colorScheme.matches);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}
window.addEventListener('storage', event => { if (event.key === 'theme') applyTheme(event.newValue); });
colorScheme.addEventListener('change', () => {
  try { applyTheme(localStorage.getItem('theme')); } catch { applyTheme(null); }
});

document.addEventListener('click', async event => {
  const target = event.target instanceof Element ? event.target.closest('button') : null;
  if (!(target instanceof HTMLButtonElement)) return;
  if (target.hasAttribute('data-home-theme')) {
    const dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* The current page can still change theme. */ }
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } else if (target.hasAttribute('data-home-target')) {
    const words = ['roles', 'teams', 'offers'];
    const next = words[(words.indexOf(target.textContent?.trim() || '') + 1) % words.length];
    target.textContent = next;
    target.setAttribute('aria-label', `${next}: show the next resume target`);
  } else if (target.hasAttribute('data-home-top')) {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  } else if (target.hasAttribute('data-home-signin')) {
    target.disabled = true;
    target.setAttribute('aria-busy', 'true');
    const error = document.getElementById('home-auth-error');
    if (error) error.hidden = true;
    try { await signIn('google'); }
    catch {
      target.disabled = false;
      target.removeAttribute('aria-busy');
      if (error) {
        error.textContent = 'Unable to start sign-in. Please try again.';
        error.hidden = false;
      }
    }
  }
});

const navbar = document.querySelector<HTMLElement>('[data-home-nav]');
const updateNavbar = () => navbar?.classList.toggle('home-nav-scrolled', window.scrollY > 15);
window.addEventListener('scroll', updateNavbar, { passive: true });
