import { useState, type ChangeEvent } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: string;
  required?: boolean;
  disabled?: boolean;
}

export default function FormField({
  id,
  label,
  type = "text",
  autoComplete,
  value,
  onChange,
  placeholder,
  icon,
  required = false,
  disabled = false,
}: FormFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = type === "password";
  const resolvedType = isPasswordField && isPasswordVisible ? "text" : type;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((current) => !current);
  };

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="mt-1 relative">
        {icon ? (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <span className="material-symbols-outlined text-[20px]">
              {icon}
            </span>
          </div>
        ) : null}
        <input
          id={id}
          name={id}
          type={resolvedType}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={`appearance-none block w-full ${
            icon ? "pl-10" : "pl-3"
          } ${isPasswordField ? "pr-11" : "pr-3"} py-3 border border-slate-300 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm transition-colors`}
        />
        {isPasswordField ? (
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700"
            aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
            title={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {isPasswordVisible ? "visibility_off" : "visibility"}
            </span>
          </button>
        ) : null}
      </div>
    </div>
  );
}