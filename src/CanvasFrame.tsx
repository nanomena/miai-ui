import React from 'react';
import { canvasLayout, DESKTOP_WINDOW } from './canvasLayout';
import type { CanvasLayout, PortraitForm } from './canvasLayout';

export type CanvasContent = React.ReactNode | ((layout: CanvasLayout) => React.ReactNode);

/** The footprint reserves the scaled dimensions because transforms alone do not size a scroll area. */
export function ScaledCanvas(props: { layout: CanvasLayout; className: string; children: CanvasContent }): JSX.Element {
  const { layout, children } = props;
  return (
    <div className="canvas-footprint" style={{ width: layout.width * layout.scale, height: layout.height * layout.scale }}>
      <div className={props.className + (layout.portrait ? ' portrait' : '')}
        style={{ width: layout.width, height: layout.height }}>
        {typeof children === 'function' ? children(layout) : children}
      </div>
    </div>
  );
}

/** Tables fit a 1280×720 canvas. In taller windows Riichi review, branch and editor pages use
 * a 656px canvas at window width, scrolling when their content is taller than the window. */
export function CanvasFrame(props: { portrait: PortraitForm; children: CanvasContent }): JSX.Element {
  const [size, setSize] = React.useState(DESKTOP_WINDOW);
  React.useLayoutEffect(() => {
    // A desktop window may share the top of the viewport with native caption buttons.
    const { windowControlsOverlay } = navigator as Navigator & {
      windowControlsOverlay?: EventTarget & { getTitlebarAreaRect(): DOMRect };
    };
    const update = () => setSize({
      width: window.innerWidth,
      height: window.innerHeight - (windowControlsOverlay?.getTitlebarAreaRect().height ?? 0),
    });
    update();
    window.addEventListener('resize', update);
    windowControlsOverlay?.addEventListener('geometrychange', update);
    return () => {
      window.removeEventListener('resize', update);
      windowControlsOverlay?.removeEventListener('geometrychange', update);
    };
  }, []);
  const layout = canvasLayout(props.portrait, size);
  React.useLayoutEffect(() => {
    document.documentElement.style.setProperty('--canvas-scale', String(layout.scale));
  }, [layout.scale]);
  return (
    <div className={layout.portrait ? 'canvas-wrap portrait' : 'canvas-wrap'}>
      <ScaledCanvas layout={layout} className="canvas">{props.children}</ScaledCanvas>
    </div>
  );
}
