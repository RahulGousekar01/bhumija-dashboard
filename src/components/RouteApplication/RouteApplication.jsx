import React, { useMemo, useState } from "react";
import {
  CHECK_POSTS,
  DOCUMENTS,
  EMPTY_FORM,
  LOCATIONS,
  LOCATION_TYPES,
  REGISTERED_ROUTES,
  STEPS,
  TRANSPORT_MODES,
} from "./routeData";
import "./RouteApplication.css";

/* ---------- Validation: one function per step, returning { field: message } ---------- */

const NEW_ROUTE = "NEW";

function validateStep(stepKey, form) {
  const errors = {};
  if (stepKey === "application") {
    if (!form.sourceType) errors.sourceType = "Select Location Type";
    if (!form.source) errors.source = "Select Source Location";
    if (!form.destinationType) errors.destinationType = "Select Location Type";
    if (!form.destination) errors.destination = "Select Destination Location";
    if (form.source && form.source === form.destination) errors.destination = "Destination must be different from the source";
    if (form.source && form.destination && !form.routeChoice) errors.routeChoice = "Select a registered route or Add New Route";
  }
  if (stepKey === "route" && form.routeChoice === NEW_ROUTE) {
    if (form.via.length === 0) errors.via = "Add at least one intermediate point";
    if (!(Number(form.distance) > 0)) errors.distance = "Enter Distance";
    if (!(Number(form.duration) > 0)) errors.duration = "Enter Estimated Time";
  }
  if (stepKey === "route" && !form.mode) errors.mode = "Select Mode of Transport";
  if (stepKey === "documents") {
    DOCUMENTS.filter((doc) => doc.required && !form.documents[doc.key]).forEach((doc) => {
      errors[`doc_${doc.key}`] = "Attach this document";
    });
  }
  if (stepKey === "review" && !form.declared) errors.declared = "Accept the declaration to submit";
  return errors;
}

/* ---------- Small pieces ---------- */

function Field({ label, required, error, hint, children, wide }) {
  return (
    <div className={`ra-field${wide ? " ra-field-wide" : ""}${error ? " has-error" : ""}`}>
      <label>
        {label}
        {required && <span className="ra-required">*</span>}
      </label>
      {children}
      {error ? <span className="ra-error">{error}</span> : hint && <span className="ra-hint">{hint}</span>}
    </div>
  );
}

function SectionTitle({ children, aside }) {
  return (
    <div className="ra-section-title">
      <span>{children}</span>
      {aside}
    </div>
  );
}

