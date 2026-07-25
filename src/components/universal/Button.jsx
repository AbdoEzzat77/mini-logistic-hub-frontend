const VARIANT_CLASS_NAMES = {
  primary: 'button button-primary',
  ghost: 'button button-ghost',
};

export function Button({ disabled = false, label, onClick, type = 'button', variant = 'primary' }) {
  return (
    <button
      className={VARIANT_CLASS_NAMES[variant]}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {label}
    </button>
  );
}
