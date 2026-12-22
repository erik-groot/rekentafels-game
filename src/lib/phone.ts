/** Is dit een telefoon? Het spel is gemaakt voor een iPad of computer (iPad mini: 744 breed). */
export function isPhone(ua = navigator.userAgent, w = screen.width, h = screen.height, touch = navigator.maxTouchPoints > 0): boolean {
  return /iPhone|iPod/.test(ua) || (touch && Math.min(w, h) < 500);
}
