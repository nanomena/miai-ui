import { WheelTravel, arrowMove, replayMoves, replayStops } from './replaySteps.js';

function assertEqual(actual: unknown, expected: unknown, message: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${message}: expected ${b}, got ${a}`);
}

// Stops: both ends, and the first frame of each of the viewer's turns (a run of frames counts once).
const onTurn = [false, true, true, false, false, true, false];
assertEqual(replayStops(onTurn, frame => frame), [0, 1, 5, 6], 'a run of turn frames is one stop');
assertEqual(replayStops([true, true, false], frame => frame), [0, 2], 'a turn on the first frame is the start');
assertEqual(replayStops([], () => true), [], 'no frames, no stops');

// Moves stop at the ends, as the transport's buttons are off there.
const stops = [0, 1, 5, 6];
assertEqual(replayMoves(0, 7, stops), { nextStep: 1, nextStop: 1 }, 'nothing before the first frame');
assertEqual(replayMoves(3, 7, stops), { prevStep: 2, nextStep: 4, prevStop: 1, nextStop: 5 }, 'between stops');
assertEqual(replayMoves(6, 7, stops), { prevStep: 5, prevStop: 5 }, 'nothing past the last frame');

// Arrow keys: left and right step, up and down go by stop, any other key is not theirs.
const moves = replayMoves(3, 7, stops);
assertEqual(arrowMove('ArrowLeft', moves), 2, 'left steps back');
assertEqual(arrowMove('ArrowRight', moves), 4, 'right steps on');
assertEqual(arrowMove('ArrowUp', moves), 1, 'up goes to the previous stop');
assertEqual(arrowMove('ArrowDown', moves), 5, 'down goes to the next stop');
assertEqual(arrowMove('ArrowUp', replayMoves(0, 7, stops)) === undefined, true, 'up at the start goes nowhere');
assertEqual(arrowMove('Enter', moves), null, 'other keys are not the replay\'s');

// The wheel: a notch steps at once; small deltas add up; a turn of direction starts again.
const wheel = new WheelTravel();
assertEqual(wheel.add(100), 1, 'a notch down steps on');
assertEqual(wheel.add(-100), -1, 'a notch up steps back');
assertEqual([20, 20, 20].map(d => wheel.add(d)), [0, 0, 1], 'touchpad deltas add up to a step');
assertEqual([30, -30, -30].map(d => wheel.add(d)), [0, 0, -1], 'a turn drops the distance gone the other way');
assertEqual(wheel.add(0), 0, 'a sideways scroll is not a step');

console.log('replaySteps tests passed');
