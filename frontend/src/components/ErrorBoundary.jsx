import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected UI error occurred.',
    };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      // Surface stack trace cleanly in development without breaking production UX
      console.error('ErrorBoundary caught render error:', error, info);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const title = this.props.title || 'Something went wrong while loading this view';
    const compact = Boolean(this.props.compact);

    return (
      <div
        role="alert"
        style={{
          minHeight: compact ? '260px' : '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: 'var(--tii-cream, #F7F3EC)',
          color: 'var(--tii-text, #30251F)',
        }}
      >
        <div
          style={{
            maxWidth: '520px',
            width: '100%',
            background: '#FFFFFF',
            border: '1px solid var(--tii-border, #E7DED3)',
            borderRadius: '16px',
            padding: '28px',
            boxShadow: '0 10px 30px rgba(56, 39, 31, 0.08)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 14px',
              borderRadius: '50%',
              background: 'var(--tii-beige, #E8D9C5)',
              color: 'var(--tii-brown-dark, #38271F)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '20px',
            }}
          >
            !
          </div>
          <h2
            style={{
              margin: '0 0 8px',
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--tii-brown-dark, #38271F)',
            }}
          >
            {title}
          </h2>
          <p
            style={{
              margin: '0 0 18px',
              fontSize: '0.94rem',
              lineHeight: 1.55,
              color: 'var(--tii-muted, #817468)',
            }}
          >
            {this.state.errorMessage}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={this.handleReset}
              style={{
                padding: '10px 18px',
                borderRadius: '10px',
                border: 'none',
                background: 'var(--tii-brown, #684632)',
                color: '#FFFFFF',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              style={{
                padding: '10px 18px',
                borderRadius: '10px',
                border: '1px solid var(--tii-border, #E7DED3)',
                background: '#FFFFFF',
                color: 'var(--tii-brown-dark, #38271F)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }
}
