// Het huis en de straat schuiven opzij. Een gewoon muiswiel draait op en neer: dat zetten we om.
export function sideways(node: HTMLElement) {
  function onwheel(e: WheelEvent) {
    // Een trackpad (of shift + wiel) schuift zelf al opzij; ctrl + wiel is inzoomen.
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    if (node.scrollWidth <= node.clientWidth) return;
    e.preventDefault();
    node.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? node.clientWidth : 1);
  }
  node.addEventListener('wheel', onwheel, { passive: false });
  return { destroy: () => node.removeEventListener('wheel', onwheel) };
}
