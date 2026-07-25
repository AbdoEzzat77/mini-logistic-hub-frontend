export function FormField({ field, onChange, value }) {
  return (
    <label className="form-field">
      <span>{field.label}</span>
      <input
        autoComplete={field.autoComplete}
        name={field.name}
        onChange={onChange}
        placeholder={field.placeholder}
        required={field.required}
        type={field.type}
        value={value}
      />
    </label>
  );
}
