export const DESKTOP_WINDOW = { width: 1280, height: 720 };
const PORTRAIT_WIDTH = 656;

export type PortraitForm = 'none' | { minHeight: number; step: number } | { height: number };
export interface CanvasLayout {
  portrait: boolean;
  height: number;
  width: number;
  scale: number;
}

/** One uniform scale, the whole canvas inside the window. A portrait canvas is as wide as the window while the window
 * holds its height at that scale; a shorter window holds that height instead, the canvas narrower than the window.
 * `height` is a canvas of one height. `minHeight` grows from it a `step` at a time: between two counts of steps it
 * takes the one that leaves less of the window unused, a band under the lower or a band beside the higher. */
export function canvasLayout(form: PortraitForm, { width, height: windowHeight }: typeof DESKTOP_WINDOW, caption: number): CanvasLayout {
  const height = windowHeight - 2 * caption;
  if (form !== 'none' && height > width) {
    const fits = (canvas: number) => ({ portrait: true, width: PORTRAIT_WIDTH, height: canvas,
      scale: Math.min(width / PORTRAIT_WIDTH, height / canvas) });
    if ('height' in form) return fits(form.height);
    const room = height * PORTRAIT_WIDTH / width;
    if (room <= form.minHeight) return fits(form.minHeight);
    const lower = form.minHeight + Math.floor((room - form.minHeight) / form.step) * form.step;
    const upper = lower + form.step;
    return fits(1 - room / upper < 1 - lower / room ? upper : lower);
  }
  // The centered canvas has 16px of padding on each edge. In a captioned
  // window, fit the content and 8px of each vertical margin inside the viewport.
  const visibleHeight = DESKTOP_WINDOW.height - (caption > 0 ? 2 * 8 : 0);
  return { portrait: false, ...DESKTOP_WINDOW, scale: Math.min(width / DESKTOP_WINDOW.width, height / visibleHeight) };
}
