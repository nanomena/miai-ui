import React from 'react';

/** WebKit rejects pending imports during reload, before pagehide. Deliver a failure
 * when the document can next draw it. A replaced page never reaches that frame. */
export function pageImport<T>(pending: Promise<T>): Promise<T> {
  return pending.catch((error: unknown) => new Promise<never>((_, reject) => {
    window.requestAnimationFrame(() => reject(error));
  }));
}

export const lazyComponent: typeof React.lazy = load => React.lazy(() => pageImport(load()));
