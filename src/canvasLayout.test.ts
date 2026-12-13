import { canvasLayout } from './canvasLayout.js';

const wide = canvasLayout('none', { width: 1920, height: 1080 });
if (wide.portrait || wide.width !== 1280 || wide.height !== 720 || wide.scale !== 1.5) {
  throw new Error('A wide table must keep the native 16 by 9 canvas.');
}

const tall = canvasLayout({ height: 1100 }, { width: 328, height: 520 });
if (!tall.portrait || tall.width !== 656 || tall.height !== 1100 || tall.scale !== 0.5) {
  throw new Error('A portrait editor must scale its full height from the available width.');
}
