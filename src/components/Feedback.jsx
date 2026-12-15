function Feedback({ tone = 'info', message, onRetry }) {
  return (
    <div className={`feedback feedback--${tone}`} role={tone === 'erro' ? 'alert' : 'status'}>
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="feedback__retry">
          Tentar novamente
        </button>
      )}
    </div>
  )
}

export default Feedback
