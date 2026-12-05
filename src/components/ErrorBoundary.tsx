import { Component, type ErrorInfo, type ReactNode } from 'react'
import { tr } from '../i18n'

interface State {
  failed: boolean
}

/** Catches a crash anywhere below it and shows a calm way out instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('QuietMap crashed:', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="grid min-h-dvh place-items-center bg-ivory px-6 text-center text-forest">
        <div className="flex max-w-sm flex-col items-center gap-4" role="alert">
          <h1 className="m-0 font-serif text-2xl font-semibold">{tr('error.title')}</h1>
          <p className="m-0 text-sm text-muted">{tr('error.body')}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-12 rounded-full bg-forest px-6 text-sm font-semibold text-ivory"
          >
            {tr('error.reload')}
          </button>
        </div>
      </main>
    )
  }
}
