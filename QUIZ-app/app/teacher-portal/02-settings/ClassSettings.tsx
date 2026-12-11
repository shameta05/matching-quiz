
"use client";

import { useState } from "react";

export type ClassSettingsData = {
  className: string;
  classTeacher: string;
  passingPercentage: number;
  reportSettings: {
    schoolName: boolean;
    teacherName: boolean;
    learningStandard: boolean;
    submittedDateTime: boolean;
    teacherRemarks: boolean;
    parentSignature: boolean;
  };
};

type Props = {
  years: number[];
  classes: Record<number, string[]>;
  settings: Record<string, ClassSettingsData>;
  teacherName: string;
  onSave: (
    year: number,
    className: string,
    data: ClassSettingsData
  ) => void;
  onBack: () => void;
};

type View =
  | "years"
  | "classes"
  | "dashboard"
  | "information"
  | "assessment"
  | "report";

const colors = [
  ["#4C1D95", "#A78BFA"],
  ["#173B79", "#60A5FA"],
  ["#065F46", "#34D399"],
  ["#92400E", "#FBBF24"],
  ["#9D174D", "#F472B6"],
  ["#155E75", "#22D3EE"],
];

const reportFields = [
  ["schoolName", "School Name"],
  ["teacherName", "Teacher Name"],
  ["learningStandard", "Learning Standard"],
  ["submittedDateTime", "Submitted Date & Time"],
  ["teacherRemarks", "Teacher's Remarks"],
  ["parentSignature", "Parent Signature"],
] as const;

function defaultSettings(
  className: string,
  teacherName: string
): ClassSettingsData {
  return {
    className,
    classTeacher: teacherName,
    passingPercentage: 50,
    reportSettings: {
      schoolName: true,
      teacherName: true,
      learningStandard: true,
      submittedDateTime: true,
      teacherRemarks: true,
      parentSignature: true,
    },
  };
}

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

