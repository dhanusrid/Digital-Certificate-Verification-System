import { Loader2 } from 'lucide-react';

const VARIANT_CLASS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  success: 'btn-success',
  danger: 'btn-danger',
  'danger-outline': 'btn-danger-outline',
};

const SIZE_CLASS = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

/**
 * Reusable button component aligned with the CertiVerify design system.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  style = {},
  ...props
}) {
  const variantClass = VARIANT_CLASS[variant] || VARIANT_CLASS.primary;
  const sizeClass = SIZE_CLASS[size] || '';
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`btn ${variantClass} ${sizeClass} ${className}`.trim()}
      style={{
        width: fullWidth ? '100%' : undefined,
        ...style,
      }}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} className="spin" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon size={16} aria-hidden="true" />
      )}
      {children}
      {!loading && RightIcon && <RightIcon size={16} aria-hidden="true" />}
    </button>
  );
}
