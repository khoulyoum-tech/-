/**
 * Instantly resets viewport scroll (and any active root scroller) to top = 0
 * so newly opened pages, details, readers, and sections always start immediately
 * at the top of the screen without requiring downward scrolling.
 */
export function scrollToViewportTop(): void {
  if (typeof window === 'undefined') return;
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  } catch {
    window.scrollTo(0, 0);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      } catch {
        window.scrollTo(0, 0);
      }
      if (typeof document !== 'undefined') {
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      }
    });
  }
}
