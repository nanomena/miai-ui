import { pageImport } from './pageImport.js';

const frames: FrameRequestCallback[] = [];
Object.defineProperty(globalThis, 'window', {
  value: { requestAnimationFrame: (callback: FrameRequestCallback) => frames.push(callback) },
});

const module = {};
if (await pageImport(Promise.resolve(module)) !== module || frames.length) {
  throw new Error('A successful import must not wait for a frame.');
}

const failure = new Error('Unable to preload CSS');
let reported: unknown;
const pending = pageImport(Promise.reject(failure)).catch(error => { reported = error; });
await Promise.resolve();
if (reported !== undefined || frames.length !== 1) {
  throw new Error('The document must be able to draw before the failure reaches the caller.');
}
frames.shift()!(0);
await pending;
if (reported !== failure) throw new Error('A live page must receive the original import error.');
