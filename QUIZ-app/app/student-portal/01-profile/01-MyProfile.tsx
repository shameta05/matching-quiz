"use client";

import { useRef, useState, useEffect } from "react";

export default function MyProfile({ onSchoolSaved }: { onSchoolSaved?: (school: string) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);

  const [photo, setPhoto] = useState("");

  const [profile, setProfile] = useState({
    firstName: "Anisha",
    lastName: "",
    dob: "",
    email: "",
    phone: "",
    school: "SJKT Jenjarom",
    schoolEmail: "",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("eduvels.pupil-profile.EDU-DEMO-001.v1");
      if (saved) setProfile(previous => ({ ...previous, ...JSON.parse(saved) }));
    } catch { /* Keep demo defaults if storage is unavailable. */ }
  }, []);

  function updateField(
    field: keyof typeof profile,
    value: string
  ) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  return (
    <div className="student-profile-page">
      <div className="profile-container">

        <h1>My Profile</h1>

        {/* PROFILE PICTURE */}

        <div className="profile-picture">
          {photo ? (
            <img src={photo} alt="Profile picture" />
          ) : (
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#7045e8"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </svg>
          )}
        </div>

        {/* STUDENT ID */}

        <div className="student-id">
          ID: <strong>EDU-DEMO-001</strong>
        </div>

        {/* CHANGE PROFILE PICTURE */}

        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (!file) return;

            if (!file.type.startsWith("image/")) {
              alert("Please select an image.");
              return;
            }

            if (file.size > 5 * 1024 * 1024) {
              alert("Maximum image size is 5 MB.");
              return;
            }

            const reader = new FileReader();

            reader.onload = () => {
              setPhoto(String(reader.result));
            };

            reader.readAsDataURL(file);
          }}
        />

        <button
          type="button"
          className="change-button"
          onClick={() => fileInput.current?.click()}
        >
          Change
        </button>

        {/* PROFILE FORM */}

        <form
          className="profile-form"
          onSubmit={(event) => {
            event.preventDefault();
            try {
              localStorage.setItem("eduvels.pupil-profile.EDU-DEMO-001.v1", JSON.stringify(profile));
              onSchoolSaved?.(profile.school.trim());
              alert("Profile updated.");
            } catch { alert("Unable to save profile."); }
          }}
        >

          <div className="form-field">
            <label htmlFor="firstName">First Name</label>
            <input
              id="firstName"
              value={profile.firstName}
              placeholder="First name"
              required
              onChange={(e) =>
                updateField("firstName", e.target.value)
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="lastName">Last Name</label>
            <input
              id="lastName"
              value={profile.lastName}
              placeholder="Last name"
              onChange={(e) =>
                updateField("lastName", e.target.value)
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="dob">Date of Birth</label>
            <input
              id="dob"
              type="date"
              value={profile.dob}
              onChange={(e) =>
                updateField("dob", e.target.value)
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={profile.email}
              placeholder="Email address"
              onChange={(e) =>
                updateField("email", e.target.value)
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="phone">Phone Number</label>

            <div className="phone-field">
              <span>🇲🇾 +60</span>

              <input
                id="phone"
                type="tel"
                value={profile.phone}
                placeholder="Phone number"
                onChange={(e) =>
                  updateField("phone", e.target.value)
                }
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="school">
              School/Institution Name
            </label>

            <input
              id="school"
              value={profile.school}
              placeholder="School/Institution name"
              onChange={(e) =>
                updateField("school", e.target.value)
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="schoolEmail">
              School/Institution Email ID
            </label>

            <input
              id="schoolEmail"
              type="email"
              value={profile.schoolEmail}
              placeholder="School email address"
              onChange={(e) =>
                updateField("schoolEmail", e.target.value)
              }
            />
          </div>

          <div className="update-area">
            <button
              type="submit"
              className="update-button"
            >
              Update
            </button>
          </div>

        </form>
      </div>

      {/* PAGE DESIGN */}

      <style jsx>{`
        .student-profile-page {
          min-height: 100vh;
          background: #f6f5fa;
          padding: 35px 20px;
          font-family: Arial, sans-serif;
          color: #222222;
        }

        .profile-container {
          max-width: 850px;
          margin: 0 auto;
          padding: 30px;
          background: #ffffff;
          border: 1px solid #e2e2e8;
          border-radius: 14px;
          box-sizing: border-box;
        }

        h1 {
          font-size: 22px;
          font-weight: 600;
          text-align: center;
          margin: 0 0 22px;
        }

        .profile-picture {
          width: 90px;
          height: 90px;
          margin: 0 auto 15px;
          border-radius: 50%;
          background: #eee9fc;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .profile-picture img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .student-id {
          text-align: center;
          font-size: 16px;
          margin-bottom: 12px;
        }

        .student-id strong {
          color: #e11d48;
        }

        .change-button {
          display: block;
          margin: 0 auto 25px;
          padding: 12px 28px;
          background: #7045e8;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .profile-form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px 16px;
        }

        .form-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        label {
          font-size: 14px;
          font-weight: 600;
        }

        .form-field input {
          width: 100%;
          height: 48px;
          padding: 0 13px;
          border: 1px solid #c8c8ce;
          border-radius: 8px;
          background: #ffffff;
          font-size: 14px;
          color: #333333;
          outline: none;
          box-sizing: border-box;
        }

        .form-field input:focus {
          border-color: #7045e8;
          box-shadow: 0 0 0 2px #7045e820;
        }

        .phone-field {
          display: flex;
          align-items: center;
          height: 48px;
          border: 1px solid #c8c8ce;
          border-radius: 8px;
          padding-left: 12px;
          box-sizing: border-box;
        }

        .phone-field span {
          font-size: 14px;
          white-space: nowrap;
        }

        .phone-field input {
          border: none;
          height: 44px;
          min-width: 0;
          box-shadow: none;
        }

        .update-area {
          display: flex;
          align-items: flex-end;
        }

        .update-button {
          width: 100%;
          height: 48px;
          background: #7045e8;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }

        .change-button:hover,
        .update-button:hover {
          background: #5931cf;
        }

        @media (max-width: 600px) {
          .profile-form {
            grid-template-columns: 1fr;
          }

          .profile-container {
            padding: 20px;
          }

          .student-profile-page {
            padding: 15px;
          }
        }
      `}</style>
    </div>
  );
}