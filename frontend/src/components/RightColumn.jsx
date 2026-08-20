import { useState } from 'react';
import useStore from '../store';

function Section({ title, children, count }) {
  return (
    <div className="workflow-section">
      <div className="workflow-section-title">
        {title} {count != null && <span className="wf-count">{count}</span>}
      </div>
      {children}
    </div>
  );
}

function EncounterLogger() {
  const { selectedStudent, addEncounter } = useStore();
  const [reason, setReason] = useState('');
  const [outcome, setOutcome] = useState('');
  const [recheck, setRecheck] = useState(false);

  if (!selectedStudent) return <p className="empty">Select a student to log a visit.</p>;

  const submit = async () => {
    if (!reason.trim()) return;
    await addEncounter(selectedStudent.id, { reason: reason.trim(), outcome: outcome.trim(), needsRecheck: recheck });
    setReason(''); setOutcome(''); setRecheck(false);
  };

  return (
    <div className="encounter-form">
      <input placeholder="Reason for visit" value={reason} onChange={e => setReason(e.target.value)} />
      <input placeholder="Outcome / disposition" value={outcome} onChange={e => setOutcome(e.target.value)} />
      <label><input type="checkbox" checked={recheck} onChange={e => setRecheck(e.target.checked)} /> Needs recheck</label>
      <button className="btn btn-primary btn-sm" onClick={submit}>Log Visit</button>
    </div>
  );
}

export default function RightColumn() {
  const { workflow, selectStudent, documents, updateDocument, deleteDocument } = useStore();

  if (!workflow) return <div className="right-col"><p className="loading">Loading workflow…</p></div>;

  const { medsDue, diabetesChecks, studentsToFollowUp, formsWaitingReview, expiringOrders, encounterLog, rechecksNeeded } = workflow;

  return (
    <div className="right-col">
      <Section title="Log Visit">
        <EncounterLogger />
      </Section>

      <Section title="Meds Due Today" count={medsDue.length}>
        {medsDue.length === 0 ? <p className="empty">None</p> : (
          <ul className="wf-list">
            {medsDue.map(m => (
              <li key={m.id} className="wf-item" onClick={() => selectStudent(m.studentId)}>
                <strong>{m.lastName}, {m.firstName}</strong>
                <span className="wf-detail">{m.name} {m.dose} – {m.schedule}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Diabetes Checks" count={diabetesChecks.length}>
        {diabetesChecks.length === 0 ? <p className="empty">None</p> : (
          <ul className="wf-list">
            {diabetesChecks.map(s => (
              <li key={s.id} className="wf-item" onClick={() => selectStudent(s.id)}>
                {s.lastName}, {s.firstName} – Gr {s.grade}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Follow-ups Needed" count={studentsToFollowUp.length}>
        {studentsToFollowUp.length === 0 ? <p className="empty">None</p> : (
          <ul className="wf-list">
            {studentsToFollowUp.map(s => (
              <li key={s.id} className="wf-item" onClick={() => selectStudent(s.id)}>
                {s.lastName}, {s.firstName}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Rechecks Needed" count={rechecksNeeded.length}>
        {rechecksNeeded.length === 0 ? <p className="empty">None</p> : (
          <ul className="wf-list">
            {rechecksNeeded.map(e => (
              <li key={e.id} className="wf-item" onClick={() => selectStudent(e.studentId)}>
                <strong>{e.lastName}, {e.firstName}</strong>
                <span className="wf-detail">{e.reason}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Intake Queue" count={formsWaitingReview.length}>
        {formsWaitingReview.length === 0 ? <p className="empty">No pending forms</p> : (
          <ul className="wf-list">
            {formsWaitingReview.map(d => (
              <li key={d.id} className="wf-item intake-item">
                <span>{d.formType}</span>
                <div className="intake-actions">
                  <button className="btn-xs btn-ok" onClick={() => updateDocument(d.id, { status: 'reviewed' })}>✓</button>
                  <button className="btn-xs btn-del" onClick={() => deleteDocument(d.id)}>✕</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Expiring Orders" count={expiringOrders.length}>
        {expiringOrders.length === 0 ? <p className="empty">None</p> : (
          <ul className="wf-list">
            {expiringOrders.map(a => (
              <li key={a.id} className="wf-item wf-warn" onClick={() => selectStudent(a.studentId)}>
                <strong>{a.lastName}, {a.firstName}</strong>
                <span className="wf-detail">{a.type} – expires {a.expiresAt}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Today's Encounter Log" count={encounterLog.length}>
        {encounterLog.length === 0 ? <p className="empty">No encounters logged today</p> : (
          <ul className="wf-list">
            {encounterLog.map(e => (
              <li key={e.id} className="wf-item" onClick={() => selectStudent(e.studentId)}>
                <strong>{e.lastName}, {e.firstName}</strong>
                <span className="wf-detail">{e.reason}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
