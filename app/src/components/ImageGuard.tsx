import { useEffect } from 'react';

/* Makes the catalogue's photographs awkward to take.
 *
 * What this honestly is: deterrence. A browser cannot stop a screenshot -
 * the operating system takes it, the page is never asked, and a phone is
 * never asked either. WhatsApp blocks captures with a flag only a native
 * app can set (FLAG_SECURE on Android, the equivalent on iOS); a web page
 * has no such flag, and no browser offers one.
 *
 * What it can do is close every one-click route, which is how photographs
 * actually walk off a shop site - a right-click and "save image", a drag
 * onto the desktop, a long press on a phone, Ctrl+S, print to PDF - and
 * black the page out at the one moment a capture tool gives itself away:
 * when it takes the focus or hides the page. That covers Windows'
 * Win+Shift+S snip, macOS's capture overlay, the Android and iOS share and
 * app switchers, and anything that sends the tab to the background. It does
 * not cover a capture taken while the page is plainly in front - PrintScreen
 * on Windows, Cmd+Shift+3 on a Mac, the two-button press on a phone - and
 * nothing in a browser does.
 *
 * Nothing here blocks an ordinary visitor: text stays selectable, links
 * stay draggable, the veil lifts the instant the page is looked at again,
 * and no keystroke is swallowed that a shopper would use.
 */

const VEIL = 'tb-capture';

export default function ImageGuard() {
  useEffect(() => {
    const root = document.documentElement;
    let lift = 0;

    const cover = () => root.classList.add(VEIL);
    const uncover = () => {
      window.clearTimeout(lift);
      root.classList.remove(VEIL);
    };

    /* The snipping tools take the focus before they draw their own overlay,
       so covering on blur puts the page behind black before the shot. */
    const onBlur = () => cover();
    const onFocus = () => uncover();
    const onVisibility = () => (document.hidden ? cover() : uncover());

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
      /* Windows' own screenshot key, and the Mac shortcuts. The picture is
         taken by the operating system either way, so this blacks the page
         for a moment and empties the clipboard behind it - which works
         where the page has focus and the browser allows it, and quietly
         does nothing where it does not. */
      const shot = e.key === 'PrintScreen' ||
        (e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key));
      if (shot) {
        cover();
        navigator.clipboard?.writeText(' ').catch(() => {});
        lift = window.setTimeout(uncover, 1200);
      }
    };

    document.addEventListener('contextmenu', onMenu);
    document.addEventListener('dragstart', onDrag);
    document.addEventListener('touchstart', onLongPress, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('pageshow', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    /* whatever else happens, touching the page proves someone is looking
       at it, so the veil never gets stuck over a shopper */
    document.addEventListener('pointerdown', onFocus);

    return () => {
      uncover();
      document.removeEventListener('contextmenu', onMenu);
      document.removeEventListener('dragstart', onDrag);
      document.removeEventListener('touchstart', onLongPress);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('pageshow', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('pointerdown', onFocus);
    };
  }, []);

  return null;
}
