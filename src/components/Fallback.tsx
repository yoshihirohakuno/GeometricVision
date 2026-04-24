import type { CSSProperties } from 'react'

export function Fallback() {
  const containerStyle: CSSProperties = {
    position: 'fixed',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #050508 0%, #0a0a2a 50%, #050508 100%)',
    fontFamily: 'var(--font-primary)',
    color: 'var(--color-text)',
    padding: '20px',
    textAlign: 'center',
  }

  const iconStyle: CSSProperties = {
    fontSize: '4rem',
    marginBottom: '24px',
  }

  const titleStyle: CSSProperties = {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: 600,
    marginBottom: '12px',
  }

  const messageStyle: CSSProperties = {
    fontSize: '0.9rem',
    color: 'var(--color-text-muted)',
    maxWidth: '400px',
    lineHeight: 1.6,
  }

  return (
    <div style={containerStyle}>
      <div style={iconStyle}>⬡</div>
      <h1 style={titleStyle}>Geometric Vision</h1>
      <p style={messageStyle}>
        このブラウザではWebGLがサポートされていないため、
        一部の表現が簡易表示になっています。
        <br /><br />
        最新版のChrome、Edge、またはFirefoxを使用してください。
      </p>
    </div>
  )
}
