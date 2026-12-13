/** Where a replay's mouse, wheel and arrow keys go from the step it shows: one step back or on, and
 * the previous or next stop (the viewer's turns, the hand's start and end). Each is undefined at an
 * end, as the transport's own buttons are off there. */
export interface ReplayMoves {
  prevStep?: number;
  nextStep?: number;
  prevStop?: number;
  nextStop?: number;
}

export function replayMoves(step: number, count: number, stops: readonly number[]): ReplayMoves {
  return {
    prevStep: step > 0 ? step - 1 : undefined,
    nextStep: step < count - 1 ? step + 1 : undefined,
    prevStop: [...stops].reverse().find(i => i < step),
    nextStop: stops.find(i => i > step),
  };
}

/** The stops of a replay of `frames`: its first and last frame, and the first frame of each run of
 * frames on which `onTurn` holds (the frame the viewer's seat was asked to move on), in order. */
export function replayStops<T>(frames: readonly T[], onTurn: (frame: T) => boolean): number[] {
  if (frames.length === 0) return [];
  const stops = new Set([0, frames.length - 1]);
  frames.forEach((frame, i) => {
    if (onTurn(frame) && (i === 0 || !onTurn(frames[i - 1]))) stops.add(i);
  });
  return [...stops].sort((a, b) => a - b);
}

/** The arrow keys of a replay: left and right step, up and down go by stop. Null for any other key. */
export function arrowMove(key: string, moves: ReplayMoves): number | undefined | null {
  if (key === 'ArrowLeft') return moves.prevStep;
  if (key === 'ArrowRight') return moves.nextStep;
  if (key === 'ArrowUp') return moves.prevStop;
  if (key === 'ArrowDown') return moves.nextStop;
  return null;
}

/** Scrolling the wheel steps a replay: a wheel notch is about 100 px, and a touchpad's small deltas add
 * up to a step at the same distance. A turn of direction starts the distance again. */
export class WheelTravel {
  private travel = 0;

  /** One wheel event's vertical delta: 1 to step on, -1 to step back, 0 while the distance builds. */
  add(deltaY: number): -1 | 0 | 1 {
    if (deltaY === 0) return 0;
    this.travel = Math.sign(this.travel) === Math.sign(deltaY) ? this.travel + deltaY : deltaY;
    if (Math.abs(this.travel) < 50) return 0;
    this.travel = 0;
    return deltaY > 0 ? 1 : -1;
  }
}
