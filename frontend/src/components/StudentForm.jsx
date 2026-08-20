import { useState } from 'react';

const CONDITIONS = ['asthma', 'allergy', 'diabetes', 'seizure', 'ADHD', 'anxiety', 'sickle cell', 'other'];
const FLAGS = ['missingSignature', 'expiringOrder', 'needsFollowUp', 'urgent'];

function emptyStudent() {
  return {
    firstName: '', lastName: '', grade: '', homeroom: '', dob: '',
    guardianName: '', guardianPhone: '',
    emergencyContacts: [],
    healthConditions: [],
    flags: [],
    medications: [],
    actionPlansOrders: [],
    physicalsImmunizations: [],
  };
}

function emptyMed() { return { name: '', dose: '', route: '', schedule: '', requiresLog: false, startDate: '', endDate: '' }; }
function emptyPlan() { return { type: '', providerName: '', providerSignatureDate: '', parentSignatureDate: '', expiresAt: '' }; }

export default function StudentForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ? { ...initial } : emptyStudent());

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleCondition = (c) => {
    const cs = form.healthConditions || [];
    set('healthConditions', cs.includes(c) ? cs.filter(x => x !== c) : [...cs, c]);
  };

  const toggleFlag = (f) => {
    const fl = form.flags || [];
    set('flags', fl.includes(f) ? fl.filter(x => x !== f) : [...fl, f]);
  };

  const updateMed = (i, k, v) => {
    const meds = [...(form.medications || [])];
    meds[i] = { ...meds[i], [k]: v };
    set('medications', meds);
  };

  const addMed = () => set('medications', [...(form.medications || []), emptyMed()]);
  const removeMed = (i) => set('medications', (form.medications || []).filter((_, idx) => idx !== i));

  const updatePlan = (i, k, v) => {
    const plans = [...(form.actionPlansOrders || [])];
    plans[i] = { ...plans[i], [k]: v };
    set('actionPlansOrders', plans);
  };
  const addPlan = () => set('actionPlansOrders', [...(form.actionPlansOrders || []), emptyPlan()]);
  const removePlan = (i) => set('actionPlansOrders', (form.actionPlansOrders || []).filter((_, idx) => idx !== i));

  const updateEC = (i, k, v) => {
    const ecs = [...(form.emergencyContacts || [])];
    ecs[i] = { ...ecs[i], [k]: v };
    set('emergencyContacts', ecs);
  };
  const addEC = () => set('emergencyContacts', [...(form.emergencyContacts || []), { name: '', phone: '', relationship: '' }]);
  const removeEC = (i) => set('emergencyContacts', (form.emergencyContacts || []).filter((_, idx) => idx !== i));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName) return;
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>{initial ? 'Edit Student' : 'Add Student'}</h2>
        <form onSubmit={handleSubmit} className="student-form">

          <fieldset>
            <legend>Identifiers</legend>
            <div className="form-row">
              <label>First Name*<input required value={form.firstName} onChange={e => set('firstName', e.target.value)} /></label>
              <label>Last Name*<input required value={form.lastName} onChange={e => set('lastName', e.target.value)} /></label>
              <label>Grade<input value={form.grade} onChange={e => set('grade', e.target.value)} placeholder="3" /></label>
              <label>Homeroom<input value={form.homeroom} onChange={e => set('homeroom', e.target.value)} /></label>
              <label>Date of Birth<input type="date" value={form.dob} onChange={e => set('dob', e.target.value)} /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Guardian Contact</legend>
            <div className="form-row">
              <label>Guardian Name<input value={form.guardianName} onChange={e => set('guardianName', e.target.value)} /></label>
              <label>Guardian Phone<input type="tel" value={form.guardianPhone} onChange={e => set('guardianPhone', e.target.value)} /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Health Conditions</legend>
            <div className="checkbox-row">
              {CONDITIONS.map(c => (
                <label key={c} className="checkbox-label">
                  <input type="checkbox" checked={(form.healthConditions || []).includes(c)} onChange={() => toggleCondition(c)} />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Flags</legend>
            <div className="checkbox-row">
              {FLAGS.map(f => (
                <label key={f} className="checkbox-label">
                  <input type="checkbox" checked={(form.flags || []).includes(f)} onChange={() => toggleFlag(f)} />
                  {f}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Emergency Contacts <button type="button" className="btn-xs btn-ok" onClick={addEC}>+ Add</button></legend>
            {(form.emergencyContacts || []).map((ec, i) => (
              <div key={i} className="form-row sub-row">
                <label>Name<input value={ec.name || ''} onChange={e => updateEC(i, 'name', e.target.value)} /></label>
                <label>Phone<input value={ec.phone || ''} onChange={e => updateEC(i, 'phone', e.target.value)} /></label>
                <label>Relationship<input value={ec.relationship || ''} onChange={e => updateEC(i, 'relationship', e.target.value)} /></label>
                <button type="button" className="btn-xs btn-del" onClick={() => removeEC(i)}>✕</button>
              </div>
            ))}
          </fieldset>

          <fieldset>
            <legend>Medications <button type="button" className="btn-xs btn-ok" onClick={addMed}>+ Add</button></legend>
            {(form.medications || []).map((m, i) => (
              <div key={i} className="form-row sub-row">
                <label>Name<input value={m.name || ''} onChange={e => updateMed(i, 'name', e.target.value)} /></label>
                <label>Dose<input value={m.dose || ''} onChange={e => updateMed(i, 'dose', e.target.value)} /></label>
                <label>Route<input value={m.route || ''} onChange={e => updateMed(i, 'route', e.target.value)} placeholder="PO/inhaler/IM" /></label>
                <label>Schedule<input value={m.schedule || ''} onChange={e => updateMed(i, 'schedule', e.target.value)} placeholder="as needed" /></label>
                <label>Start<input type="date" value={m.startDate || ''} onChange={e => updateMed(i, 'startDate', e.target.value)} /></label>
                <label>End<input type="date" value={m.endDate || ''} onChange={e => updateMed(i, 'endDate', e.target.value)} /></label>
                <label><input type="checkbox" checked={!!m.requiresLog} onChange={e => updateMed(i, 'requiresLog', e.target.checked)} /> Log</label>
                <button type="button" className="btn-xs btn-del" onClick={() => removeMed(i)}>✕</button>
              </div>
            ))}
          </fieldset>

          <fieldset>
            <legend>Action Plans / Orders <button type="button" className="btn-xs btn-ok" onClick={addPlan}>+ Add</button></legend>
            {(form.actionPlansOrders || []).map((a, i) => (
              <div key={i} className="form-row sub-row">
                <label>Type
                  <select value={a.type || ''} onChange={e => updatePlan(i, 'type', e.target.value)}>
                    <option value="">Select…</option>
                    {['SMIF', 'asthma plan', 'allergy plan', 'seizure plan', 'diabetes plan', 'medication authorization', 'physical', 'immunization record', 'provider order'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label>Provider<input value={a.providerName || ''} onChange={e => updatePlan(i, 'providerName', e.target.value)} /></label>
                <label>Provider Sig Date<input type="date" value={a.providerSignatureDate || ''} onChange={e => updatePlan(i, 'providerSignatureDate', e.target.value)} /></label>
                <label>Parent Sig Date<input type="date" value={a.parentSignatureDate || ''} onChange={e => updatePlan(i, 'parentSignatureDate', e.target.value)} /></label>
                <label>Expires<input type="date" value={a.expiresAt || ''} onChange={e => updatePlan(i, 'expiresAt', e.target.value)} /></label>
                <button type="button" className="btn-xs btn-del" onClick={() => removePlan(i)}>✕</button>
              </div>
            ))}
          </fieldset>

          <div className="form-footer">
            <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
