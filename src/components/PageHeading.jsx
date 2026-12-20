
function PageHeading({ title, description }) {
  return (
    <div
      style={{
        width: '100%',
        textAlign: 'center',
        margin: '0 auto 24px',
      }}
    >
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  )
}

export default PageHeading
