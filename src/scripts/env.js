export const root = document.documentElement;
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const isPaused = () => root.classList.contains('motion-paused');

const prefersDark = matchMedia('(prefers-color-scheme: dark)');
export const currentTheme = () => root.dataset.theme || (prefersDark.matches ? 'dark' : 'light');
