
"use client";

import { useState } from "react";

export type GradeRow = {
  id: string;
  min: string;
  grade: string;
  level: string;
  achievement: string;
};

export type MarksSettingsData = {
  name: string;
  rows: GradeRow[];
  display: {
    grade: boolean;
    level: boolean;
    achievement: boolean;
  };
};

type Props = {
  years: number[];
  classes: Record<number, string[]>;
  settings: Record<string, MarksSettingsData>;
  onSave: (
    year: number,
    className: string | null,
    data: MarksSettingsData
  ) => void;
  onBack: () => void;
};

export function defaultMarksSettings(): MarksSettingsData {
  return {
    name: "Default Grading System",
    rows: [
      {
        id: "1",
        min: "90",
        grade: "A+",
        level: "6",
        achievement: "Excellent",
      },
      {
        id: "2",
        min: "80",
        grade: "A",
        level: "5",
        achievement: "Very Good",
      },
      {
        id: "3",
        min: "65",
        grade: "B",
        level: "4",
        achievement: "Good",
      },
      {
        id: "4",
        min: "50",
        grade: "C",
        level: "3",
        achievement: "Satisfactory",
      },
      {
        id: "5",
        min: "35",
        grade: "D",
        level: "2",
        achievement: "Needs Improvement",
      },
      {
        id: "6",
        min: "0",
        grade: "E",
        level: "1",
        achievement: "Needs Support",
      },
    ],
    display: {
      grade: true,
      level: true,
      achievement: true,
    },
  };
}

export function marksSettingsKey(
  year: number,
  className: string | null
) {
  return JSON.stringify([year, className]);
}

export function resolveMarksSettings(
  settings: Record<string, MarksSettingsData>,
  year: number,
  className: string | null
): MarksSettingsData {
  return (
    settings[marksSettingsKey(year, className)] ??
    settings[marksSettingsKey(year, null)] ??
    defaultMarksSettings()
  );
}

export function validateGradeRows(rows: GradeRow[]) {
  if (rows.length === 0) return false;

  const values = rows.map((row) => Number(row.min));

  return (
    rows.every(
      (row) =>
        row.min.trim() !== "" &&
        Number.isFinite(Number(row.min)) &&
        Number(row.min) >= 0 &&
        Number(row.min) <= 100
    ) &&
    new Set(values).size === values.length &&
    values.includes(0)
  );
}

export function getGradeResult(
  percentage: number,
  settings: MarksSettingsData
): GradeRow | null {
  if (
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100 ||
    !validateGradeRows(settings.rows)
  ) {
    return null;
  }

  return (
    [...settings.rows]
      .sort((a, b) => Number(b.min) - Number(a.min))
      .find((row) => percentage >= Number(row.min)) ??
    null
  );
}

function cloneSettings(
  data: MarksSettingsData
): MarksSettingsData {
  return {
    ...data,
    rows: data.rows.map((row) => ({ ...row })),
    display: { ...data.display },
  };
}

