'use client';

import { FormEvent, useMemo, useState } from 'react';
import { z } from 'zod';
import { DynamicFieldSchema } from '@/types';

interface DynamicFormProps {
  schema: DynamicFieldSchema[];
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  submitLabel?: string;
}

function buildValidationSchema(schema: DynamicFieldSchema[]) {
  const fields: Record<string, z.ZodTypeAny> = {};

  schema.forEach((field) => {
    if (field.type === 'checkbox') {
      fields[field.name] = field.required
        ? z.boolean().refine((value) => value === true, `${field.label} is required`)
        : z.boolean().optional();
      return;
    }

    let base = z.string();
    if (field.required) {
      base = base.min(1, `${field.label} is required`);
    }

    if (field.name === 'country') {
      base = base.length(2, 'Country must have 2 letters');
    }

    fields[field.name] = field.required ? base : base.optional();
  });

  return z.object(fields);
}

export function DynamicForm({ schema, onSubmit, submitLabel = 'Create Business' }: DynamicFormProps) {
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const initial: Record<string, unknown> = {};
    schema.forEach((field) => {
      initial[field.name] = field.type === 'checkbox' ? false : '';
    });
    return initial;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const validator = useMemo(() => buildValidationSchema(schema), [schema]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});

    const parsed = validator.safeParse(values);
    if (!parsed.success) {
      const issues = parsed.error.issues.reduce<Record<string, string>>((acc, issue) => {
        const key = String(issue.path[0]);
        acc[key] = issue.message;
        return acc;
      }, {});

      setErrors(issues);
      return;
    }

    setLoading(true);
    try {
      await onSubmit(parsed.data);
      const reset: Record<string, unknown> = {};
      schema.forEach((field) => {
        reset[field.name] = field.type === 'checkbox' ? false : '';
      });
      setValues(reset);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="dynamic-form" onSubmit={handleSubmit}>
      {schema.map((field) => {
        const value = values[field.name];

        if (field.type === 'textarea') {
          return (
            <label key={field.name} className="form-field">
              <span>{field.label}</span>
              <textarea
                value={String(value ?? '')}
                placeholder={field.placeholder}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.name]: event.target.value }))
                }
              />
              {errors[field.name] ? <small className="error-text">{errors[field.name]}</small> : null}
            </label>
          );
        }

        if (field.type === 'select') {
          return (
            <label key={field.name} className="form-field">
              <span>{field.label}</span>
              <select
                value={String(value ?? '')}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.name]: event.target.value }))
                }
              >
                <option value="">Select one</option>
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors[field.name] ? <small className="error-text">{errors[field.name]}</small> : null}
            </label>
          );
        }

        if (field.type === 'checkbox') {
          return (
            <label key={field.name} className="checkbox-field">
              <input
                type="checkbox"
                checked={Boolean(value)}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.name]: event.target.checked }))
                }
              />
              <span>{field.label}</span>
              {errors[field.name] ? <small className="error-text">{errors[field.name]}</small> : null}
            </label>
          );
        }

        return (
          <label key={field.name} className="form-field">
            <span>{field.label}</span>
            <input
              value={String(value ?? '')}
              placeholder={field.placeholder}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, [field.name]: event.target.value }))
              }
            />
            {errors[field.name] ? <small className="error-text">{errors[field.name]}</small> : null}
          </label>
        );
      })}
      <button className="btn" type="submit" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
