// src/components/ConsentFormField.jsx
import React from "react";

export default function ConsentFormField({
  label, name, type = "text", value, onChange, placeholder, required = false, textarea = false
}) {
  return (
    <div>
      <label className="label">{label}{required ? ' *' : ''}</label>
      {textarea ? (
        <textarea
          className="input"
          rows={3}
          name={name}
          value={value ?? ""}
          onChange={(e) => onChange(name, e.target.value)}
          placeholder={placeholder}
          required={required}
        />
      ) : (
        <input
          className="input"
          type={type}
          name={name}
          value={value ?? ""}
          onChange={(e) => onChange(name, e.target.value)}
          placeholder={placeholder}
          required={required}
        />
      )}
    </div>
  );
}
