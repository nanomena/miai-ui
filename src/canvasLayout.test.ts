import { canvasLayout } from './canvasLayout.js';

const wide = canvasLayout('none', { width: 1920, height: 1080 }, 0);
if (wide.portrait || wide.width !== 1280 || wide.height !== 720 || wide.scale !== 1.5) {
  throw new Error('A wide table must keep the native 16 by 9 canvas.');
}

const tall = canvasLayout({ height: 1100 }, { width: 328, height: 520 }, 0);
if (!tall.portrait || tall.width !== 656 || tall.height !== 1100 || tall.scale !== 0.5) {
  throw new Error('A portrait editor must scale its full height from the available width.');
}

const windowed = canvasLayout('none', { width: 1280, height: 720 }, 24);
if (windowed.portrait || windowed.scale !== (720 - 2 * 24) / (720 - 2 * 8)) {
  throw new Error('Reserve the caption and matching lower edge without changing the canvas.');
}
const narrow = canvasLayout({ minHeight: 800 }, { width: 328, height: 520 }, 24);
if (!narrow.portrait || narrow.height !== (520 - 2 * 24) / narrow.scale) {
  throw new Error('A portrait review must use the remaining window height.');
}
