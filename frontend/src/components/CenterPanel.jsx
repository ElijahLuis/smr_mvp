import { useState } from 'react';
import useStore from '../store';

const TABS = ['meds', 'actionPlans', 'documents', 'notes', 'alerts', 'contacts', 'visitHistory', 'patterns'];
const TAB_LABELS = {
  meds: 'Meds',
  actionPlans: 'Action Plans / Orders',
  documents: 'Documents',
  notes: 'Notes',
  alerts: 'Alerts & Flags',
  contacts: 'Emergency Contacts',
  visitHistory: 'Visit History',
  patterns: 'Patterns',
};

function age(dob) {
  if (!dob) return '?';
  const d = new Date(dob);
  const y = new Date().getFullYear() - d.getFullYear();
  return y;
}

function MedsTab({ student }) {
  const meds = student.medications || [];
  if (!meds.length) return <p className="empty">No medications on file.</p>;
  return (
    <table className="data-table">
      <thead><tr><th>Name</th><th>Dose</th><th>Route</th><th>Schedule</th><th>Start</th><th>End</th><th>Log?</th></tr></thead>
      <tbody>
        {meds.map(m => (
          <tr key={m.id}>
            <td>{m.name}</td><td>{m.dose}</td><td>{m.route}</td><td>{m.schedule}</td>
            <td>{m.startDate}</td><td>{m.endDate}</td>
            <td>{m.requiresLog ? '✓' : ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ActionPlansTab({ student }) {
  const plans = student.actionPlansOrders || [];
  if (!plans.length) return <p className="empty">No action plans or orders on file.</p>;
  const today = new Date().toISOString().slice(0, 10);
  const in30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return (
    <table className="data-table">
      <thead><tr><th>Type</th><th>Provider</th><th>Provider Sig</th><th>Parent Sig</th><th>Expires</th></tr></thead>
      <tbody>
        {plans.map(a => {
          const expiring = a.expiresAt && a.expiresAt <= in30 && a.expiresAt >= today;
          const expired = a.expiresAt && a.expiresAt < today;
          return (
            <tr key={a.id} className={expired ? 'row-red' : expiring ? 'row-yellow' : ''}>
              <td>{a.type}</td><td>{a.providerName}</td>
              <td>{a.providerSignatureDate || <span className="missing">missing</span>}</td>
              <td>{a.parentSignatureDate || <span className="missing">missing</span>}</td>
              <td>{a.expiresAt || '—'}{expiring ? ' ⚠' : ''}{expired ? ' ❌' : ''}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function NotesTab({ student }) {
  const [note, setNote] = useState('');
  const { addNote, refreshSelectedStudent } = useStore();
  const notes = student.notes || [];

  const submit = async () => {
    if (!note.trim()) return;
    await addNote(student.id, note.trim());
    setNote('');
  };

  return (
    <div>
      <div className="note-input">
        <textarea
          placeholder="Add a clinical note…"
          value={note}
          onChange={e => setNote(e.target.value)}
          rows={2}
        />
        <button className="btn btn-primary" onClick={submit}>Add Note</button>
      </div>
      {notes.length === 0 && <p className="empty">No notes yet.</p>}
      <ul className="notes-list">
        {notes.map(n => (
          <li key={n.id} className="note-item">
            <span className="note-time">{new Date(n.createdAt).toLocaleString()}</span>
            <span className="note-content">{n.content}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AlertsTab({ student }) {
  const flags = student.flags || [];
  if (!flags.length) return <p className="empty">No active alerts or flags.</p>;
  return (
    <ul className="flags-list">
      {flags.map((f, i) => <li key={i} className="flag-item">⚠ {f}</li>)}
    </ul>
  );
}

function ContactsTab({ student }) {
  const contacts = student.emergencyContacts || [];
  return (
    <div>
      <div className="primary-contact">
        <strong>Guardian:</strong> {student.guardianName || '—'} &nbsp;
        {student.guardianPhone && <a href={`tel:${student.guardianPhone}`}>{student.guardianPhone}</a>}
      </div>
      {contacts.length > 0 && (
        <table className="data-table" style={{ marginTop: 8 }}>
          <thead><tr><th>Name</th><th>Phone</th><th>Relationship</th></tr></thead>
          <tbody>
            {contacts.map((c, i) => (
              <tr key={i}><td>{c.name}</td><td>{c.phone}</td><td>{c.relationship}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function VisitHistoryTab({ student }) {
  const encounters = student.encounters || [];
  if (!encounters.length) return <p className="empty">No visits on record.</p>;
  return (
    <table className="data-table">
      <thead><tr><th>Date</th><th>Reason</th><th>Outcome</th><th>Recheck?</th></tr></thead>
      <tbody>
        {encounters.map(e => (
          <tr key={e.id}>
            <td>{new Date(e.createdAt).toLocaleString()}</td>
            <td>{e.reason}</td>
            <td>{e.outcome}</td>
            <td>{e.needsRecheck ? '✓' : ''}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PatternsTab({ student }) {
  const encounters = student.encounters || [];
  if (encounters.length < 2) return <p className="empty">Not enough visit data for pattern analysis.</p>;

  // Simple frequency analysis
  const reasons = encounters.map(e => e.reason).filter(Boolean);
  const freq = {};
  reasons.forEach(r => { freq[r] = (freq[r] || 0) + 1; });
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <p className="section-label">Repeat visit reasons ({encounters.length} total visits)</p>
      <table className="data-table">
        <thead><tr><th>Reason</th><th>Count</th></tr></thead>
        <tbody>
          {sorted.map(([r, c]) => (
            <tr key={r}><td>{r}</td><td>{c}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DocumentsTab({ student }) {
  const { documents } = useStore();
  const linked = documents.filter(d => d.linkedStudentId === student.id);
  if (!linked.length) return <p className="empty">No documents attached to this student.</p>;
  return (
    <table className="data-table">
      <thead><tr><th>Type</th><th>Status</th><th>Date</th></tr></thead>
      <tbody>
        {linked.map(d => (
          <tr key={d.id}>
            <td>{d.formType}</td>
            <td><span className={`status-badge status-${d.status}`}>{d.status}</span></td>
            <td>{new Date(d.createdAt).toLocaleDateString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function CenterPanel({ onEditStudent }) {
  const { selectedStudent, activeTab, setActiveTab } = useStore();

  if (!selectedStudent) {
    return (
      <div className="center-panel empty-state">
        <div className="empty-state-inner">
          <p>👈 Select a student to view their record</p>
        </div>
      </div>
    );
  }

  const s = selectedStudent;
  const flagCount = (s.flags || []).length;

  return (
    <div className="center-panel">
      <div className="student-header">
        <div>
          <h2>{s.firstName} {s.lastName}</h2>
          <div className="student-meta-row">
            <span>Grade {s.grade || '?'}</span>
            <span>Age {age(s.dob)}</span>
            <span>Homeroom {s.homeroom || '?'}</span>
            {s.dob && <span>DOB {s.dob}</span>}
          </div>
          {(s.healthConditions || []).length > 0 && (
            <div className="conditions-row">
              {s.healthConditions.map(c => <span key={c} className="chip chip-condition">{c}</span>)}
            </div>
          )}
        </div>
        <div className="header-actions">
          {flagCount > 0 && <span className="flag-count">⚠ {flagCount} flag{flagCount !== 1 ? 's' : ''}</span>}
          <button className="btn btn-secondary" onClick={() => onEditStudent(s)}>Edit</button>
        </div>
      </div>

      <div className="tabs">
        {TABS.map(t => (
          <button
            key={t}
            className={`tab ${activeTab === t ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(t)}
          >
            {TAB_LABELS[t]}
            {t === 'alerts' && flagCount > 0 && <span className="tab-badge">{flagCount}</span>}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'meds' && <MedsTab student={s} />}
        {activeTab === 'actionPlans' && <ActionPlansTab student={s} />}
        {activeTab === 'documents' && <DocumentsTab student={s} />}
        {activeTab === 'notes' && <NotesTab student={s} />}
        {activeTab === 'alerts' && <AlertsTab student={s} />}
        {activeTab === 'contacts' && <ContactsTab student={s} />}
        {activeTab === 'visitHistory' && <VisitHistoryTab student={s} />}
        {activeTab === 'patterns' && <PatternsTab student={s} />}
      </div>
    </div>
  );
}
