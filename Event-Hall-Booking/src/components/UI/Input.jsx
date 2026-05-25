import React from 'react';
import './Input.css';

const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error = '',
  min,
  max,
  step
}) => {
  return (
    <div className="input-group">
      <div className="input-wrapper">
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder || " "} // Space needed for :placeholder-shown trick if no placeholder provided
          required={required}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          className={`input-field ${error ? 'input-error' : ''}`}
        />
        {label && (
          <label htmlFor={name} className="input-label">
            {label} {required && <span className="required">*</span>}
          </label>
        )}
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  );
};

export default Input;
