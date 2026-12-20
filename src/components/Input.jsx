import { useId } from 'react'

function Input({ label, error, multiline = false, ...props }) {
  const id = useId()
  const Field = multiline ? 'textarea' : 'input'

  return (
    <div style={{ marginBottom: '16px' }}>
      <label htmlFor={id} style={{ display: 'block', marginBottom: '4px' }}>
        {label}
      </label>
      <Field
        id={id}
        aria-invalid={error ? 'true' : 'false'}
        style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
        {...props}
      />
      {error && (
        <p role="alert" style={{ color: 'crimson', margin: '4px 0 0' }}>
          {error}
        </p>
      )}
    </div>
  )
}

export default Input