export const DESKTOP_WINDOW = { width: 1280, height: 720 };
const PORTRAIT_WIDTH = 656;

export type PortraitForm = 'none' | { minHeight: number } | { height: number };
export interface CanvasLayout {
  portrait: boolean;
  height: number;
  width: number;
  scale: number;
}

/** One uniform scale. Portrait review rooms fill the window down to their content minimum.
 * The portrait editor always takes its content height. */
export function canvasLayout(form: PortraitForm, { width, height: windowHeight }: typeof DESKTOP_WINDOW, caption: number): CanvasLayout {
  const height = windowHeight - 2 * caption;
  if (form !== 'none' && height > width) {
    const scale = width / PORTRAIT_WIDTH;
    return { portrait: true, width: PORTRAIT_WIDTH, scale,
      height: 'height' in form ? form.height : Math.max(form.minHeight, height / scale) };
  }
  // The centered canvas has 16px of padding on each edge. In a captioned
  // window, fit the content and 8px of each vertical margin inside the viewport.
  const visibleHeight = DESKTOP_WINDOW.height - (caption > 0 ? 2 * 8 : 0);
  return { portrait: false, ...DESKTOP_WINDOW, scale: Math.min(width / DESKTOP_WINDOW.width, height / visibleHeight) };
}
