function Button({
  children,
  variant = 'primary',
  type = 'button',
  disabled = false,
  ...props
}) {
  const colors = {
    primary: '#2563eb',
    secondary: '#6b7280',
    danger: '#dc2626',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      style={{
        background: colors[variant],
        color: '#fff',
        border: 'none',
        borderRadius: '6px',
        padding: '8px 16px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
      }}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button