/** Source → stops → destination, drawn as a line (no map in this preview). */
function RoutePath({ source, via, destination, compact }) {
  const stops = [
    { label: source || "Source location", kind: "start", empty: !source },
    ...via.map((point) => ({ label: point, kind: "via" })),
    { label: destination || "Destination location", kind: "end", empty: !destination },
  ];
  return (
    <ol className={`ra-path${compact ? " ra-path-compact" : ""}`} aria-label="Route path">
      {stops.map((stop, index) => (
        <li key={`${stop.label}-${index}`} className={`ra-stop ra-stop-${stop.kind}${stop.empty ? " is-empty" : ""}`}>
          <span className="ra-stop-dot" aria-hidden="true" />
          <span className="ra-stop-text">
            <small>{stop.kind === "start" ? "Source" : stop.kind === "end" ? "Destination" : `Stop ${index}`}</small>
            {stop.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Steps ---------- */

function ApplicationStep({ form, errors, setField, routes }) {
  const sourceOptions = LOCATIONS[form.sourceType] || [];
  const destinationOptions = LOCATIONS[form.destinationType] || [];
  const pinned = form.source && form.destination;

  return (
    <>
      <SectionTitle>Location Details</SectionTitle>
      <div className="ra-grid">
        <Field label="Source Location Type" required error={errors.sourceType}>
          <select value={form.sourceType} onChange={(e) => setField({ sourceType: e.target.value, source: "", routeChoice: "" })}>
            <option value="">Select Location Type</option>
            {LOCATION_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>
        <Field label="Source Location" required error={errors.source} hint={!form.sourceType ? "Choose the location type first" : ""}>
          <select value={form.source} disabled={!form.sourceType} onChange={(e) => setField({ source: e.target.value, routeChoice: "" })}>
            <option value="">Select Source Location</option>
            {sourceOptions.map((place) => (
              <option key={place}>{place}</option>
            ))}
          </select>
        </Field>

        {form.source && (
          <>
            <Field label="Destination Location Type" required error={errors.destinationType}>
              <select value={form.destinationType} onChange={(e) => setField({ destinationType: e.target.value, destination: "", routeChoice: "" })}>
                <option value="">Select Location Type</option>
                {LOCATION_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </Field>
            <Field label="Destination Location" required error={errors.destination} hint={!form.destinationType ? "Choose the location type first" : ""}>
              <select value={form.destination} disabled={!form.destinationType} onChange={(e) => setField({ destination: e.target.value, routeChoice: "" })}>
                <option value="">Select Destination Location</option>
                {destinationOptions.map((place) => (
                  <option key={place}>{place}</option>
                ))}
              </select>
            </Field>
          </>
        )}
      </div>

      {pinned && (
        <>
          <SectionTitle>Available Route(s)</SectionTitle>
          <div className={`ra-route-options${errors.routeChoice ? " has-error" : ""}`} role="radiogroup" aria-label="Available routes">
            {routes.map((route) => (
              <label key={route.id} className={`ra-route-option${form.routeChoice === route.id ? " is-selected" : ""}`}>
                <input type="radio" name="routeChoice" checked={form.routeChoice === route.id} onChange={() => setField({ routeChoice: route.id })} />
                <span className="ra-route-option-body">
                  <strong>{route.name}</strong>
                  <span>
                    Registered route #{route.id} · {route.km} Km · {route.minutes} min
                  </span>
                </span>
                <span className="ra-badge ra-badge-green">Registered</span>
              </label>
            ))}
            <label className={`ra-route-option ra-route-new${form.routeChoice === NEW_ROUTE ? " is-selected" : ""}`}>
              <input type="radio" name="routeChoice" checked={form.routeChoice === NEW_ROUTE} onChange={() => setField({ routeChoice: NEW_ROUTE })} />
              <span className="ra-route-option-body">
                <strong>Add New Route</strong>
                <span>Describe the stops, distance and time on the next step</span>
              </span>
              <span className="ra-badge">New</span>
            </label>
          </div>
          {errors.routeChoice && <span className="ra-error">{errors.routeChoice}</span>}
          {routes.length === 0 && <p className="ra-note">No route is registered between these locations yet, so a new route is needed.</p>}
        </>
      )}

      <SectionTitle>Route Preview</SectionTitle>
      <div className="ra-preview">
        <RoutePath source={form.source} via={form.via} destination={form.destination} />
        <p className="ra-note">The map is not part of this preview. The path is shown as a line from the source to the destination.</p>
      </div>
    </>
  );
}

function RouteStep({ form, errors, setField, registered }) {
  const [point, setPoint] = useState("");
  const readOnly = Boolean(registered);

  const addPoint = () => {
    const clean = point.replace(/[^a-zA-Z0-9 ]/g, "").replace(/\s+/g, " ").trim();
    if (clean && !form.via.includes(clean)) setField({ via: [...form.via, clean] });
    setPoint("");
  };

  return (
    <>
      {readOnly && (
        <div className="ra-banner">
          <strong>Registered route #{registered.id}</strong> — its stops, distance and time are already approved and cannot be changed here.
        </div>
      )}
      <SectionTitle>Route Details</SectionTitle>
      <div className="ra-grid">
        <Field label="Intermediate Points" required={!readOnly} error={errors.via} hint="Do not include the source and destination" wide>
          <div className="ra-chips-input">
            {form.via.map((stop) => (
              <span key={stop} className="ra-chip">
                {stop}
                {!readOnly && (
                  <button type="button" aria-label={`Remove ${stop}`} onClick={() => setField({ via: form.via.filter((item) => item !== stop) })}>
                    ×
                  </button>
                )}
              </span>
            ))}
            {!readOnly && (
              <input
                value={point}
                placeholder={form.via.length ? "Add another point" : "Type a point and press Enter"}
                onChange={(e) => setPoint(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addPoint();
                  }
                }}
                onBlur={addPoint}
              />
            )}
          </div>
        </Field>
        <Field label="Distance (Km)" required={!readOnly} error={errors.distance}>
          <input type="number" min="0" step="0.1" value={form.distance} readOnly={readOnly} placeholder="Enter Distance" onChange={(e) => setField({ distance: e.target.value })} />
        </Field>
        <Field label="Estimated Time (minutes)" required={!readOnly} error={errors.duration}>
          <input type="number" min="0" value={form.duration} readOnly={readOnly} placeholder="Enter Estimated Time" onChange={(e) => setField({ duration: e.target.value })} />
        </Field>
        <Field label="Mode of Transport" required error={errors.mode}>
          <div className="ra-segmented" role="radiogroup" aria-label="Mode of transport">
            {TRANSPORT_MODES.map((mode) => (
              <button key={mode} type="button" role="radio" aria-checked={form.mode === mode} className={form.mode === mode ? "is-on" : ""} onClick={() => setField({ mode })}>
                {mode}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Check Posts on the Route" hint="Select every check post the vehicles will pass" wide>
          <div className="ra-checks">
            {CHECK_POSTS.map((post) => {
              const on = form.checkPosts.includes(post);
              return (
                <button
                  key={post}
                  type="button"
                  className={`ra-check${on ? " is-on" : ""}`}
                  aria-pressed={on}
                  onClick={() =>
                    setField((current) => ({
                      checkPosts: current.checkPosts.includes(post) ? current.checkPosts.filter((item) => item !== post) : [...current.checkPosts, post],
                    }))
                  }
                >
                  <span className="ra-check-box" aria-hidden="true">{on ? "✓" : ""}</span>
                  {post}
                </button>
              );
            })}
          </div>
        </Field>
        <Field label="Remarks" wide>
          <textarea rows={3} maxLength={250} value={form.remarks} placeholder="Anything the department should know about this route" onChange={(e) => setField({ remarks: e.target.value })} />
          <span className="ra-counter">{form.remarks.length}/250</span>
        </Field>
      </div>
    </>
  );
}

function DocumentsStep({ form, errors, setField }) {
  const attach = (key, file) => setField({ documents: { ...form.documents, [key]: file ? { name: file.name, size: file.size } : undefined } });
  return (
    <>
      <SectionTitle>Supporting Documents</SectionTitle>
      <ul className="ra-docs">
        {DOCUMENTS.map((doc) => {
          const file = form.documents[doc.key];
          const error = errors[`doc_${doc.key}`];
          return (
            <li key={doc.key} className={`ra-doc${file ? " is-done" : ""}${error ? " has-error" : ""}`}>
              <span className="ra-doc-icon" aria-hidden="true">{file ? "✓" : "⎘"}</span>
              <div className="ra-doc-text">
                <strong>
                  {doc.label}
                  {doc.required && <span className="ra-required">*</span>}
                </strong>
                {file ? <span>{file.name} · {(file.size / 1024).toFixed(0)} KB</span> : <span>PDF or image, up to 5 MB</span>}
                {error && <span className="ra-error">{error}</span>}
              </div>
              <div className="ra-doc-actions">
                {file && (
                  <button type="button" className="ra-btn ra-btn-ghost" onClick={() => attach(doc.key, null)}>
                    Remove
                  </button>
                )}
                <label className="ra-btn ra-btn-outline">
                  {file ? "Replace" : "Attach"}
                  <input type="file" accept=".pdf,image/*" onChange={(e) => attach(doc.key, e.target.files[0])} hidden />
                </label>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ReviewStep({ form, errors, setField, registered }) {
  const rows = [
    ["Source", `${form.source} (${form.sourceType})`],
    ["Destination", `${form.destination} (${form.destinationType})`],
    ["Route", registered ? `Registered route #${registered.id}` : "New route"],
    ["Intermediate points", form.via.join(", ") || "–"],
    ["Distance", form.distance ? `${form.distance} Km` : "–"],
    ["Estimated time", form.duration ? `${form.duration} min` : "–"],
    ["Mode of transport", form.mode],
    ["Check posts", form.checkPosts.join(", ") || "None selected"],
    ["Documents", `${DOCUMENTS.filter((doc) => form.documents[doc.key]).length} of ${DOCUMENTS.length} attached`],
  ];
  return (
    <>
      <SectionTitle>Review Your Application</SectionTitle>
      <div className="ra-review">
        <dl>
          {rows.map(([label, value]) => (
            <React.Fragment key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </React.Fragment>
          ))}
        </dl>
        <RoutePath source={form.source} via={form.via} destination={form.destination} compact />
      </div>
      <label className={`ra-declare${errors.declared ? " has-error" : ""}`}>
        <input type="checkbox" checked={form.declared} onChange={(e) => setField({ declared: e.target.checked })} />
        <span>I declare that the details given are true and that the vehicles will use only this route for mineral transport.</span>
      </label>
      {errors.declared && <span className="ra-error">{errors.declared}</span>}
    </>
  );
}

/* ---------- Page ---------- */

function RouteApplication() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [stepIndex, setStepIndex] = useState(0);
  const [reached, setReached] = useState(0); // furthest step the user may jump to
  const [errors, setErrors] = useState({});
  const [confirming, setConfirming] = useState(false);
  const [ackNo, setAckNo] = useState(null);

  const routes = useMemo(() => REGISTERED_ROUTES[`${form.source}|${form.destination}`] || [], [form.source, form.destination]);
  const registered = routes.find((route) => route.id === form.routeChoice) || null;
  const step = STEPS[stepIndex];

  // patch: an object, or a function of the latest form (for toggles clicked in quick succession).
  const setField = (patchOrFn) => {
    const patch = typeof patchOrFn === "function" ? null : patchOrFn;
    if (!patch) {
      setForm((current) => ({ ...current, ...patchOrFn(current) }));
      return;
    }
    setForm((current) => {
      const next = { ...current, ...patch };
      // A registered route brings its approved details with it.
      if ("routeChoice" in patch) {
        const chosen = (REGISTERED_ROUTES[`${next.source}|${next.destination}`] || []).find((route) => route.id === patch.routeChoice);
        if (chosen) Object.assign(next, { via: ["Pilgao Junction"], distance: String(chosen.km), duration: String(chosen.minutes) });
        else if (current.routeChoice !== NEW_ROUTE) Object.assign(next, { via: [], distance: "", duration: "" });
      }
      return next;
    });
    // Clear the message of a field as soon as it is changed.
    setErrors((current) => {
      const next = { ...current };
      Object.keys(patch).forEach((key) => delete next[key]);
      if (patch.documents) Object.keys(next).filter((key) => key.startsWith("doc_")).forEach((key) => delete next[key]);
      return next;
    });
  };

  const goTo = (index) => {
    setErrors({});
    setStepIndex(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    const found = validateStep(step.key, form);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (stepIndex === STEPS.length - 1) {
      setConfirming(true);
      return;
    }
    setReached((value) => Math.max(value, stepIndex + 1));
    goTo(stepIndex + 1);
  };

  const submit = () => {
    setConfirming(false);
    setAckNo(`DMG1326${String(Date.now()).slice(-5)}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setStepIndex(0);
    setReached(0);
    setAckNo(null);
  };

  const filled = form.sourceType || form.source || form.via.length || Object.keys(form.documents).length;
  const docsDone = DOCUMENTS.filter((doc) => form.documents[doc.key]).length;
  const progress = ackNo ? 100 : Math.round((reached / STEPS.length) * 100);

  return (
    <section className="route-app">
      <header className="ra-hero">
        <div>
          <span className="ra-eyebrow">Road Route Registration</span>
          <h1>Route Application</h1>
          <p>Register the road route that trucks will use to carry mineral from a source location to a destination.</p>
        </div>
        <div className="ra-hero-meta">
          <span className={`ra-status${ackNo ? " is-submitted" : ""}`}>{ackNo ? "Submitted" : "Draft"}</span>
          <span className="ra-hero-ack">
            Application No. <strong>{ackNo || "Not generated yet"}</strong>
          </span>
        </div>
      </header>

      {ackNo ? (
        <div className="ra-card ra-success">
          <div className="ra-success-icon" aria-hidden="true">✓</div>
          <h2>Application submitted</h2>
          <p>
            Your route application <strong>{ackNo}</strong> has been sent to the department for verification. You can follow its status in Road
            Route Registration.
          </p>
          <RoutePath source={form.source} via={form.via} destination={form.destination} compact />
          <button type="button" className="ra-btn ra-btn-primary" onClick={reset}>
            Start a new application
          </button>
        </div>
      ) : (
        <div className="ra-layout">
          <div className="ra-card ra-main">
            <nav className="ra-steps" aria-label="Application steps">
              {STEPS.map((item, index) => {
                const state = index === stepIndex ? "is-current" : index < reached || index < stepIndex ? "is-done" : "";
                return (
                  <button key={item.key} type="button" className={`ra-step ${state}`} disabled={index > reached} onClick={() => goTo(index)} aria-current={index === stepIndex ? "step" : undefined}>
                    <span className="ra-step-no">{index < reached && index !== stepIndex ? "✓" : index + 1}</span>
                    <span className="ra-step-text">
                      <strong>{item.label}</strong>
                      <small>{item.hint}</small>
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="ra-body">
              {step.key === "application" && <ApplicationStep form={form} errors={errors} setField={setField} routes={routes} />}
              {step.key === "route" && <RouteStep form={form} errors={errors} setField={setField} registered={registered} />}
              {step.key === "documents" && <DocumentsStep form={form} errors={errors} setField={setField} />}
              {step.key === "review" && <ReviewStep form={form} errors={errors} setField={setField} registered={registered} />}
            </div>

            <footer className="ra-actions">
              {filled ? (
                <button type="button" className="ra-btn ra-btn-ghost" onClick={reset}>
                  Reset
                </button>
              ) : (
                <span />
              )}
              <div className="ra-actions-right">
                {stepIndex > 0 && (
                  <button type="button" className="ra-btn ra-btn-outline" onClick={() => goTo(stepIndex - 1)}>
                    Back
                  </button>
                )}
                <button type="button" className="ra-btn ra-btn-primary" onClick={next}>
                  {stepIndex === STEPS.length - 1 ? "Submit Application" : "Save & Proceed"}
                </button>
              </div>
            </footer>
          </div>

          <aside className="ra-card ra-summary" aria-label="Application summary">
            <span className="ra-eyebrow">Summary</span>
            <div className="ra-progress" aria-label={`${progress}% complete`}>
              <span style={{ width: `${progress}%` }} />
            </div>
            <span className="ra-progress-label">{progress}% complete</span>
            <RoutePath source={form.source} via={form.via} destination={form.destination} compact />
            <dl className="ra-summary-facts">
              <div>
                <dt>Route</dt>
                <dd>{registered ? `#${registered.id}` : form.routeChoice === NEW_ROUTE ? "New" : "–"}</dd>
              </div>
              <div>
                <dt>Distance</dt>
                <dd>{form.distance ? `${form.distance} Km` : "–"}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{form.duration ? `${form.duration} min` : "–"}</dd>
              </div>
              <div>
                <dt>Documents</dt>
                <dd>
                  {docsDone}/{DOCUMENTS.length}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {confirming && (
        <div className="ra-modal-backdrop" role="presentation" onClick={() => setConfirming(false)}>
          <div className="ra-modal" role="dialog" aria-modal="true" aria-labelledby="ra-modal-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="ra-modal-title">Submit this application?</h3>
            <p>
              The route from <strong>{form.source}</strong> to <strong>{form.destination}</strong> will be sent to the department. You cannot edit it
              after submitting.
            </p>
            <div className="ra-modal-actions">
              <button type="button" className="ra-btn ra-btn-outline" onClick={() => setConfirming(false)}>
                Cancel
              </button>
              <button type="button" className="ra-btn ra-btn-primary" onClick={submit}>
                Yes, submit
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default RouteApplication;
