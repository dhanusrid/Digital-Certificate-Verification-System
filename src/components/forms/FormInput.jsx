/**
 * Reusable labeled form input with optional icon, hint, and error state.
 */
export default function FormInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  hint,
  required = false,
  icon: Icon,
  className = '',
  ...props
}) {
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={id} className="form-label">
          {label} {required && <span style={{ color: 'var(--color-error)' }}>*</span>}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon
            size={16}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          />
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`form-input ${error ? 'is-error' : ''} ${className}`.trim()}
          style={Icon ? { paddingLeft: 38 } : undefined}
          {...props}
        />
      </div>
      {hint && !error && (
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{hint}</span>
      )}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
