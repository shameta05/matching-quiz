
"use client";

import { useState } from "react";

export type TeacherProfileData = {
  teacherName: string;
  designation: string;
  contactNumber: string;
};

type Props = {
  profile: TeacherProfileData;
  onSave: (profile: TeacherProfileData) => void;
  onBack: () => void;
};

export default function TeacherProfile({
  profile,
  onSave,
  onBack,
}: Props) {
  const [data, setData] = useState<TeacherProfileData>({
    ...profile,
  });

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function update(
    field: keyof TeacherProfileData,
    value: string
  ) {
    setData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
    setError("");
  }

  function saveProfile() {
    if (!data.teacherName.trim()) {
      setError("Enter teacher name.");
      return;
    }

    onSave({
      teacherName: data.teacherName.trim(),
      designation: data.designation.trim(),
      contactNumber: data.contactNumber.trim(),
    });

    setError("");
    setSaved(true);
  }

  return (
    <section className="teacher-profile">
      <div className="top-row">
        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      <h1>TEACHER PROFILE</h1>

      <form
        className="profile-form"
        onSubmit={(event) => {
          event.preventDefault();
          saveProfile();
        }}
      >
        <div className="form-heading">
          Teacher Information
        </div>

        <div className="form-content">
          <div className="field">
            <label htmlFor="teacher-name">
              Teacher Name
            </label>

            <input
              id="teacher-name"
              value={data.teacherName}
              onChange={(event) =>
                update(
                  "teacherName",
                  event.target.value
                )
              }
              dir="auto"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="designation">
              Designation
            </label>

            <input
              id="designation"
              value={data.designation}
              onChange={(event) =>
                update(
                  "designation",
                  event.target.value
                )
              }
              dir="auto"
            />
          </div>

          <div className="field">
            <label htmlFor="contact-number">
              Contact Number
            </label>

            <input
              id="contact-number"
              type="tel"
              value={data.contactNumber}
              onChange={(event) =>
                update(
                  "contactNumber",
                  event.target.value
                )
              }
            />
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {saved && (
            <p className="success" role="status">
              ✓ Profile saved
            </p>
          )}

          <button
            type="submit"
            className="save-button"
          >
            Save Profile
          </button>
        </div>
      </form>

      <style jsx>{`
        .teacher-profile {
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

        .profile-form {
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

        input {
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

        input:focus {
          outline: 2px solid #a78bfa;
          border-color: #7c3aed;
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
      `}</style>
    </section>
  );
}
