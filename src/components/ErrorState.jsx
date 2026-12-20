function ErrorState({
  message = '요청에 실패했습니다. 다시 시도하세요.',
  onRetry,
}) {
  return (
    <div role="alert" style={{ padding: '24px', textAlign: 'center' }}>
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          다시 시도
        </button>
      )}
    </div>
  )
}

export default ErrorState