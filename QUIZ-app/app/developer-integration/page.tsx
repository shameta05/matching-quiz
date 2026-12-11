
"use client";

import Link from "next/link";

const modules = [
  {
    number: "01",
    title: "Teacher Portal",
    icon: "👩‍🏫",
    route: "/teacher-portal",
    color: "#7541B5",
    background: "#F3EAFF",
    description: "Class management and pupil monitoring",
    features: [
      "Manage Class",
      "Pupil Management",
      "Assignments",
      "Results & Reports",
      "Settings",
    ],
  },
  {
    number: "02",
    title: "Pupil Portal",
    icon: "🎓",
    route: "/student-portal",
    color: "#2563EB",
    background: "#EAF2FF",
    description: "Pupil activities and achievements",
    features: [
      "Home",
      "My Teachers",
      "Assigned Activities",
      "Results",
      "My Achievements",
    ],
  },
  {
    number: "03",
    title: "Quiz Test",
    icon: "📝",
    route: "/mini-quiz",
    color: "#16805D",
    background: "#E8F8EF",
    description: "Assessment creation and delivery",
    features: [
      "Quiz Settings",
      "Question Types",
      "Teacher View",
      "Pupil View",
      "Marking & Results",
    ],
  },
  {
    number: "04",
    title: "Mini Quiz",
    icon: "🎮",
    route: "/mini-quiz",
    color: "#C47719",
    background: "#FFF3E2",
    description: "Interactive educational games",
    features: [
      "Game Selection",
      "Game Settings",
      "Game Builders",
      "Pupil View",
      "Scores & Results",
    ],
  },
];

export default function DeveloperIntegrationPage() {
  return (
    <main className="integration-page">
      <header className="header">
        <div>
          <h1>EDUVELS</h1>
          <p>Developer Integration Centre</p>
        </div>

        <span className="header-label">
          Developer Reference
        </span>
      </header>

      <div className="container">
        <div className="page-title">
          <h2>Integration Modules</h2>
          <p>
            Teacher Portal, Pupil Portal, Quiz Test and Mini Quiz
          </p>
        </div>

        <div className="module-grid">
          {modules.map((module) => (
            <section
              key={module.number}
              className="module-card"
              style={{
                background: module.background,
                borderColor: module.color,
              }}
            >
              <div className="module-heading">
                <span className="module-icon">
                  {module.icon}
                </span>

                <span
                  className="module-number"
                  style={{ color: module.color }}
                >
                  MODULE {module.number}
                </span>
              </div>

              <h3 style={{ color: module.color }}>
                {module.title}
              </h3>

              <p className="description">
                {module.description}
              </p>

              <div className="features">
                {module.features.map((feature) => (
                  <div key={feature} className="feature">
                    <span style={{ color: module.color }}>
                      ✓
                    </span>

                    {feature}
                  </div>
                ))}
              </div>

              <Link
                href={module.route}
                className="preview-button"
                style={{ background: module.color }}
              >
                Open Live Preview →
              </Link>
            </section>
          ))}
        </div>

        <section className="flow-section">
          <h2>System Integration Flow</h2>

          <div className="flow">
            <div className="flow-box purple">
              Teacher Portal
            </div>

            <span className="arrow">→</span>

            <div className="flow-box green">
              Assign Activity
            </div>

            <span className="arrow">→</span>

            <div className="flow-box blue">
              Pupil Portal
            </div>

            <span className="arrow">→</span>

            <div className="flow-box orange">
              Submit
            </div>

            <span className="arrow">→</span>

            <div className="flow-box purple">
              Teacher Results
            </div>
          </div>
        </section>

        <footer>
          EDUVELS · Developer Integration Centre
        </footer>
      </div>

      <style jsx>{`
        .integration-page {
          min-height: 100vh;
          background: #f7f8fc;
          color: #1e293b;
          font-family: Arial, sans-serif;
        }

        .header {
          background: #6536a5;
          color: white;
          padding: 24px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .header h1 {
          font-size: 30px;
          font-weight: 800;
          margin: 0;
          letter-spacing: 2px;
        }

        .header p {
          margin: 6px 0 0;
          font-size: 15px;
        }

        .header-label {
          background: rgba(255, 255, 255, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.4);
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 13px;
        }

        .container {
          max-width: 1250px;
          margin: auto;
          padding: 30px;
        }

        .page-title {
          margin-bottom: 25px;
        }

        .page-title h2 {
          font-size: 25px;
          font-weight: 700;
          margin: 0 0 8px;
        }

        .page-title p {
          color: #64748b;
          font-size: 14px;
        }

        .module-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }

        .module-card {
          border: 1.5px solid;
          border-radius: 16px;
          padding: 25px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
        }

        .module-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .module-icon {
          font-size: 38px;
        }

        .module-number {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .module-card h3 {
          font-size: 23px;
          font-weight: 700;
          margin: 15px 0 8px;
        }

        .description {
          color: #475569;
          font-size: 14px;
          margin: 0 0 18px;
        }

        .features {
          background: rgba(255, 255, 255, 0.7);
          border-radius: 10px;
          padding: 15px;
          margin-bottom: 20px;
          flex: 1;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 7px 0;
          font-size: 14px;
        }

        .feature span {
          font-weight: bold;
        }

        .module-card :global(.preview-button) {
          display: block;
          color: white;
          text-align: center;
          text-decoration: none;
          padding: 13px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 14px;
          transition: opacity 0.2s;
        }

        .module-card :global(.preview-button:hover) {
          opacity: 0.85;
        }

        .flow-section {
          margin-top: 30px;
          padding: 25px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
        }

        .flow-section h2 {
          font-size: 19px;
          font-weight: 700;
          margin: 0 0 22px;
        }

        .flow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .flow-box {
          padding: 15px 18px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 700;
          text-align: center;
        }

        .purple {
          background: #f3eaff;
          color: #7541b5;
        }

        .green {
          background: #e8f8ef;
          color: #16805d;
        }

        .blue {
          background: #eaf2ff;
          color: #2563eb;
        }

        .orange {
          background: #fff3e2;
          color: #c47719;
        }

        .arrow {
          color: #94a3b8;
          font-size: 22px;
        }

        footer {
          text-align: center;
          color: #94a3b8;
          padding: 30px 0 10px;
          font-size: 12px;
        }

        @media (max-width: 700px) {
          .module-grid {
            grid-template-columns: 1fr;
          }

          .header {
            padding: 20px;
            flex-wrap: wrap;
          }

          .container {
            padding: 16px;
          }

          .flow {
            flex-direction: column;
          }

          .arrow {
            transform: rotate(90deg);
          }

          .flow-box {
            width: 100%;
          }
        }
      `}</style>
    </main>
  );
}
