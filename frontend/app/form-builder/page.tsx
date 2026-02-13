'use client';

import Link from 'next/link';
import { DragEvent, useMemo, useState } from 'react';
import { DynamicFieldSchema } from '@/types';

const palette: Array<DynamicFieldSchema['type']> = ['text', 'textarea', 'select', 'checkbox'];

export default function FormBuilderPage() {
  const [fields, setFields] = useState<DynamicFieldSchema[]>([]);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('field-type') as DynamicFieldSchema['type'];

    if (!type) return;

    const nextField: DynamicFieldSchema = {
      type,
      name: `field_${fields.length + 1}`,
      label: `Field ${fields.length + 1}`,
      required: false,
      options: type === 'select' ? [{ label: 'Option A', value: 'option_a' }] : undefined
    };

    setFields((prev) => [...prev, nextField]);
  };

  const generatedJson = useMemo(() => JSON.stringify(fields, null, 2), [fields]);

  return (
    <main className="page-shell">
      <header className="page-header">
        <h1>Visual Form Builder</h1>
        <p>Basic drag and drop builder that generates JSON schema for dynamic forms.</p>
        <div className="top-actions">
          <Link href="/">Back to dashboard</Link>
        </div>
      </header>

      <section className="card dnd-layout">
        <aside>
          <h3>Palette</h3>
          {palette.map((item) => (
            <div
              key={item}
              draggable
              className="palette-item"
              onDragStart={(event) => event.dataTransfer.setData('field-type', item)}
            >
              {item}
            </div>
          ))}
        </aside>

        <div>
          <h3>Drop Zone</h3>
          <div
            className="drop-zone"
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
          >
            {fields.length === 0 ? <p>Drag fields here...</p> : null}
            {fields.map((field, index) => (
              <div key={`${field.name}-${index}`} className="builder-field">
                <input
                  value={field.label}
                  onChange={(event) =>
                    setFields((prev) =>
                      prev.map((entry, i) => (i === index ? { ...entry, label: event.target.value } : entry))
                    )
                  }
                  placeholder="Label"
                />
                <input
                  value={field.name}
                  onChange={(event) =>
                    setFields((prev) =>
                      prev.map((entry, i) => (i === index ? { ...entry, name: event.target.value } : entry))
                    )
                  }
                  placeholder="Name"
                />
                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(event) =>
                      setFields((prev) =>
                        prev.map((entry, i) =>
                          i === index ? { ...entry, required: event.target.checked } : entry
                        )
                      )
                    }
                  />
                  <span>Required</span>
                </label>
              </div>
            ))}
          </div>

          <h3>Generated JSON</h3>
          <textarea value={generatedJson} readOnly rows={14} />
        </div>
      </section>
    </main>
  );
}