export default function ClassSettings({
  years,
  classes,
  settings,
  teacherName,
  onSave,
  onBack,
}: Props) {
  const [view, setView] = useState<View>("years");
  const [year, setYear] = useState<number | null>(null);
  const [className, setClassName] = useState("");
  const [data, setData] = useState<ClassSettingsData>(
    defaultSettings("", teacherName)
  );

  const [passingInput, setPassingInput] = useState("50");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function navigate(next: View) {
    setView(next);
    setSaved(false);
    setError("");
  }

  function selectYear(value: number) {
    setYear(value);
    setClassName("");
    navigate("classes");
  }

  function selectClass(value: string) {
    if (year === null) return;

    const existing =
      settings[JSON.stringify([year, value])] ??
      defaultSettings(value, teacherName);

    setClassName(value);
    setData({
      ...existing,
      reportSettings: {
        ...existing.reportSettings,
      },
    });

    setPassingInput(
      String(existing.passingPercentage)
    );

    navigate("dashboard");
  }

  function openSettings(next: View) {
    if (year === null) return;

    const existing =
      settings[JSON.stringify([year, className])] ??
      defaultSettings(className, teacherName);

    setData({
      ...existing,
      reportSettings: {
        ...existing.reportSettings,
      },
    });

    setPassingInput(
      String(existing.passingPercentage)
    );

    navigate(next);
  }

  function goBack() {
    if (view === "years") {
      onBack();
    } else if (view === "classes") {
      navigate("years");
    } else if (view === "dashboard") {
      navigate("classes");
    } else {
      navigate("dashboard");
    }
  }

  function update<K extends keyof ClassSettingsData>(
    field: K,
    value: ClassSettingsData[K]
  ) {
    setData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
    setError("");
  }

  function saveSettings() {
    if (year === null || !className) return;

    if (!data.className.trim()) {
      setError("Enter class name.");
      return;
    }

    const duplicate = (classes[year] ?? []).some(
      (item) =>
        item !== className &&
        item.toLowerCase() ===
          data.className.trim().toLowerCase()
    );

    if (duplicate) {
      setError("This class already exists.");
      return;
    }

    const percentage = Number(passingInput);

    if (
      !passingInput.trim() ||
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100
    ) {
      setError(
        "Enter a passing percentage from 0 to 100."
      );
      return;
    }

    const updated: ClassSettingsData = {
      ...data,
      className: data.className.trim(),
      classTeacher: data.classTeacher.trim(),
      passingPercentage: percentage,
    };

    onSave(year, className, updated);

    setData(updated);
    setClassName(updated.className);
    setError("");
    setSaved(true);
  }

  const titles: Record<View, string> = {
    years: "CLASS SETTINGS",
    classes: String(year ?? ""),
    dashboard: className,
    information: "CLASS INFORMATION",
    assessment: "ASSESSMENT SETTINGS",
    report: "REPORT SETTINGS",
  };

  const folders = [
    {
      name: "Class Information",
      view: "information" as View,
    },
    {
      name: "Assessment Settings",
      view: "assessment" as View,
    },
    {
      name: "Report Settings",
      view: "report" as View,
    },
  ];

  const isForm =
    view === "information" ||
    view === "assessment" ||
    view === "report";

  return (
    <section className="class-settings">
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={goBack}
        >
          ← Back
        </button>
      </div>

      <h1>{titles[view]}</h1>

      {view === "years" && (
        <div className="folder-grid">
          {[...years]
            .sort((a, b) => a - b)
            .map((item, index) => {
              const color =
                colors[index % colors.length];

              return (
                <button
                  key={item}
                  type="button"
                  className="folder-card"
                  style={{
                    background: color[0],
                    border: `2px solid ${color[1]}`,
                  }}
                  onClick={() => selectYear(item)}
                >
                  <FolderIcon />
                  {item}
                </button>
              );
            })}
        </div>
      )}

      {view === "classes" && year !== null && (
        <div className="folder-grid">
          {(classes[year] ?? []).map(
            (item, index) => {
              const color =
                colors[index % colors.length];

              return (
                <button
                  key={item}
                  type="button"
                  className="folder-card"
                  style={{
                    background: color[0],
                    border: `2px solid ${color[1]}`,
                  }}
                  onClick={() => selectClass(item)}
                >
                  <FolderIcon />
                  {item}
                </button>
              );
            }
          )}

          {(classes[year] ?? []).length === 0 && (
            <p className="empty">No classes</p>
          )}
        </div>
      )}

      {view === "dashboard" && (
        <div className="folder-grid">
          {folders.map((folder, index) => (
            <button
              key={folder.view}
              type="button"
              className="folder-card"
              style={{
                background: colors[index][0],
                border: `2px solid ${colors[index][1]}`,
                gridColumn:
                  index === 2 ? "1 / -1" : undefined,
              }}
              onClick={() =>
                openSettings(folder.view)
              }
            >
              <FolderIcon />
              {folder.name}
            </button>
          ))}
        </div>
      )}

      {isForm && (
        <form
          className="settings-form"
          onSubmit={(event) => {
            event.preventDefault();
            saveSettings();
          }}
        >
          <div className="form-heading">
            {year} — {className}
          </div>

          <div className="form-content">
            {view === "information" && (
              <>
                <div className="field">
                  <label htmlFor="class-year">
                    Academic Year
                  </label>
                  <input
                    id="class-year"
                    value={year ?? ""}
                    readOnly
                  />
                </div>

                <div className="field">
                  <label htmlFor="class-name">
                    Class Name
                  </label>
                  <input
                    id="class-name"
                    value={data.className}
                    dir="auto"
                    onChange={(event) =>
                      update(
                        "className",
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="class-teacher">
                    Class Teacher
                  </label>
                  <input
                    id="class-teacher"
                    value={data.classTeacher}
                    dir="auto"
                    onChange={(event) =>
                      update(
                        "classTeacher",
                        event.target.value
                      )
                    }
                  />
                </div>
              </>
            )}

            {view === "assessment" && (
              <div className="field">
                <label htmlFor="passing-percentage">
                  Default Passing Percentage (%)
                </label>

                <input
                  id="passing-percentage"
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={passingInput}
                  onChange={(event) => {
                    setPassingInput(
                      event.target.value
                    );
                    setSaved(false);
                    setError("");
                  }}
                />
              </div>
            )}

            {view === "report" && (
              <div className="report-options">
                {reportFields.map(([key, label]) => (
                  <label
                    key={key}
                    className="checkbox-row"
                  >
                    <input
                      type="checkbox"
                      checked={data.reportSettings[key]}
                      onChange={(event) =>
                        update("reportSettings", {
                          ...data.reportSettings,
                          [key]: event.target.checked,
                        })
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            )}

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
              type="submit"
              className="save-button"
            >
              Save Settings
            </button>
          </div>
        </form>
      )}

      <style jsx>{`
        .class-settings {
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
          font-weight: 600;
          cursor: pointer;
        }

        h1 {
          margin: 4px 0 8px;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
        }

        .folder-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          gap: 14px;
        }

        .folder-card {
          width: 100%;
          min-height: 130px;
          padding: 20px;
          border-radius: 12px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          font-size: 17px;
          font-weight: 600;
          text-align: center;
          cursor: pointer;
        }

        .folder-card:hover {
          filter: brightness(1.1);
        }

        .settings-form {
          border: 2px solid #173b79;
          border-radius: 12px;
          overflow: hidden;
        }

        .form-heading {
          padding: 14px 20px;
          background: #173b79;
          color: #ffffff;
          font-size: 16px;
          font-weight: 600;
        }

        .form-content {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 20px;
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

        .field input {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #9ca3af;
          border-radius: 6px;
          background: #ffffff;
          color: #111827;
          padding: 12px;
          font-size: 15px;
          font-family: inherit;
        }

        input[readonly] {
          background: #f3f4f6;
        }

        .report-options {
          border: 1px solid #94a3b8;
          border-radius: 8px;
          overflow: hidden;
        }

        .checkbox-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border-bottom: 1px solid #94a3b8;
        }

        .checkbox-row:last-child {
          border-bottom: none;
        }

        input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: #4c1d95;
          cursor: pointer;
        }

        .save-button {
          width: 100%;
          padding: 12px;
          background: #065f46;
          color: #ffffff;
          border: 1px solid #34d399;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .error {
          margin: 0;
          color: #b91c1c;
          font-size: 13px;
        }

        .success {
          margin: 0;
          color: #15803d;
          text-align: center;
          font-size: 14px;
          font-weight: 600;
        }

        .empty {
          grid-column: 1 / -1;
          text-align: center;
          color: #6b7280;
        }
      `}</style>
    </section>
  );
}
