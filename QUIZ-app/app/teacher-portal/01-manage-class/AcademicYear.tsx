"use client";

import { useState, type CSSProperties } from "react";

type Props = {
  year: number;
  classes: string[];
  schoolCode: string;
  existingClasses?: string[];
  onAddClass: (className: string) => void;
  onSelectClass: (className: string) => void;
  onBack: () => void;
  onEditClass?: (oldName: string, newName: string) => void | Promise<void>;
  onRemoveClass?: (className: string) => void | Promise<void>;
};

export function normalizeClassName(value: string) {
  return value.toUpperCase().trim().replace(/\s+/g, " ").replace(/^(\d+)(?=\p{L})/u, "$1 ");
}

function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(rows[i-1][j]+1, rows[i][j-1]+1, rows[i-1][j-1]+Number(a[i-1] !== b[j-1]));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) rows[i][j] = Math.min(rows[i][j], rows[i-2][j-2]+1);
    }
  }
  return rows[a.length][b.length];
}

const colors = [
  { background: "#4C1D95", border: "#A78BFA" },
  { background: "#173B79", border: "#60A5FA" },
  { background: "#065F46", border: "#34D399" },
  { background: "#92400E", border: "#F59E0B" },
  { background: "#9D174D", border: "#F472B6" },
  { background: "#155E75", border: "#22D3EE" },
];

const cardStyle: CSSProperties = {
  width: "100%",
  minHeight: 120,
  borderRadius: 12,
  color: "#FFFFFF",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 12,
  cursor: "pointer",
  fontSize: 17,
  fontWeight: 600,
  padding: 20,
};

function FolderIcon() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
      <path d="M3 9h18" />
    </svg>
  );
}

