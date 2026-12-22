// Voor elk venster over het scherm: de focus gaat erin en blijft erin, Escape sluit het,
// en daarna staat de focus weer waar hij was. Gebruik: <div use:modal={sluit}>.
const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])';

export function modal(node: HTMLElement, onclose?: () => void) {
  const before = document.activeElement as HTMLElement | null;
  if (!node.hasAttribute('tabindex')) node.tabIndex = -1;
  node.style.outline = 'none';
  // Het venster zelf krijgt de focus (geen rand om een knop op de iPad).
  if (!node.contains(before)) node.focus({ preventScroll: true });

  function onkeydown(e: KeyboardEvent) {
    // Vensters boven op elkaar: alleen het bovenste (het laatst geopende) doet mee.
    if (stack[stack.length - 1] !== node) return;
    if (e.key === 'Escape' && onclose) {
      e.preventDefault();
      e.stopPropagation();
      onclose();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (!items.length) return e.preventDefault();
    if (at === -1 || (e.shiftKey ? at === 0 : at === items.length - 1)) {
      e.preventDefault();
      items[e.shiftKey ? items.length - 1 : 0].focus();
    }
  }
  stack.push(node);
  window.addEventListener('keydown', onkeydown, true);
  return {
    update(fn?: () => void) {
      onclose = fn;
    },
    destroy() {
      stack.splice(stack.indexOf(node), 1);
      window.removeEventListener('keydown', onkeydown, true);
      if (before?.isConnected) before.focus({ preventScroll: true });
    },
  };
}
const stack: HTMLElement[] = [];
