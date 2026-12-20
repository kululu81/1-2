function Loading({ message = '불러오는 중...' }) {
  return (
    <div role="status" style={{ padding: '24px', textAlign: 'center' }}>
      <p>{message}</p>
    </div>
  )
}

export default Loading