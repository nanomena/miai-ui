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
