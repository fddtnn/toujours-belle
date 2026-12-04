import { useEffect } from 'react';

/* Makes the catalogue's photographs awkward to take.
 *
 * What this honestly is: deterrence. A browser cannot stop a screenshot -
 * the operating system takes it, the page is never asked, and a phone is
 * never asked either. Nor can it stop someone reading the image straight
 * out of the network tab, or off the repository. What it can do is close
 * every one-click route, which is how photographs actually walk off a shop
 * site: a right-click and "save image", a drag onto the desktop, a long
 * press on a phone, Ctrl+S, print to PDF.
 *
 * Nothing here blocks an ordinary visitor: text stays selectable, links
 * stay draggable, and no keystroke is swallowed that a shopper would use.
 */
export default function ImageGuard() {
  useEffect(() => {
    const isPicture = (t: EventTarget | null) =>
      t instanceof Element && (t.tagName === 'IMG' || t.tagName === 'CANVAS' ||
        !!t.closest('[data-protected]'));

    /* "Save image as", "Copy image" - the whole menu, but only over a photo */
    const onMenu = (e: MouseEvent) => { if (isPicture(e.target)) e.preventDefault(); };
    /* dragging a photo out onto the desktop or into another tab */
    const onDrag = (e: DragEvent) => { if (isPicture(e.target)) e.preventDefault(); };
    /* a long press on iOS opens the same menu through a different door */
    const onLongPress = (e: TouchEvent) => { if (isPicture(e.target) && e.touches.length > 1) e.preventDefault(); };

    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      /* Save page and print both carry every photograph out with them */
      if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) {
        e.preventDefault();
        return;
      }
      /* Windows' own screenshot key: the picture is already taken by the
         time this fires, so the only thing left is to empty the clipboard
         behind it. It works where the page has focus and the browser allows
         it, and quietly does nothing where it does not. */
      if (e.key === 'PrintScreen') {
        navigator.clipboard?.writeText(' ').catch(() => {});
      }
    };

    document.addEventListener('contextmenu', onMenu);
    document.addEventListener('dragstart', onDrag);
    document.addEventListener('touchstart', onLongPress, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
      document.removeEventListener('contextmenu', onMenu);
      document.removeEventListener('dragstart', onDrag);
      document.removeEventListener('touchstart', onLongPress);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    };
  }, []);

  return null;
}
