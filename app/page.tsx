"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";

type Modal =
  | { type: "import" }
  | { type: "material" }
  | { type: "need"; title: string; source: string; material: string }
  | { type: "cohort"; name: string; owner: string };

type Material = {
  title: string;
  status: "Draft" | "Ready" | "Live";
  size: string;
  focus: string;
};

const needs = [
  {
    title: "Refund exception judgment",
    source: "Zendesk, QA and Slack",
    evidence: "Escalations up 31% and 14 QA misses in the last 7 days.",
    impact: "High",
    owner: "Nadia",
    status: "ready to train",
    action: "Create scenario lab",
    material: "Refund exception scenario lab",
  },
  {
    title: "Billing handoff completeness",
    source: "Intercom and Gmail",
    evidence: "Context is missing in 22% of reopened billing cases.",
    impact: "Medium",
    owner: "Raka",
    status: "needs review",
    action: "Build checklist",
    material: "Billing handoff checklist",
  },
  {
    title: "Setup guide comprehension",
    source: "the knowledge base and CSAT",
    evidence: "Agents send the setup article often, yet customers still reopen setup tickets.",
    impact: "Medium",
    owner: "Maya",
    status: "material in draft",
    action: "Refresh lesson",
    material: "Setup guide lesson refresh",
  },
];

const cohorts = [
  {
    name: "June B2B Support Ramp",
    owner: "Nadia",
    stage: "Live queue, week 2",
    attendance: "94%",
    lift: "+23 pts",
    risk: "Low",
  },
  {
    name: "Billing Edge Case Clinic",
    owner: "Raka",
    stage: "Certification review",
    attendance: "89%",
    lift: "+18 pts",
    risk: "Medium",
  },
  {
    name: "Vendor Team QA Reset",
    owner: "Maya",
    stage: "30-day follow-up",
    attendance: "91%",
    lift: "+14 pts",
    risk: "Low",
  },
];

const initialMaterials: Material[] = [
  { title: "Refund exception scenario lab", status: "Ready", size: "4 simulations", focus: "Refund judgment" },
  { title: "Billing handoff checklist", status: "Draft", size: "12 checks", focus: "Handoff quality" },
  { title: "Launch readiness quiz", status: "Live", size: "18 questions", focus: "Product release" },
];

const outcomes = [
  ["QA score", "86", "+9 pts"],
  ["Escalation rate", "7.8%", "−3.1 pts"],
  ["Reopen rate", "11.4%", "−1.2 pts"],
  ["CSAT", "4.62", "+0.21"],
];

const schedule = [
  ["09:30", "Refund Exceptions Lab", "12 attending"],
  ["13:00", "Release Ticket Simulation", "Pre-test open"],
  ["16:00", "QA Calibration Review", "Scorecards ready"],
];

const initialSources = [
  ["Zendesk", "08:12"],
  ["Intercom", "08:12"],
  ["Knowledge base", "07:55"],
  ["Slack", "08:20"],
  ["Google Calendar", "08:01"],
  ["Gmail", "08:18"],
] as const;

const nav = [
  ["Overview", "overview"],
  ["Needs", "needs"],
  ["Today", "today"],
  ["Cohorts", "cohorts"],
  ["Materials", "materials"],
  ["Data sources", "sources"],
] as const;

const ranges = ["7 days", "30 days", "90 days"];

function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-10% 0px -60% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

function NavLinks({ active }: { active: string }) {
  return (
    <>
      {nav.map(([label, id]) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
          {label}
        </a>
      ))}
    </>
  );
}

