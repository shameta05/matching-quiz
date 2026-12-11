"use client";

import { useEffect, useState } from "react";
import { loadAssignments } from "../../shared/AssignmentStorage";
import { loadTeacherPortalData } from "../../teacher-portal/12-utils/TeacherPortalStorage";

const sharingOptions = [
  "My Classes",
  "My Friends",
  "Friends of Friends",
  "Specific Teachers",
  "Public",
] as const;

type ShareOption = (typeof sharingOptions)[number];

type ClassItem = {
  id: string;
  name: string;
  code?: string;
};

type TeacherItem = {
  id: string;
  name: string;
  email: string;
};

export type SharingDetails = {
  shareWith: ShareOption[];
  classIds: string[];
  teacherIds: string[];
  permissions: Record<string, string[]>;
};

type Props = {
  classes?: ClassItem[];
  teachers?: TeacherItem[];
  onChange?: (details: SharingDetails) => void;
  initialData?: SharingDetails;
  resourceId?: string;
  onConfirmClasses?: (details: SharingDetails) => Promise<boolean>;
};

export default function ShareMiniQuiz({
  classes: suppliedClasses,
  teachers = [],
  onChange,
  initialData,
  resourceId,
  onConfirmClasses,
}: Props) {
  const [portalClasses, setPortalClasses] = useState<ClassItem[]>([]);
  const [classError, setClassError] = useState("");
  const classes = suppliedClasses ?? portalClasses;

  useEffect(() => {
    function refresh() {
      try {
        const data = loadTeacherPortalData("demo-teacher");
        const items: ClassItem[] = [];
        for (const year of Object.keys(data.classes).map(Number).sort((a, b) => b - a)) {
          for (const className of data.classes[year] ?? []) {
            const classKey = JSON.stringify([year, className]);
            for (const subject of data.subjects[classKey] ?? []) {
              items.push({
                id: JSON.stringify([year, className, subject]),
                name: `${year} · ${className} · ${subject}`,
                code: ({ "BAHASA TAMIL": "BT", "BAHASA MELAYU": "BM", "BAHASA CINA": "BC" } as Record<string, string>)[subject.trim().toUpperCase()] ?? subject.trim().split(/\s+/).map(word => Array.from(word)[0] ?? "").join("").toUpperCase().slice(0, 5),
              });
            }
          }
        }
        setPortalClasses(items);
        setClassError("");
      } catch {
        setPortalClasses([]);
        setClassError("Unable to read Manage Class. Check the Teacher Portal data.");
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const [open, setOpen] = useState(false);
  const [activePopup, setActivePopup] = useState<ShareOption | null>(null);
  const [search, setSearch] = useState("");

  const [localSharing, setSharing] =
    useState<SharingDetails>({
      shareWith: [],
      classIds: [],
      teacherIds: [],
      permissions: {},
      ...initialData,
    });

  const sharing = localSharing;

  function update(next: SharingDetails) {
    const shareWith = next.shareWith.filter(
      option => option !== "My Classes"
    );

    const updated: SharingDetails = {
      ...next,
      shareWith: next.classIds.length
        ? [...shareWith, "My Classes"]
        : shareWith,
    };

    setSharing(updated);
    onChange?.(updated);
  }

  function toggleOption(option: ShareOption) {
    const selected = sharing.shareWith.includes(option);
    if (option === "My Classes" && selected) {
      setActivePopup(option);
      return;
    }
    setActivePopup(selected ? null : option);

    const permissions = { ...sharing.permissions };

    if (selected) {
      delete permissions[option];
    }

    update({
      ...sharing,
      shareWith: selected
        ? sharing.shareWith.filter((item) => item !== option)
        : [...sharing.shareWith, option],

      classIds: sharing.classIds,

      teacherIds:
        selected && option === "Specific Teachers"
          ? []
          : sharing.teacherIds,

      permissions,
    });
  }

  const [removedClasses, setRemovedClasses] =
    useState<string[]>([]);

  function readAssignedClasses() {
    if (!resourceId) return [];
    return loadAssignments()
      .filter(a =>
        a.resourceId === resourceId &&
        a.assigningTeacherId === "demo-teacher" &&
        a.activityType === "Mini Quiz" &&
        a.status === "Active"
      )
      .map(a => JSON.stringify([
        a.academicYear, a.className, a.subjectName
      ]));
  }

  const [originalClassIds, setOriginalClassIds] =
    useState<string[]>(readAssignedClasses);

  const lockedClasses = originalClassIds
    .filter(id => !removedClasses.includes(id));

  function removeSharedClass(id: string) {
    if (!window.confirm(
      "Remove this subject from sharing?"
    )) return;

    setRemovedClasses(previous => [...previous, id]);

    update({
      ...sharing,
      classIds: sharing.classIds.filter(item => item !== id),
    });
  }

  function toggleClass(id: string) {
    if (lockedClasses.includes(id)) return;

    update({
      ...sharing,
      classIds: sharing.classIds.includes(id)
        ? sharing.classIds.filter((item) => item !== id)
        : [...sharing.classIds, id],
    });
  }

  function toggleTeacher(id: string) {
    update({
      ...sharing,
      teacherIds: sharing.teacherIds.includes(id)
        ? sharing.teacherIds.filter((item) => item !== id)
        : [...sharing.teacherIds, id],
    });
  }

  function togglePermission(
    option: ShareOption,
    permission: string
  ) {
    const current = sharing.permissions[option] || [];

    update({
      ...sharing,
      permissions: {
        ...sharing.permissions,
        [option]: current.includes(permission)
          ? current.filter((item) => item !== permission)
          : [...current, permission],
      },
    });
  }

  const filteredTeachers = teachers.filter((teacher) =>
    `${teacher.name} ${teacher.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const allClassesSelected =
    classes.length > 0 &&
    classes.every((cls) =>
      sharing.classIds.includes(cls.id)
    );

  return (
    <div className="sharing-container">
      <label className="main-label">
        Share with
      </label>

      <button
        type="button"
        className="dropdown-button"
        aria-expanded={open}
        onClick={() => { setOpen(!open); setActivePopup(null); }}
      >
        <span>
          {sharing.shareWith.length > 0
            ? sharing.shareWith.join(", ")
            : "Select share with"}
        </span>

        <span>{open ? "⌃" : "⌄"}</span>
      </button>

      {open && (
        <div className="sharing-layout">
        <div className="dropdown-options">
          {sharingOptions.map((option) => (
            <div className={`option-row ${activePopup === option ? "active-option" : ""}`} key={option}>
            {option === "My Classes" ? (
              <button
                type="button"
                className="checkbox-row"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  flex: 1,
                  textAlign: "left",
                  color: "inherit",
                  font: "inherit"
                }}
                onClick={() => setActivePopup("My Classes")}
              >
                My Classes
              </button>
            ) : (
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={sharing.shareWith.includes(option)}
                  onChange={() => toggleOption(option)}
                />
                {option}
              </label>
            )}
            {(option === "My Classes" || sharing.shareWith.includes(option)) && (
              <button type="button" className="reopen-button" aria-label={`Open ${option} settings`} onClick={() => setActivePopup(option)}>›</button>
            )}
            </div>
          ))}

          <button
            type="button"
            className="done-button"
            onClick={() => { update(sharing); setOpen(false); setActivePopup(null); }}
          >
            DONE
          </button>
        </div>

      {sharingOptions.filter((option) => option === activePopup).map((option) => (
        <section className="sharing-box" key={option}>
          <div className="box-header">
            <h3>{option}</h3>

            <button
              type="button"
              className="remove-button"
              onClick={() => setActivePopup(null)}
            >
              ×
            </button>
          </div>

          {option === "My Classes" ? (
            <>
              <p className="description">
                Select the academic year, class and subject for this quiz.
              </p>

              {classes.length === 0 ? (
                <div className="notice">
                  {classError || "No subjects available. Add a class and subject under Manage Class."}
                </div>
              ) : (
                <>
                  <label className="checkbox-row select-all">
                    <input
                      type="checkbox"
                      checked={allClassesSelected}
                      onChange={() =>
                        update({
                          ...sharing,
                          classIds: allClassesSelected
                            ? [...lockedClasses]
                            : Array.from(new Set([
                                ...lockedClasses,
                                ...classes.map(cls => cls.id)
                              ])),
                        })
                      }
                    />

                    Select All Subjects
                  </label>

                  <div className="class-grid">
                    {classes.map((cls) => (
                      <label
                        key={cls.id}
                        className={
                          "class-card" +
                          (lockedClasses.includes(cls.id)
                            ? " shared-locked"
                            : "")
                        }
                      >
                        <input
                          type="checkbox"
                          checked={sharing.classIds.includes(
                            cls.id
                          )}
                          disabled={lockedClasses.includes(cls.id)}
                          onChange={() => toggleClass(cls.id)}
                        />

                        {cls.code && <span className="subject-code">{cls.code}</span>}
                        <span className="subject-label">{cls.name}</span>

                        {lockedClasses.includes(cls.id) && (
                          <button
                            type="button"
                            className="remove-shared-class"
                            title="Remove sharing"
                            aria-label={"Remove sharing: " + cls.name}
                            onClick={event => {
                              event.preventDefault();
                              event.stopPropagation();
                              removeSharedClass(cls.id);
                            }}
                          >
                            <svg width="16" height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round">
                              <path d="M3 6h18M9 6V3h6v3"/>
                              <path d="M5 6l1 15h12l1-15"/>
                              <path d="M10 10v7M14 10v7"/>
                            </svg>
                          </button>
                        )}
                      </label>
                    ))}
                  </div>

                  <p className="selected-count">
                    {sharing.classIds.filter(id => classes.some(cls => cls.id === id)).length} subject(s)
                    selected
                  </p>
                </>
              )}

              <div className="attempt-box">
                Selected subjects will be saved with the quiz sharing settings.
              </div>
            </>
          ) : (
            <>
              {option === "Specific Teachers" && (
                <div className="teacher-section">
                  <label>Search Teachers</label>

                  <input
                    className="teacher-search"
                    type="search"
                    placeholder="Search by name or email"
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
                  />

                  {filteredTeachers.length === 0 && (
                    <p className="description">
                      No matching teachers available.
                    </p>
                  )}

                  {filteredTeachers.map((teacher) => (
                    <label
                      key={teacher.id}
                      className="class-card"
                    >
                      <input
                        type="checkbox"
                        checked={sharing.teacherIds.includes(
                          teacher.id
                        )}
                        onChange={() =>
                          toggleTeacher(teacher.id)
                        }
                      />

                      <span>
                        {teacher.name}
                        <small>{teacher.email}</small>
                      </span>
                    </label>
                  ))}
                </div>
              )}

              {option === "Public" && (
                <p className="description">
                  Publish this quiz in the Global
                  Quiz library when it is ready.
                </p>
              )}

              <h4>Sharing Permissions</h4>

              <div className="permission-grid">
                {(option === "Public"
                  ? [
                      "Can View",
                      "Can Attempt",
                      "Can Duplicate",
                    ]
                  : [
                      "Can View",
                      "Can Edit",
                      "Can Duplicate",
                      "Can Reshare",
                    ]
                ).map((permission) => (
                  <label
                    className="permission-card"
                    key={permission}
                  >
                    <input
                      type="checkbox"
                      checked={(
                        sharing.permissions[option] || []
                      ).includes(permission)}
                      onChange={() =>
                        togglePermission(option, permission)
                      }
                    />

                    {permission}
                  </label>
                ))}
              </div>
            </>
          )}
          <button type="button" className="done-button" onClick={async () => {
            try {
              if (option === "My Classes" && onConfirmClasses) {
                const success = await onConfirmClasses(sharing);
                if (!success) return;
                setOriginalClassIds(readAssignedClasses());
              }
              update(sharing);
              setActivePopup(null);
            } catch (error) {
              alert(error instanceof Error ? error.message : "Unable to save sharing.");
            }
          }}>OK</button>
        </section>
      ))}
      </div>
      )}

      {sharing.shareWith.length === 0 && (
        <p className="private-note">
          No sharing selected. The quiz remains private.
        </p>
      )}

      <style jsx>{`
        .sharing-container {
          width: 100%;
          color: #344054;
          font-family: Arial, sans-serif;
        }

        .main-label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 12px;
          color: #53647d;
        }

        .dropdown-button {
          width: 100%;
          max-width: 600px;
          min-height: 44px;
          padding: 12px 15px;
          border: 1px solid #d5d5d5;
          border-radius: 5px;
          background: white;
          color: #53647d;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          text-align: left;
          font-size: 14px;
          cursor: pointer;
        }

        .dropdown-options {
          max-width: 600px;
          box-sizing: border-box;
          margin-top: 6px;
          padding: 15px;
          border: 1px solid #dcd2fa;
          border-radius: 8px;
          background: white;
          box-shadow: 0 5px 15px #7043e815;
        }

        .checkbox-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          font-size: 14px;
          cursor: pointer;
        }

        .checkbox-row:hover {
          background: #f5f0ff;
          border-radius: 6px;
        }

        input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: #7043e8;
          cursor: pointer;
          flex-shrink: 0;
        }

        .done-button {
          background: #7043e8;
          color: white;
          border: none;
          border-radius: 6px;
          padding: 10px 25px;
          margin-top: 12px;
          cursor: pointer;
        }

        .sharing-box {
          margin-top: 20px;
          padding: 20px;
          background: #faf8ff;
          border: 1px solid #dcd2fa;
          border-radius: 12px;
        }

        .box-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        h3 {
          margin: 0;
          color: #7043e8;
          font-size: 18px;
          font-weight: bold;
        }

        h4 {
          font-size: 14px;
          font-weight: 600;
          margin: 20px 0 12px;
        }

        .remove-button {
          border: none;
          background: #eee7ff;
          color: #7043e8;
          width: 30px;
          height: 30px;
          border-radius: 6px;
          font-size: 22px;
          cursor: pointer;
        }

        .description {
          color: #71809b;
          font-size: 13px;
          margin: 15px 0;
        }

        .class-grid,
        .permission-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          gap: 12px;
        }

        .class-card,
        .permission-card {
          display: flex;
          align-items: center;
          gap: 12px;
          background: white;
          border: 1px solid #e2dcef;
          border-radius: 7px;
          padding: 13px;
          font-size: 14px;
          cursor: pointer;
        }

        .class-card:has(input:checked),
        .permission-card:has(input:checked) {
          background: #eee7ff;
          border-color: #7043e8;
        }

        .select-all {
          font-weight: bold;
          color: #7043e8;
          margin-bottom: 12px;
        }

        .selected-count {
          color: #16865d;
          font-size: 14px;
          font-weight: 600;
          margin-top: 15px;
        }

        .attempt-box {
          margin-top: 15px;
          background: #e3f5ed;
          color: #16794e;
          padding: 13px;
          border-radius: 7px;
          font-size: 13px;
        }

        .notice {
          background: #fff8e6;
          color: #936b16;
          border: 1px solid #f0dfa9;
          padding: 15px;
          border-radius: 7px;
          font-size: 13px;
        }

        .teacher-section {
          margin-top: 20px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .teacher-search {
          padding: 12px;
          border: 1px solid #dcd2fa;
          border-radius: 5px;
          background: white;
          color: #344054;
          font-size: 14px;
        }

        small {
          display: block;
          color: #71809b;
          margin-top: 5px;
        }

        .private-note {
          color: #8993a5;
          font-size: 12px;
          margin-top: 12px;
        }

        @media (max-width: 700px) {
          .class-grid,
          .permission-grid {
            grid-template-columns: 1fr;
          }
        }
        .sharing-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          align-items: start;
          gap: 14px;
          margin-top: 6px;
        }
        .dropdown-button { width: calc((100% - 14px) / 2); max-width: none; }
        .dropdown-options { max-width: none; margin-top: 0; }
        .option-row { display: flex; align-items: center; border-radius: 6px; }
        .option-row .checkbox-row { flex: 1; }
        .active-option { background: #eee7ff; }
        .reopen-button { border: 0; background: transparent; color: #7043e8; font-size: 24px; padding: 4px 12px; cursor: pointer; }
        .sharing-box { margin-top: 0; padding: 16px; background: white; box-shadow: 0 6px 20px #7043e820; max-height: 340px; overflow-y: auto; }
        .class-grid, .permission-grid { grid-template-columns: 1fr; gap: 8px; }
        .permission-card, .class-card { padding: 9px; }
        @media (max-width: 700px) {
          .sharing-layout { grid-template-columns: 1fr; }
          .dropdown-button { width: 100%; }
        }
        /* Compact Eduvels sharing controls */
        .sharing-layout { grid-template-columns: minmax(0, 280px) minmax(0, 250px); gap: 10px; }
        .dropdown-button { width: 280px; max-width: 100%; min-height: 38px; padding: 8px 10px; font-size: 13px; box-sizing: border-box; }
        .dropdown-button span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .dropdown-options { padding: 8px; border-radius: 6px; min-width: 0; }
        .checkbox-row { gap: 8px; padding: 6px 8px; min-height: 32px; box-sizing: border-box; font-size: 13px; }
        input[type="checkbox"] { width: 15px; height: 15px; margin: 0; }
        .reopen-button { font-size: 19px; padding: 2px 8px; }
        .sharing-box { padding: 12px; border-radius: 6px; max-height: none; overflow: visible; min-width: 0; }
        h3 { font-size: 14px; }
        h4 { font-size: 12px; margin: 12px 0 6px; }
        .remove-button { width: 23px; height: 23px; font-size: 17px; }
        .permission-grid, .class-grid { gap: 2px; }
        .class-card, .permission-card { border: none; border-radius: 4px; padding: 6px 4px; gap: 8px; font-size: 13px; min-height: 30px; box-sizing: border-box; overflow-wrap: anywhere; }
        .class-grid, .teacher-section { max-height: 240px; overflow-y: auto; }
        .done-button { padding: 6px 15px; margin-top: 8px; font-size: 12px; border-radius: 4px; }
        .description, .selected-count { font-size: 12px; margin: 8px 0; }
        .attempt-box, .notice { padding: 8px; margin-top: 8px; font-size: 12px; }
        .select-all { margin-bottom: 4px; }
        .teacher-section { margin-top: 10px; gap: 6px; }
        .teacher-search { width: 100%; box-sizing: border-box; padding: 7px; font-size: 12px; }
        @media (max-width: 700px) {
          .sharing-layout { grid-template-columns: minmax(0, 280px); }
        }

        .subject-code { flex: 0 0 auto; min-width: 28px; padding: 3px 5px; border-radius: 4px; background: #5b21b6; color: white; font-size: 11px; font-weight: 700; text-align: center; }
        .class-card.shared-locked {
          background: #e5e7eb !important;
          border-color: #d1d5db !important;
          color: #6b7280 !important;
          cursor: default;
        }

        .shared-locked input[type="checkbox"] {
          accent-color: #9ca3af;
          cursor: not-allowed;
        }

        .shared-locked .subject-code {
          background: #9ca3af !important;
        }

        .remove-shared-class {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-left: auto;
          flex-shrink: 0;
          width: 28px;
          height: 28px;
          background: white;
          color: #dc2626;
          border: 1px solid #fecaca;
          border-radius: 5px;
          cursor: pointer;
        }

        .remove-shared-class:hover {
          background: #fee2e2;
        }

        .subject-label { min-width: 0; overflow-wrap: anywhere; font-size: 12px; }
        /* Bordered compact sharing panels */
        .sharing-layout { grid-template-columns: minmax(0, 280px) minmax(0, 310px); gap: 12px; }
        .main-label, .dropdown-button, .checkbox-row, .class-card, .permission-card { font-size: 12px; }
        .dropdown-button, .dropdown-options, .sharing-box { border: 1px solid #a78bfa; border-radius: 8px; }
        .dropdown-options, .sharing-box { padding: 10px; box-sizing: border-box; }
        .option-row { border: 1px solid #ddd6fe; margin-bottom: 5px; border-radius: 6px; }
        .active-option { border-color: #8b5cf6; }
        .box-header { background: #5b21b6; border-radius: 6px; padding: 8px 10px; }
        .box-header h3 { color: white; font-size: 13px; }
        .class-grid, .permission-grid { gap: 6px; }
        .class-card, .permission-card { border: 1px solid #c4b5fd; border-radius: 6px; padding: 8px; min-height: 34px; line-height: 1.45; }
        .class-card:has(input:checked), .permission-card:has(input:checked) { border-color: #7c3aed; background: #ede9fe; }
        .select-all { border: 1px solid #ddd6fe; border-radius: 6px; margin: 6px 0; }
        .done-button { width: 100%; background: #5b21b6; min-height: 30px; font-weight: 600; border-radius: 6px; }
        .attempt-box { border: 1px solid #a7d9c2; }
        @media (max-width: 700px) { .sharing-layout { grid-template-columns: minmax(0, 310px); } }
      `}</style>
    </div>
  );
}
