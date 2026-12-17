# Miai UI

Shared typography, layout, language, themes and controls for Miai applications.
The package exports TypeScript and React source for bundlers such as Vite.
Use React 18 and load the two stylesheets in this order.

```tsx
import '@miai/ui/tokens.css'
import '@miai/ui/chrome.css'
import { HomeHeader, LanguageProvider } from '@miai/ui'

export function App() {
  return (
    <LanguageProvider>
      <div className="page page-home">
        <HomeHeader title="Miai" />
      </div>
    </LanguageProvider>
  )
}
```

Use `lazyComponent` for components loaded on demand and `pageImport` for other dynamic imports.
Successful imports are available immediately. A failure reaches the caller on the next animation
frame so WebKit can discard a document it is replacing during reload.

For data tables, import `@miai/ui/table.css` and use `.dash-table` on the table.
The host owns column widths and scrolling.

LanguageProvider loads the CJK face for the active language. The two theme
palettes share the same CSS roles. The game controls include CanvasFrame,
GamePaneHeader, ActionWithError, CloseButton and StepIcon. Applications own
navigation destinations, service errors, network traffic and game state.

## Development

Use Node 22 and npm. Run `npm ci`, `npm test` and `npm pack --dry-run`.
The build checks the source and emits declarations and JavaScript into dist.
The package ships source so the consumer's bundler can resolve the dynamic
font stylesheets. The font notices are under fonts. The three generated CJK
stylesheets use the pinned Fontsource dependencies.

The repository is under private release review. No npm release has been published.

### Rebuilding the fonts

Run `python fonts/build-cjk.py` after installing the pinned npm dependencies.
For the suit glyphs and card ranks install fontTools with Brotli, then run
`python fonts/build-pips.py fonts/miai-pips.woff2` and
`python fonts/build-rank.py`. The two DejaVu source subsets and their
license live under `fonts/`. The pips builder also writes an intermediate
TTF. Only the WOFF2 files and notices ship in the package.

## Desktop canvas

Wrap a desktop table in `CanvasCaption.Provider` with the reserved caption height
in CSS pixels. CanvasFrame reserves that space above and below the content.
Keep the same value when hiding the controls so the table stays in place.
Web pages use the full viewport.
