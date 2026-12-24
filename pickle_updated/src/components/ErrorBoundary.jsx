import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('Application error caught by ErrorBoundary:', error, errorInfo);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            textAlign: 'center',
            backgroundColor: '#FDFBF7',
            color: '#2A2522',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '2rem',
              marginBottom: '1rem',
              color: '#8B261A',
            }}
          >
            Something went wrong
          </h1>
          <p style={{ maxWidth: '420px', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            We encountered an unexpected issue while displaying this page. Please refresh to try
            again.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#1B3B2B',
              color: '#FDFBF7',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            Reload Page
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
