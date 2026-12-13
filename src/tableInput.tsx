import React from 'react';
import { WheelTravel, arrowMove, type ReplayMoves } from './replaySteps';

/** What the table's own mouse handling leaves alone: its controls. */
const CONTROLS = 'button, a, input, select, textarea, label';

function onControl(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(CONTROLS) !== null;
}

/** A press on a scroll bar scrolls; it is not a press on the table. */
function onScrollBar(e: React.PointerEvent): boolean {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return false;
  const style = window.getComputedStyle(target);
  const scrolling = (overflow: string): boolean => overflow === 'auto' || overflow === 'scroll';
  const down = scrolling(style.overflowY) && target.scrollHeight > target.clientHeight;
  const across = scrolling(style.overflowX) && target.scrollWidth > target.clientWidth;
  return (down && e.nativeEvent.offsetX >= target.clientWidth) || (across && e.nativeEvent.offsetY >= target.clientHeight);
}

export interface HoldToPeek {
  /** True while the left button is held down on the table: the hand's result is put away. */
  peeking: boolean;
  /** The table's pointerdown handler. */
  onPointerDown: (e: React.PointerEvent) => void;
}

/** Holding the left mouse button down on the table, off its controls, puts a hand's or the game's
 * result away while it is held, to look at the table under it. Letting go anywhere, a cancelled
 * pointer and the window losing focus bring it back. Off while `enabled` is false. */
export function useHoldToPeek(enabled: boolean): HoldToPeek {
  const [peeking, setPeeking] = React.useState(false);
  React.useEffect(() => {
    const release = (): void => setPeeking(false);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('blur', release);
    };
  }, []);
  const onPointerDown = (e: React.PointerEvent): void => {
    if (enabled && e.button === 0 && !onControl(e.target) && !onScrollBar(e)) setPeeking(true);
  };
  return { peeking: enabled && peeking, onPointerDown };
}

/** The mouse and keys of a replay on `area`, as in the Riichi review: a left click on the table or the
 * wheel down goes one step on, a right click or the wheel up one step back; the arrow keys step (left,
 * right) and go by stop (up, down). Clicks on controls are their own. No listener is left while
 * `moves` is null (no replay on the table). */
export function useReplayInput(
  area: React.RefObject<HTMLElement>,
  moves: ReplayMoves | null,
  go: (step: number) => void,
): void {
  const current = React.useRef({ moves, go });
  current.current = { moves, go };
  const active = moves !== null;
  React.useEffect(() => {
    const element = area.current;
    if (!active || element === null) return undefined;
    const step = (target: number | undefined): void => {
      if (target !== undefined) current.current.go(target);
    };
    const now = (): ReplayMoves => current.current.moves ?? {};
    const onClick = (e: MouseEvent): void => {
      if (e.button !== 0 || onControl(e.target)) return;
      step(now().nextStep);
    };
    const onContextMenu = (e: MouseEvent): void => {
      if (onControl(e.target)) return;
      e.preventDefault();
      step(now().prevStep);
    };
    const wheel = new WheelTravel();
    const onWheel = (e: WheelEvent): void => {
      if (onControl(e.target) || e.deltaY === 0) return;
      e.preventDefault();
      const way = wheel.add(e.deltaY);
      if (way !== 0) step(way > 0 ? now().nextStep : now().prevStep);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest('input, select, textarea, [contenteditable]') !== null) return;
      const target = arrowMove(e.key, now());
      if (target === null) return;
      e.preventDefault();
      step(target);
    };
    element.addEventListener('click', onClick);
    element.addEventListener('contextmenu', onContextMenu);
    element.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    return () => {
      element.removeEventListener('click', onClick);
      element.removeEventListener('contextmenu', onContextMenu);
      element.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
    };
  }, [area, active]);
}
