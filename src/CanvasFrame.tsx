import React from 'react';
import { canvasLayout, DESKTOP_WINDOW } from './canvasLayout';
import type { CanvasLayout, PortraitForm } from './canvasLayout';

export type CanvasContent = React.ReactNode | ((layout: CanvasLayout) => React.ReactNode);

/** The footprint reserves the scaled dimensions because a transform alone takes no room in the layout. */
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

/** Space reserved at each vertical edge of the desktop window, even with its toolbar hidden. */
export const CanvasCaption = React.createContext(0);

/** Tables fit a 1280×720 canvas. In taller windows Riichi review, branch and editor pages use
 * a 656px canvas at window width, or narrower where the window is too short for its height. */
export function CanvasFrame(props: { portrait: PortraitForm; children: CanvasContent }): JSX.Element {
  const caption = React.useContext(CanvasCaption);
  const [size, setSize] = React.useState(DESKTOP_WINDOW);
  React.useLayoutEffect(() => {
    const update = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const layout = canvasLayout(props.portrait, size, caption);
  React.useLayoutEffect(() => {
    document.documentElement.style.setProperty('--canvas-scale', String(layout.scale));
  }, [layout.scale]);
  return (
    <div className={layout.portrait ? 'canvas-wrap portrait' : 'canvas-wrap'} style={{ insetBlock: caption }}>
      <ScaledCanvas layout={layout} className="canvas">{props.children}</ScaledCanvas>
    </div>
  );
}
