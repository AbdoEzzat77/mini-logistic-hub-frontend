export function SelectField({ field, onChange, value }) {
  return (
    <label className="form-field">
      <span>{field.label}</span>
      <select name={field.name} onChange={onChange} required={field.required} value={value}>
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}
