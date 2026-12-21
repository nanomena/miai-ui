import { canvasLayout } from './canvasLayout.js';

const wide = canvasLayout('none', { width: 1920, height: 1080 }, 0);
if (wide.portrait || wide.width !== 1280 || wide.height !== 720 || wide.scale !== 1.5) {
  throw new Error('A wide table must keep the native 16 by 9 canvas.');
}

const tall = canvasLayout({ height: 1100 }, { width: 328, height: 600 }, 0);
if (!tall.portrait || tall.width !== 656 || tall.height !== 1100 || tall.scale !== 0.5) {
  throw new Error('A portrait editor must scale its full height from the available width.');
}
const short = canvasLayout({ height: 1100 }, { width: 328, height: 440 }, 0);
if (!short.portrait || short.width !== 656 || short.height !== 1100 || short.scale !== 0.4) {
  throw new Error('A window too short for the portrait editor must hold its whole height.');
}

const windowed = canvasLayout('none', { width: 1280, height: 720 }, 24);
if (windowed.portrait || windowed.scale !== (720 - 2 * 24) / (720 - 2 * 8)) {
  throw new Error('Reserve the caption and matching lower edge without changing the canvas.');
}
// 328 wide is half the canvas: the window's room in canvas units is twice its height less the captions.
const review = (height: number) => canvasLayout({ minHeight: 800, step: 40 }, { width: 328, height }, 24);
const least = review(398);
if (!least.portrait || least.height !== 800 || least.scale !== 350 / 800) {
  throw new Error('A window too short for the portrait review must hold its least height.');
}
const exact = review(488);
if (exact.height !== 880 || exact.scale !== 0.5) {
  throw new Error('A portrait review must grow by whole steps to the window height.');
}
// Room 890 lies between 880 and 920: a band under 880 wastes 10 in 890, a band beside 920 wastes 30 in 920.
const under = review(493);
if (under.height !== 880 || under.scale !== 0.5) {
  throw new Error('A portrait review must keep the lower step when the band under it is the smaller loss.');
}
// Room 910: a band under 880 wastes 30 in 910, a band beside 920 wastes 10 in 920.
const beside = review(503);
if (beside.height !== 920 || beside.scale !== 455 / 920) {
  throw new Error('A portrait review must take the higher step when the band beside it is the smaller loss.');
}
