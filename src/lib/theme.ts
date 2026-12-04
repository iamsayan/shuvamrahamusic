export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'srm-theme';

/**
 * Runs in <head> before first paint so the saved (or system) theme is applied
 * without a flash. Without a saved choice it follows the OS setting live.
 */
export const themeInitScript = `(function(){try{var d=document.documentElement,k='${THEME_STORAGE_KEY}',m=window.matchMedia('(prefers-color-scheme: light)'),s=localStorage.getItem(k);d.dataset.theme=s==='light'||s==='dark'?s:m.matches?'light':'dark';m.addEventListener('change',function(e){var v=localStorage.getItem(k);if(v!=='light'&&v!=='dark')d.dataset.theme=e.matches?'light':'dark'})}catch(e){}})()`;