export default function MarksSettings({
  years,
  classes,
  settings,
  onSave,
  onBack,
}: Props) {
  const firstYear =
    [...years].sort((a, b) => b - a)[0] ?? null;

  const [year, setYear] = useState<number | null>(
    firstYear
  );

  const [className, setClassName] = useState<
    string | null
  >(null);

  const [data, setData] = useState<MarksSettingsData>(
    () =>
      cloneSettings(
        firstYear === null
          ? defaultMarksSettings()
          : resolveMarksSettings(
              settings,
              firstYear,
              null
            )
      )
  );

  const [sampleMarks, setSampleMarks] = useState(85);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  const valid = validateGradeRows(data.rows);

  const sortedRows = [...data.rows].sort(
    (a, b) => Number(b.min) - Number(a.min)
  );

  const result = getGradeResult(sampleMarks, data);

  function markChanged() {
    setSaved(false);
    setDirty(true);
    setError("");
  }

  function loadScope(
    nextYear: number,
    nextClass: string | null
  ) {
    if (
      dirty &&
      !window.confirm("Discard unsaved changes?")
    ) {
      return;
    }

    setYear(nextYear);
    setClassName(nextClass);

    setData(
      cloneSettings(
        resolveMarksSettings(
          settings,
          nextYear,
          nextClass
        )
      )
    );

    setSaved(false);
    setDirty(false);
    setError("");
  }

  function updateRow(
    id: string,
    field: Exclude<keyof GradeRow, "id">,
    value: string
  ) {
    setData((previous) => ({
      ...previous,
      rows: previous.rows.map((row) =>
        row.id === id
          ? { ...row, [field]: value }
          : row
      ),
    }));

    markChanged();
  }

  function addRow() {
    setData((previous) => ({
      ...previous,
      rows: [
        ...previous.rows,
        {
          id: crypto.randomUUID(),
          min: "",
          grade: "",
          level: "",
          achievement: "",
        },
      ],
    }));

    markChanged();
  }

  function deleteRow(id: string) {
    setData((previous) => ({
      ...previous,
      rows: previous.rows.filter(
        (row) => row.id !== id
      ),
    }));

    markChanged();
  }

  function moveRow(index: number, direction: number) {
    const target = index + direction;

    if (target < 0 || target >= data.rows.length) {
      return;
    }

    setData((previous) => {
      const rows = [...previous.rows];

      [rows[index], rows[target]] = [
        rows[target],
        rows[index],
      ];

      return { ...previous, rows };
    });

    markChanged();
  }

  function getRange(row: GradeRow) {
    if (!valid) return "—";

    const index = sortedRows.findIndex(
      (item) => item.id === row.id
    );

    if (index === 0) {
      return `${Number(row.min)} – 100`;
    }

    return `${Number(row.min)} to <${Number(
      sortedRows[index - 1].min
    )}`;
  }

  function resetDefault() {
    if (!window.confirm("Reset to system default?")) {
      return;
    }

    setData(defaultMarksSettings());
    markChanged();
  }

  function saveSettings() {
    if (year === null) {
      setError("Add an academic year first.");
      return;
    }

    if (!data.name.trim()) {
      setError("Enter grading system name.");
      return;
    }

    if (!valid) {
      setError(
        "Use unique minimum percentages between 0 and 100, including 0."
      );
      return;
    }

    const updated = cloneSettings({
      ...data,
      name: data.name.trim(),
      rows: data.rows.map((row) => ({
        ...row,
        min: String(Number(row.min)),
        grade: row.grade.trim(),
        level: row.level.trim(),
        achievement: row.achievement.trim(),
      })),
    });

    onSave(year, className, updated);

    setData(updated);
    setSaved(true);
    setDirty(false);
    setError("");
  }

  function goBack() {
    if (
      dirty &&
      !window.confirm("Discard unsaved changes?")
    ) {
      return;
    }

    onBack();
  }

  const displayOptions = [
    ["grade", "Grade"],
    ["level", "Level"],
    ["achievement", "Achievement"],
  ] as const;

  return (
    <section className="marks-settings">
      <div>
        <button
          type="button"
          className="outline-button"
          onClick={goBack}
        >
          ← Back
        </button>
      </div>

      <h1>MARKS SETTINGS</h1>

      <div className="scope-grid">
        <div className="field">
          <label htmlFor="marks-year">
            Academic Year
          </label>

          <select
            id="marks-year"
            value={year ?? ""}
            onChange={(event) =>
              loadScope(Number(event.target.value), null)
            }
          >
            {years.length === 0 && (
              <option value="">No academic year</option>
            )}

            {[...years]
              .sort((a, b) => a - b)
              .map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="marks-class">Class</label>

          <select
            id="marks-class"
            value={
              className === null
                ? JSON.stringify(null)
                : JSON.stringify(className)
            }
            disabled={year === null}
            onChange={(event) => {
              if (year === null) return;

              loadScope(
                year,
                JSON.parse(event.target.value)
              );
            }}
          >
            <option value={JSON.stringify(null)}>
              All Classes
            </option>

            {(year === null
              ? []
              : classes[year] ?? []
            ).map((item) => (
              <option
                key={item}
                value={JSON.stringify(item)}
              >
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="grading-name">
          Grading System Name
        </label>

        <input
          id="grading-name"
          value={data.name}
          dir="auto"
          onChange={(event) => {
            setData({
              ...data,
              name: event.target.value,
            });

            markChanged();
          }}
        />
      </div>

      <div className="grading-panel">
        <div className="panel-heading purple">
          Marks &amp; Grading System
        </div>

        <div className="table-scroll">
          <table className="grading-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Min %</th>
                <th>Range (%)</th>
                <th>Grade</th>
                <th>Level</th>
                <th>Achievement</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {data.rows.map((row, index) => (
                <tr key={row.id}>
                  <td>{index + 1}</td>

                  <td>
                    <input
                      className="min-input"
                      type="number"
                      min={0}
                      max={100}
                      step="any"
                      value={row.min}
                      aria-label={`Minimum percentage row ${
                        index + 1
                      }`}
                      onChange={(event) =>
                        updateRow(
                          row.id,
                          "min",
                          event.target.value
                        )
                      }
                    />
                  </td>

                  <td className="range-cell">
                    {getRange(row)}
                  </td>

                  <td>
                    <input
                      className="short-input"
                      value={row.grade}
                      dir="auto"
                      aria-label={`Grade row ${index + 1}`}
                      onChange={(event) =>
                        updateRow(
                          row.id,
                          "grade",
                          event.target.value
                        )
                      }
                    />
                  </td>

                  <td>
                    <input
                      className="short-input"
                      value={row.level}
                      dir="auto"
                      aria-label={`Level row ${index + 1}`}
                      onChange={(event) =>
                        updateRow(
                          row.id,
                          "level",
                          event.target.value
                        )
                      }
                    />
                  </td>

                  <td>
                    <input
                      className="achievement-input"
                      value={row.achievement}
                      dir="auto"
                      aria-label={`Achievement row ${
                        index + 1
                      }`}
                      onChange={(event) =>
                        updateRow(
                          row.id,
                          "achievement",
                          event.target.value
                        )
                      }
                    />
                  </td>

                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        title="Move Up"
                        aria-label="Move Up"
                        disabled={index === 0}
                        onClick={() =>
                          moveRow(index, -1)
                        }
                      >
                        ↑
                      </button>

                      <button
                        type="button"
                        title="Move Down"
                        aria-label="Move Down"
                        disabled={
                          index === data.rows.length - 1
                        }
                        onClick={() =>
                          moveRow(index, 1)
                        }
                      >
                        ↓
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        title="Delete Row"
                        aria-label="Delete Row"
                        onClick={() => deleteRow(row.id)}
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-actions">
          <button
            type="button"
            className="outline-button"
            onClick={addRow}
          >
            + Add Row
          </button>

          <button
            type="button"
            className="outline-button"
            onClick={resetDefault}
          >
            Reset Default
          </button>
        </div>
      </div>

      {!valid && (
        <p className="error" role="alert">
          Use unique minimum percentages between
          0 and 100, including 0.
        </p>
      )}

      <div className="display-panel">
        <div className="panel-heading blue">
          Display in Report
        </div>

        <div className="display-options">
          <label>
            <input type="checkbox" checked disabled />
            Total Marks
          </label>

          <label>
            <input type="checkbox" checked disabled />
            Percentage
          </label>

          {displayOptions.map(([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={data.display[key]}
                onChange={(event) => {
                  setData((previous) => ({
                    ...previous,
                    display: {
                      ...previous.display,
                      [key]: event.target.checked,
                    },
                  }));

                  markChanged();
                }}
              />

              {label}
            </label>
          ))}
        </div>
      </div>

      <div className="preview-panel">
        <div className="panel-heading green">
          Live Report Preview
        </div>

        <div className="preview-content">
          <div className="sample-heading">
            <label htmlFor="sample-marks">
              Sample Marks
            </label>

            <strong>{sampleMarks}/100</strong>
          </div>

          <input
            id="sample-marks"
            type="range"
            min={0}
            max={100}
            value={sampleMarks}
            onChange={(event) =>
              setSampleMarks(Number(event.target.value))
            }
          />

          <div className="table-scroll">
            <table className="preview-table">
              <thead>
                <tr>
                  <th>Total Marks</th>
                  <th>Percentage</th>

                  {data.display.grade && <th>Grade</th>}
                  {data.display.level && <th>Level</th>}

                  {data.display.achievement && (
                    <th>Achievement</th>
                  )}
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td>{sampleMarks}/100</td>
                  <td>{sampleMarks}%</td>

                  {data.display.grade && (
                    <td dir="auto">
                      {result?.grade || "—"}
                    </td>
                  )}

                  {data.display.level && (
                    <td dir="auto">
                      {result?.level || "—"}
                    </td>
                  )}

                  {data.display.achievement && (
                    <td dir="auto">
                      {result?.achievement || "—"}
                    </td>
                  )}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {saved && (
        <p className="success" role="status">
          ✓ Settings saved
        </p>
      )}

      <button
        type="button"
        className="save-button"
        disabled={
          !valid || year === null || !data.name.trim()
        }
        onClick={saveSettings}
      >
        Save Settings
      </button>

      <style jsx>{`
        .marks-settings {
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          background: #ffffff;
          color: #111827;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        h1 {
          margin: 4px 0 8px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
        }

        .scope-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          gap: 14px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        label {
          font-size: 14px;
          font-weight: 600;
        }

        input,
        select {
          box-sizing: border-box;
          font-family: inherit;
          font-size: 14px;
          color: #111827;
        }

        .field input,
        .field select {
          width: 100%;
          padding: 11px;
          border: 1px solid #94a3b8;
          border-radius: 6px;
          background: #ffffff;
        }

        .grading-panel,
        .display-panel,
        .preview-panel {
          border: 2px solid #4c1d95;
          border-radius: 10px;
          overflow: hidden;
        }

        .display-panel {
          border-color: #173b79;
        }

        .preview-panel {
          border-color: #065f46;
        }

        .panel-heading {
          padding: 14px 18px;
          color: #ffffff;
          font-size: 16px;
          font-weight: 600;
        }

        .purple {
          background: #4c1d95;
        }

        .blue {
          background: #173b79;
        }

        .green {
          background: #065f46;
        }

        .table-scroll {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .grading-table {
          min-width: 780px;
        }

        th,
        td {
          border: 1px solid #94a3b8;
          padding: 10px 8px;
          text-align: center;
          vertical-align: middle;
        }

        th {
          background: #ede9fe;
          color: #30145e;
          font-weight: 600;
          white-space: nowrap;
        }

        td {
          background: #ffffff;
        }

        td input {
          width: 100%;
          padding: 8px;
          border: 1px solid #cbd5e1;
          border-radius: 5px;
          background: #ffffff;
          text-align: center;
        }

        .min-input {
          min-width: 65px;
        }

        .short-input {
          min-width: 65px;
        }

        .achievement-input {
          min-width: 180px;
          text-align: start;
        }

        .range-cell {
          white-space: nowrap;
        }

        .row-actions {
          display: flex;
          justify-content: center;
          gap: 5px;
        }

        .row-actions button {
          width: 30px;
          height: 30px;
          border: 1px solid #7c3aed;
          border-radius: 5px;
          background: #ffffff;
          color: #4c1d95;
          font-size: 18px;
          font-weight: 600;
          cursor: pointer;
        }

        .row-actions .delete-button {
          border-color: #dc2626;
          color: #dc2626;
        }

        .table-actions {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          padding: 14px;
        }

        .outline-button {
          padding: 9px 16px;
          border: 1px solid #7c3aed;
          border-radius: 6px;
          background: #ffffff;
          color: #4c1d95;
          font-weight: 600;
          cursor: pointer;
        }

        .display-options {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          gap: 16px;
          padding: 20px;
        }

        .display-options label {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: #4c1d95;
        }

        .preview-content {
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sample-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        input[type="range"] {
          width: 100%;
          accent-color: #065f46;
          cursor: pointer;
        }

        .preview-table th {
          background: #d1fae5;
          color: #065f46;
        }

        .save-button {
          width: 100%;
          padding: 13px;
          border: 1px solid #34d399;
          border-radius: 8px;
          background: #065f46;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        input:focus,
        select:focus {
          outline: 2px solid #a78bfa;
          border-color: #7c3aed;
        }

        .error {
          margin: 0;
          color: #b91c1c;
          font-size: 13px;
        }

        .success {
          margin: 0;
          text-align: center;
          color: #15803d;
          font-weight: 600;
        }

        @media (max-width: 600px) {
          .scope-grid {
            grid-template-columns: 1fr;
          }

          .marks-settings {
            padding: 14px;
          }
        }
      `}</style>
    </section>
  );
}
