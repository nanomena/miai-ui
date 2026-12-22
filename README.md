# Miai UI

Miai UI is the React component library for [Miai](https://miai.moe/).
It provides game table layouts, shared controls, typography, themes and language selection.

## Use in a React app

Install the package from GitHub in a React 18 project.

```sh
npm install github:nanomena/miai-ui
```

The package ships TypeScript and React source for bundlers such as Vite.
Import the design tokens before the shared styles.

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

`LanguageProvider` uses the player's saved language first. Without one, a link can
suggest `?lang=en`, `?lang=zh-Hans`, `?lang=zh-Hant` or `?lang=ja`. Other values
leave browser language detection in effect. Only the picker saves a preference.

`LanguageProvider` loads the CJK face for the active language. The two theme
palettes share the same CSS roles. The game controls include `CanvasFrame`,
`GamePaneHeader`, `ActionWithError`, `CloseButton` and `StepIcon`. Applications own
navigation destinations, service errors, network traffic and game state.

## Development

Use Node 22 and npm. Run `npm ci`, `npm test` and `npm pack --dry-run`.
The build checks the source and emits declarations and JavaScript into dist.
The package ships source so the consumer's bundler can resolve the dynamic
font stylesheets. The font notices are under fonts. The three generated CJK
stylesheets use the pinned Fontsource dependencies.

### Rebuilding the fonts

Run `python fonts/build-cjk.py` after installing the pinned npm dependencies.
For the suit glyphs and card ranks install fontTools with Brotli, then run
`python fonts/build-pips.py fonts/miai-pips.woff2` and
`python fonts/build-rank.py`. The two DejaVu source subsets and their
license live under `fonts/`. The pips builder also writes an intermediate
TTF. Only the WOFF2 files and notices ship in the package.

## Desktop canvas

Wrap a desktop table in `CanvasCaption.Provider` with the reserved caption height
in CSS pixels. `CanvasFrame` reserves that space above and below the content.
Keep the same value when hiding the controls so the table stays in place.
Web pages use the full viewport.

## Licenses

Copyright © 2026 nanomena

The source code, including TypeScript, CSS and build scripts, is available under the [MIT License](LICENSE).
The original visual design is available under [CC BY 4.0](LICENSES/CC-BY-4.0.txt).
When reusing the design, credit [Miai UI by nanomena](https://github.com/nanomena/miai-ui),
link to [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and indicate any changes.

Third-party fonts and glyphs retain their own licenses.
See the notices for [Golos Text](fonts/OFL.txt), [Noto Sans](fonts/noto-LICENSE.txt)
and [DejaVu Sans](fonts/dejavu-LICENSE.txt), which supplies the card ranks and suit symbols.
