import css from './theme.js';

export default function injectStyles() {
  if (document.getElementById('kiosk-fonts')) return;
  const pre1 = document.createElement('link');
  pre1.rel = 'preconnect';
  pre1.href = 'https://fonts.googleapis.com';
  const pre2 = document.createElement('link');
  pre2.rel = 'preconnect';
  pre2.href = 'https://fonts.gstatic.com';
  pre2.crossOrigin = 'anonymous';
  const fonts = document.createElement('link');
  fonts.id = 'kiosk-fonts';
  fonts.rel = 'stylesheet';
  fonts.href =
    'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700&family=Caveat+Brush&display=swap';
  document.head.append(pre1, pre2, fonts);

  const style = document.createElement('style');
  style.id = 'kiosk-styles';
  style.textContent = css;
  document.head.appendChild(style);
}
