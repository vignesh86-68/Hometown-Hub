export default function FormField({ label, id, error, className = '', ...inputProps }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-neutral-700">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className={`rounded-lg border px-3.5 py-2.5 text-sm outline-none transition
          focus:ring-2 focus:ring-brand-400 focus:border-brand-400
          ${error ? 'border-red-400' : 'border-neutral-300'}`}
        {...inputProps}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