export default function AcademicYear({
  year,
  classes,
  schoolCode,
  existingClasses = [],
  onAddClass,
  onSelectClass,
  onBack,
  onRemoveClass,
  onEditClass,
}: Props) {
  const [showAddClass, setShowAddClass] = useState(false);
  const [className, setClassName] = useState("");
  const [error, setError] = useState("");
  const [removeName, setRemoveName] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState("");
  const [removing, setRemoving] = useState(false);

  const [editName, setEditName] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editError, setEditError] = useState("");
  const [editing, setEditing] = useState(false);
  const edited = normalizeClassName(editValue);
  const editDuplicate = [...classes, ...existingClasses].some(c => normalizeClassName(c) === edited && normalizeClassName(c) !== normalizeClassName(editName ?? ""));

  async function confirmEdit() {
    if (!editName || !onEditClass || editing || !validCode || !edited || editDuplicate) return;
    setEditing(true); setEditError("");
    try { await onEditClass(editName, edited); setEditName(null); }
    catch (err) { setEditError(err instanceof Error ? err.message : "Unable to rename class."); }
    finally { setEditing(false); }
  }

  async function confirmRemoval() {
    if (!removeName || !onRemoveClass || removing) return;
    setRemoving(true);
    setRemoveError("");
    try {
      await onRemoveClass(removeName);
      setRemoveName(null);
    } catch (err) {
      setRemoveError(err instanceof Error ? err.message : "Unable to remove class.");
    } finally { setRemoving(false); }
  }

  const code = schoolCode.toUpperCase().replace(/\s/g, "");
  const validCode = /^[A-Z0-9]+$/.test(code);
  const name = normalizeClassName(className);
  const candidates = Array.from(new Map([...existingClasses, ...classes].map(c => [normalizeClassName(c), c])).values());
  const exact = candidates.find(c => normalizeClassName(c) === name);
  const suggestions = !validCode || !name ? [] : candidates.filter(c => {
    const normalized = normalizeClassName(c);
    if (normalized === name) return true;
    return name.length >= 4 && normalized.match(/^\d+/)?.[0] === name.match(/^\d+/)?.[0] && distance(normalized, name) <= 2;
  });

  function finish() {
    setClassName(""); setError(""); setShowAddClass(false);
  }

  function useExisting(existing: string) {
    if (!validCode) return;
    try {
      const own = classes.find(c => normalizeClassName(c) === normalizeClassName(existing));
      if (own) onSelectClass(own);
      else onAddClass(normalizeClassName(existing));
      finish();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to use class."); }
  }

  function addClass() {
    if (!validCode) { setError("Complete School Code in School Profile first."); return; }
    if (!name) { setError("Enter class name."); return; }
    if (exact) { setError("This class already exists. Use Existing Class."); return; }
    try { onAddClass(name); finish(); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to save class."); }
  }

  return (
    <section className="academic-year">
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1>{year}</h1>

      <button
        type="button"
        className="add-class"
        onClick={() => {
          setShowAddClass(!showAddClass);
          setError("");
        }}
      >
        + Add Class
      </button>

      {showAddClass && (
        <form
          className="class-form"
          onSubmit={(e) => {
            e.preventDefault();
            addClass();
          }}
        >
          <label htmlFor="class-school-code">School Code (Compulsory)</label>
          <input id="class-school-code" value={code} readOnly />
          {!validCode && <p className="error">Complete School Code in School Profile first.</p>}
          <label htmlFor="class-name">
            Class Name
          </label>

          <input
            id="class-name"
            value={className}
            placeholder="1 VALLUVAR"
            onChange={(e) => {
              setClassName(e.target.value.toUpperCase().replace(/\s+/g, " ").replace(/^\s+/, "").replace(/^(\d+)(?=\p{L})/u, "$1 "));
              setError("");
            }}
          />

          {suggestions.length > 0 && <div className="suggestions">
            <strong>Existing class suggestion</strong>
            {suggestions.map(c => <div className="suggestion" key={c}>
              <span>{normalizeClassName(c)} · {year}</span>
              <button type="button" onClick={() => useExisting(c)}>Use Existing Class</button>
            </div>)}
          </div>}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="cancel"
              onClick={() => {
                setShowAddClass(false);
                setClassName("");
                setError("");
              }}
            >
              Cancel
            </button>

            <button type="submit" className="save" disabled={!validCode || !name || !!exact}>
              Create New Class
            </button>
          </div>
        </form>
      )}

      <div className="class-grid">
        {classes.map((name, index) => {
          const color = colors[index % colors.length];

          return (
            <div key={name} className="class-card">
            <button
              type="button"
              onClick={() => onSelectClass(name)}
              style={{
                ...cardStyle,
                background: color.background,
                border: `2px solid ${color.border}`,
              }}
            >
              <FolderIcon />
              <span>{normalizeClassName(name)}</span>
            </button>
            <button type="button" className="edit-icon" aria-label={`Edit ${name}`} title="Edit class name" onClick={() => { setEditName(name); setEditValue(normalizeClassName(name)); setEditError(""); }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4-1 13-13-4-4L4 15z" /></svg>
            </button>
            <button type="button" className="remove-icon" aria-label={`Remove ${name}`} title="Remove class" onClick={() => { setRemoveName(name); setRemoveError(""); }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" /></svg>
            </button>
            </div>
          );
        })}
      </div>

      {editName !== null && <div className="remove-overlay" onKeyDown={e => { if (e.key === "Escape" && !editing) setEditName(null); }}>
        <form className="remove-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-title" onSubmit={e => { e.preventDefault(); void confirmEdit(); }}>
          <h2 id="edit-title">EDIT CLASS NAME</h2>
          <label htmlFor="edit-code">School Code</label><input id="edit-code" value={code} readOnly />
          <label htmlFor="edit-year">Academic Year</label><input id="edit-year" value={year} readOnly />
          <label htmlFor="edit-name">Class Name</label><input id="edit-name" autoFocus value={editValue} disabled={editing} onChange={e => { setEditValue(e.target.value.toUpperCase().replace(/\s+/g, " ")); setEditError(""); }} />
          {!validCode && <p className="error">Complete School Code in School Profile first.</p>}
          {editDuplicate && <p className="error">This class already exists.</p>}
          {!onEditClass && <p className="error">Class editing is not connected yet.</p>}
          {editError && <p className="error" role="alert">{editError}</p>}
          <div className="form-actions"><button type="button" className="cancel" disabled={editing} onClick={() => setEditName(null)}>Cancel</button><button type="submit" className="save" disabled={!onEditClass || editing || !validCode || !edited || editDuplicate || edited === normalizeClassName(editName)}>{editing ? "Saving…" : "Save"}</button></div>
        </form>
      </div>}
      {removeName !== null && <div className="remove-overlay" onKeyDown={e => { if (e.key === "Escape" && !removing) setRemoveName(null); }}>
        <div className="remove-dialog" role="dialog" aria-modal="true" aria-labelledby="remove-title">
          <h2 id="remove-title">REMOVE CLASS</h2>
          <strong>Remove {normalizeClassName(removeName)} ({year})?</strong>
          <p>School Code: {code}</p>
          <p>This action is intended to remove only your class membership and preserve existing pupil records and results.</p>
          {!onRemoveClass && <p className="error">Class removal is not connected yet.</p>}
          {removeError && <p role="alert" className="error">{removeError}</p>}
          <div className="form-actions">
            <button autoFocus type="button" className="cancel" disabled={removing} onClick={() => setRemoveName(null)}>Cancel</button>
            <button type="button" className="remove-confirm" disabled={!onRemoveClass || removing} onClick={confirmRemoval}>{removing ? "Removing…" : "Remove Class"}</button>
          </div>
        </div>
      </div>}
      <style jsx>{`
        .class-card { position: relative; min-width: 0; }
        .remove-icon { position: absolute; top: 8px; right: 8px; color: white; background: transparent; border: 0; padding: 5px; cursor: pointer; border-radius: 5px; }
        .edit-icon { position: absolute; top: 8px; right: 40px; color: white; background: transparent; border: 0; padding: 5px; cursor: pointer; border-radius: 5px; }
        .edit-icon:hover, .remove-icon:hover { background: #ffffff33; }
        .remove-overlay { position: fixed; inset: 0; z-index: 1000; background: #0008; display: flex; align-items: center; justify-content: center; padding: 16px; }
        .remove-dialog { background: white; color: #111827; border-radius: 12px; padding: 20px; width: 100%; max-width: 460px; display: grid; gap: 12px; }
        .remove-dialog h2 { margin: 0; padding: 12px; background: #4c1d95; color: white; border-radius: 6px; font-size: 17px; }
        .remove-dialog p { margin: 0; }
        .remove-confirm { background: #b91c1c; color: white; border: 1px solid #b91c1c; }

        .academic-year {
          width: 100%;
          padding: 20px;
          box-sizing: border-box;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .top-row {
          display: flex;
          align-items: center;
        }

        .back-button {
          background: #ffffff;
          color: #4c1d95;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          padding: 8px 16px;
          cursor: pointer;
          font-weight: 600;
        }

        h1 {
          margin: 4px 0 8px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
        }

        .add-class {
          width: 100%;
          padding: 12px;
          background: #ffffff;
          color: #4c1d95;
          border: 1.5px solid #7c3aed;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .class-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .class-form {
          border: 1.5px solid #7c3aed;
          border-radius: 10px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        label {
          font-size: 14px;
          font-weight: 600;
        }

        input {
          width: 100%;
          box-sizing: border-box;
          padding: 10px;
          border: 1px solid #9ca3af;
          border-radius: 6px;
          background: #ffffff;
          color: #111827;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .form-actions button {
          padding: 9px 20px;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
        }

        .cancel {
          background: #ffffff;
          color: #374151;
          border: 1px solid #9ca3af;
        }

        .save {
          background: #4c1d95;
          color: #ffffff;
          border: 1px solid #4c1d95;
        }

        .suggestions { border: 1px solid #a78bfa; border-radius: 8px; padding: 12px; display: grid; gap: 10px; }
        .suggestion { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
        .suggestion button { background: #065f46; color: white; border: 1px solid #34d399; border-radius: 6px; padding: 8px 12px; cursor: pointer; }
        button:disabled { opacity: .5; cursor: not-allowed; }
        .error {
          margin: 0;
          color: #dc2626;
          font-size: 13px;
        }
      `}</style>
    </section>
  );
}
