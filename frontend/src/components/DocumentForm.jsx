import { useState } from 'react';
import useStore from '../store';

const FORM_TYPES = ['SMIF', 'asthma plan', 'allergy plan', 'seizure plan', 'diabetes plan', 'medication authorization', 'physical', 'immunization record', 'provider order', 'other'];

export default function DocumentForm({ onClose }) {
  const { students, addDocument } = useStore();
  const [formType, setFormType] = useState('');
  const [linkedStudentId, setLinkedStudentId] = useState('');
  const [filePath, setFilePath] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!formType) return;
    await addDocument({ formType, filePath, linkedStudentId: linkedStudentId || null });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-sm" onClick={e => e.stopPropagation()}>
        <h2>Add Document to Queue</h2>
        <form onSubmit={submit} className="student-form">
          <label>Form Type*
            <select required value={formType} onChange={e => setFormType(e.target.value)}>
              <option value="">Select…</option>
              {FORM_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>File Path / Reference
            <input value={filePath} onChange={e => setFilePath(e.target.value)} placeholder="/scans/doc.pdf" />
          </label>
          <label>Link to Student (optional)
            <select value={linkedStudentId} onChange={e => setLinkedStudentId(e.target.value)}>
              <option value="">— unlinked —</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.lastName}, {s.firstName} (Gr {s.grade})</option>
              ))}
            </select>
          </label>
          <div className="form-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add to Queue</button>
          </div>
        </form>
      </div>
    </div>
  );
}