export default function Home() {
  const [modal, setModal] = useState<Modal | null>(null);
  const [range, setRange] = useState("30 days");
  const [materials, setMaterials] = useState<Material[]>(initialMaterials);
  const [sources, setSources] = useState<Record<string, string>>(
    Object.fromEntries(initialSources),
  );
  const [announcement, setAnnouncement] = useState("");
  const active = useActiveSection(nav.map(([, id]) => id));

  function addMaterial(material: Material) {
    setMaterials((current) =>
      current.some((m) => m.title === material.title) ? current : [...current, material],
    );
    setAnnouncement(`“${material.title}” is in the material pipeline as a draft.`);
  }

  function syncSource(name: string) {
    const now = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    setSources((current) => ({ ...current, [name]: now }));
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <a className="brand" href="#overview">
          <span className="mark" aria-hidden="true">ST</span>
          <span>Support Trainer OS</span>
        </a>
        <nav className="nav" aria-label="Sections">
          <NavLinks active={active} />
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <a className="brand brand-compact" href="#overview">
            <span className="mark" aria-hidden="true">ST</span>
            <span>Support Trainer OS</span>
          </a>
          <h1>Training needs</h1>
          <div className="topbar-actions">
            <div className="segmented" role="group" aria-label="Reporting period">
              {ranges.map((item) => (
                <button
                  type="button"
                  aria-pressed={range === item}
                  key={item}
                  onClick={() => setRange(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <button type="button" className="button" onClick={() => setModal({ type: "import" })}>
              Sync data
            </button>
          </div>
          <nav className="nav nav-inline" aria-label="Sections">
            <NavLinks active={active} />
          </nav>
        </header>

        <p className="status-line" role="status">
          {announcement}
        </p>

        <section className="focus" id="overview" aria-labelledby="focus-title">
          <div className="focus-main">
            <h2 id="focus-title">
              Train{" "}
              <span className="marked">
                refund judgment
                <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M14 34C10 14 74 5 124 7c46 2 72 12 68 27-4 17-60 22-104 20C42 52 6 46 12 28c4-10 22-17 44-20" />
                </svg>
              </span>{" "}
              before the next QA cycle.
            </h2>
            <p>
              It isn&rsquo;t the biggest topic by volume. It carries the most
              risk: it drives escalations, refunds given outside policy, and
              customers who say they&rsquo;ll cancel.
            </p>
            <div className="actions">
              <button
                type="button"
                className="button button-accent"
                onClick={() =>
                  setModal({
                    type: "need",
                    title: needs[0].title,
                    source: needs[0].source,
                    material: needs[0].material,
                  })
                }
              >
                Review the refund plan
              </button>
              <a className="text-link" href="#needs">
                See all three needs
              </a>
            </div>
          </div>
          <p className="confidence">
            <strong>94%</strong> confident in this call, from ticket topics, QA
            misses, escalation notes and support-lead comments in Slack.
          </p>
        </section>

        <section className="figures" aria-labelledby="figures-title">
          <h2 id="figures-title" className="visually-hidden">
            Summary
          </h2>
          <p className="figures-period">Last {range}</p>
          <dl>
            <div>
              <dt>Open needs</dt>
              <dd>8</dd>
              <dd className="figure-note">3 high priority</dd>
            </div>
            <div>
              <dt>Active trainees</dt>
              <dd>53</dd>
              <dd className="figure-note">11 joined this week</dd>
            </div>
            <div>
              <dt>Average post-test lift</dt>
              <dd>19 pts</dd>
              <dd className="figure-note">across 3 cohorts</dd>
            </div>
            <div>
              <dt>Survey score</dt>
              <dd>4.4 / 5</dd>
              <dd className="figure-note">from 28 responses</dd>
            </div>
          </dl>
        </section>

        <div className="columns">
          <section className="surface needs" id="needs" aria-labelledby="needs-title">
            <h2 id="needs-title">What to train next</h2>
            <p className="section-note">Ranked by risk to customers, not by ticket volume.</p>
            <ol className="needs-list">
              {needs.map((need) => (
                <li className="need" key={need.title}>
                  <div>
                    <h3>
                      {need.title}{" "}
                      <span className={need.impact === "High" ? "impact impact-high" : "impact"}>
                        {need.impact} impact
                      </span>
                    </h3>
                    <p>{need.evidence}</p>
                    <p className="need-meta">
                      Seen in {need.source}. {need.owner} owns it, {need.status}.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="button"
                    onClick={() =>
                      setModal({
                        type: "need",
                        title: need.title,
                        source: need.source,
                        material: need.material,
                      })
                    }
                  >
                    {need.action}
                  </button>
                </li>
              ))}
            </ol>
          </section>

          <div className="side">
            <section id="today" aria-labelledby="today-title">
              <h2 id="today-title">Today</h2>
              <ul className="schedule">
                {schedule.map(([time, title, note]) => (
                  <li key={title}>
                    <time dateTime={time}>{time}</time>
                    <div>
                      <strong>{title}</strong>
                      <span>{note}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section id="impact" aria-labelledby="impact-title">
              <h2 id="impact-title">After 90 days</h2>
              <p className="section-note">Trained agents against where they started.</p>
              <dl className="impact-list">
                {outcomes.map(([label, value, delta]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {value} <span>{delta}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>

        <div className="columns columns-even">
          <section className="surface" id="cohorts" aria-labelledby="cohorts-title">
            <h2 id="cohorts-title">Cohorts</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Group</th>
                    <th scope="col" className="num">Attendance</th>
                    <th scope="col" className="num">Post-test lift</th>
                    <th scope="col">Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {cohorts.map((cohort) => (
                    <tr key={cohort.name}>
                      <th scope="row">
                        <button
                          type="button"
                          className="row-link"
                          onClick={() =>
                            setModal({ type: "cohort", name: cohort.name, owner: cohort.owner })
                          }
                        >
                          {cohort.name}
                        </button>
                        <span>{cohort.stage}</span>
                      </th>
                      <td className="num">{cohort.attendance}</td>
                      <td className="num">{cohort.lift}</td>
                      <td className={cohort.risk === "Low" ? "" : "risk-medium"}>{cohort.risk}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="surface" id="materials" aria-labelledby="materials-title">
            <div className="section-head">
              <h2 id="materials-title">Materials</h2>
              <button type="button" className="button" onClick={() => setModal({ type: "material" })}>
                New material
              </button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Material</th>
                    <th scope="col">Size</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {materials.map((m) => (
                    <tr key={m.title}>
                      <th scope="row">
                        {m.title}
                        <span>{m.focus}</span>
                      </th>
                      <td>{m.size}</td>
                      <td className={m.status === "Live" ? "status-live" : ""}>{m.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="sources" id="sources" aria-labelledby="sources-title">
          <h2 id="sources-title">Data sources</h2>
          <p>
            All six are connected. Last synced:{" "}
            {Object.entries(sources).map(([name, time], i, all) => (
              <span key={name}>
                {name} <time>{time}</time>
                {i < all.length - 1 ? ", " : "."}
              </span>
            ))}{" "}
            <button type="button" className="text-link" onClick={() => setModal({ type: "import" })}>
              Sync a source
            </button>
          </p>
        </section>

        <footer className="footer">
          <p>Support Trainer OS. Figures are sample data for this prototype.</p>
        </footer>
      </main>

      {modal ? (
        <ModalView
          modal={modal}
          materials={materials}
          sources={sources}
          onSync={syncSource}
          onAddMaterial={addMaterial}
          onClose={() => setModal(null)}
        />
      ) : null}
    </div>
  );
}

function ModalView({
  modal,
  materials,
  sources,
  onSync,
  onAddMaterial,
  onClose,
}: {
  modal: Modal;
  materials: Material[];
  sources: Record<string, string>;
  onSync: (name: string) => void;
  onAddMaterial: (material: Material) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  let body: ReactNode = null;
  let title = "";

  if (modal.type === "import") {
    title = "Sync support data";
    body = (
      <>
        <p>
          Ticket topics, QA misses, knowledge base searches, survey answers and
          escalation notes feed the needs list. Sync a source to pull its
          latest data now.
        </p>
        <ul className="sync-list">
          {Object.entries(sources).map(([name, time]) => (
            <li key={name}>
              <span>
                <strong>{name}</strong>
                <span>Last synced {time}</span>
              </span>
              <button type="button" className="button" onClick={() => onSync(name)}>
                Sync {name}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  }

  if (modal.type === "material") {
    title = "New training material";
    body = <MaterialForm onSave={(m) => { onAddMaterial(m); onClose(); }} />;
  }

  if (modal.type === "need") {
    title = modal.title;
    const added = materials.some((m) => m.title === modal.material);
    body = (
      <>
        <p>Evidence from {modal.source}. Here is a first draft to train it.</p>
        <h3>Scenario</h3>
        <p>
          A customer asks for an exception after missing the refund window by
          three days. They mention confusing guidance in an earlier reply and
          say they may cancel.
        </p>
        <h3>How it&rsquo;s scored</h3>
        <ul className="rubric">
          <li>Checks the account history before deciding.</li>
          <li>Applies the policy without sounding rigid.</li>
          <li>Escalates only when the exception criteria are met.</li>
          <li>Writes the final decision into the ticket.</li>
        </ul>
        <div className="dialog-actions">
          <button
            type="button"
            className="button button-accent"
            disabled={added}
            onClick={() =>
              onAddMaterial({
                title: modal.material,
                status: "Draft",
                size: "Not started",
                focus: modal.title.split(" ").slice(0, 2).join(" "),
              })
            }
          >
            {added ? "In materials" : `Add “${modal.material}”`}
          </button>
        </div>
      </>
    );
  }

  if (modal.type === "cohort") {
    title = modal.name;
    body = (
      <>
        <p>
          {modal.owner} runs this group and tracks test lift, attendance,
          coaching and how agents perform after training.
        </p>
        <dl className="detail-list">
          <div>
            <dt>Certification</dt>
            <dd>On track</dd>
          </div>
          <div>
            <dt>Agents in coaching</dt>
            <dd>4</dd>
          </div>
          <div>
            <dt>Next checkpoint</dt>
            <dd>Day 30</dd>
          </div>
          <div>
            <dt>Biggest gap</dt>
            <dd>Policy judgment</dd>
          </div>
        </dl>
      </>
    );
  }

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onClose={onClose}>
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="button button-quiet" onClick={() => ref.current?.close()}>
          Close
        </button>
      </div>
      {body}
    </dialog>
  );
}

function MaterialForm({ onSave }: { onSave: (m: Material) => void }) {
  const [title, setTitle] = useState("Refund exception decision lab");
  const [format, setFormat] = useState("Scenario lab");
  const [objective, setObjective] = useState(
    "Agents can judge refund exception requests, explain the policy clearly, and record their decision in the ticket.",
  );
  const [touched, setTouched] = useState(false);
  const error = title.trim() === "" ? "Give the material a title so trainers can find it." : "";

  function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (error) return;
    onSave({ title: title.trim(), status: "Draft", size: "Not started", focus: format });
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="material-title">Title</label>
        <input
          id="material-title"
          name="title"
          autoComplete="off"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => setTouched(true)}
          aria-invalid={touched && !!error}
          aria-describedby={touched && error ? "material-title-error" : undefined}
        />
        {touched && error ? (
          <p className="field-error" id="material-title-error">
            {error}
          </p>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor="material-format">Format</label>
        <select id="material-format" value={format} onChange={(e) => setFormat(e.target.value)}>
          <option>Scenario lab</option>
          <option>Quiz</option>
          <option>Checklist</option>
          <option>Live session</option>
        </select>
      </div>
      <div className="field field-wide">
        <label htmlFor="material-objective">What agents will be able to do</label>
        <textarea
          id="material-objective"
          value={objective}
          onChange={(e) => setObjective(e.target.value)}
        />
      </div>
      <div className="dialog-actions field-wide">
        <button type="submit" className="button button-accent">
          Save as draft
        </button>
      </div>
    </form>
  );
}
