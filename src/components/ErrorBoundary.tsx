import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Brazilian Cloud UI error:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="auth-screen">
          <div className="auth-card">
            <div className="empty-state">
              <div className="empty-icon">
                <AlertTriangle size={28} />
              </div>
              <h3>Algo deu errado / Something went wrong</h3>
              <p>
                Recarregue a página para restaurar o painel do Brazilian Cloud.
              </p>
              <button
                type="button"
                className="button button-primary"
                onClick={() => window.location.reload()}
              >
                <RefreshCw size={16} />
                Recarregar / Reload
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
