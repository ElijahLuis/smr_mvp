const { randomUUID } = require('crypto');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Basic rate limiter – local-first app; prevents runaway scripts
const limiter = rateLimit({ windowMs: 60_000, max: 300, standardHeaders: true, legacyHeaders: false });
app.use('/api', limiter);

// ── Helpers ───────────────────────────────────────────────────────────────────
const uid = () => randomUUID();
const now = () => new Date().toISOString();

function jsonCol(val) {
  if (val === null || val === undefined) return [];
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch { return []; }
  }
  return val;
}

function serializeStudent(row) {
  if (!row) return null;
  return {
    ...row,
    emergencyContacts: jsonCol(row.emergencyContacts),
    healthConditions: jsonCol(row.healthConditions),
    flags: jsonCol(row.flags),
  };
}

// ── Students ──────────────────────────────────────────────────────────────────

app.get('/api/students', (_req, res) => {
  const rows = db.prepare('SELECT * FROM students ORDER BY lastName, firstName').all();
  // Attach sub-tables
  const students = rows.map(row => {
    const s = serializeStudent(row);
    s.medications = db.prepare('SELECT * FROM medications WHERE studentId=?').all(s.id);
    s.actionPlansOrders = db.prepare('SELECT * FROM action_plans WHERE studentId=?').all(s.id);
    s.physicalsImmunizations = db.prepare('SELECT * FROM physicals_immunizations WHERE studentId=?').all(s.id);
    return s;
  });
  res.json(students);
});

app.get('/api/students/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM students WHERE id=?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  const s = serializeStudent(row);
  s.medications = db.prepare('SELECT * FROM medications WHERE studentId=?').all(s.id);
  s.actionPlansOrders = db.prepare('SELECT * FROM action_plans WHERE studentId=?').all(s.id);
  s.physicalsImmunizations = db.prepare('SELECT * FROM physicals_immunizations WHERE studentId=?').all(s.id);
  s.notes = db.prepare('SELECT * FROM notes WHERE studentId=? ORDER BY createdAt DESC').all(s.id);
  s.encounters = db.prepare('SELECT * FROM encounters WHERE studentId=? ORDER BY createdAt DESC').all(s.id);
  res.json(s);
});

app.post('/api/students', (req, res) => {
  const {
    firstName, lastName, grade, homeroom, dob,
    guardianName, guardianPhone, emergencyContacts = [],
    healthConditions = [], flags = [],
    medications = [], actionPlansOrders = [], physicalsImmunizations = []
  } = req.body;
  const id = uid();
  db.prepare(`INSERT INTO students (id,firstName,lastName,grade,homeroom,dob,guardianName,guardianPhone,emergencyContacts,healthConditions,flags)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    .run(id, firstName, lastName, grade, homeroom, dob, guardianName, guardianPhone,
      JSON.stringify(emergencyContacts), JSON.stringify(healthConditions), JSON.stringify(flags));

  medications.forEach(m => db.prepare(`INSERT INTO medications (id,studentId,name,dose,route,schedule,requiresLog,startDate,endDate) VALUES (?,?,?,?,?,?,?,?,?)`)
    .run(uid(), id, m.name, m.dose, m.route, m.schedule, m.requiresLog ? 1 : 0, m.startDate, m.endDate));
  actionPlansOrders.forEach(a => db.prepare(`INSERT INTO action_plans (id,studentId,type,providerName,providerSignatureDate,parentSignatureDate,expiresAt,documentId) VALUES (?,?,?,?,?,?,?,?)`)
    .run(uid(), id, a.type, a.providerName, a.providerSignatureDate, a.parentSignatureDate, a.expiresAt, a.documentId));
  physicalsImmunizations.forEach(p => db.prepare(`INSERT INTO physicals_immunizations (id,studentId,examDate,expiresAt,vaccineName,doseNumber,dateAdministered) VALUES (?,?,?,?,?,?,?)`)
    .run(uid(), id, p.examDate, p.expiresAt, p.vaccineName, p.doseNumber, p.dateAdministered));

  res.status(201).json({ id });
});

app.put('/api/students/:id', (req, res) => {
  const {
    firstName, lastName, grade, homeroom, dob,
    guardianName, guardianPhone, emergencyContacts,
    healthConditions, flags,
    medications, actionPlansOrders, physicalsImmunizations
  } = req.body;
  const { id } = req.params;
  db.prepare(`UPDATE students SET firstName=?,lastName=?,grade=?,homeroom=?,dob=?,guardianName=?,guardianPhone=?,
    emergencyContacts=?,healthConditions=?,flags=?,updatedAt=? WHERE id=?`)
    .run(firstName, lastName, grade, homeroom, dob, guardianName, guardianPhone,
      JSON.stringify(emergencyContacts || []), JSON.stringify(healthConditions || []),
      JSON.stringify(flags || []), now(), id);

  if (medications) {
    db.prepare('DELETE FROM medications WHERE studentId=?').run(id);
    medications.forEach(m => db.prepare(`INSERT INTO medications (id,studentId,name,dose,route,schedule,requiresLog,startDate,endDate) VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(uid(), id, m.name, m.dose, m.route, m.schedule, m.requiresLog ? 1 : 0, m.startDate, m.endDate));
  }
  if (actionPlansOrders) {
    db.prepare('DELETE FROM action_plans WHERE studentId=?').run(id);
    actionPlansOrders.forEach(a => db.prepare(`INSERT INTO action_plans (id,studentId,type,providerName,providerSignatureDate,parentSignatureDate,expiresAt,documentId) VALUES (?,?,?,?,?,?,?,?)`)
      .run(uid(), id, a.type, a.providerName, a.providerSignatureDate, a.parentSignatureDate, a.expiresAt, a.documentId));
  }
  if (physicalsImmunizations) {
    db.prepare('DELETE FROM physicals_immunizations WHERE studentId=?').run(id);
    physicalsImmunizations.forEach(p => db.prepare(`INSERT INTO physicals_immunizations (id,studentId,examDate,expiresAt,vaccineName,doseNumber,dateAdministered) VALUES (?,?,?,?,?,?,?)`)
      .run(uid(), id, p.examDate, p.expiresAt, p.vaccineName, p.doseNumber, p.dateAdministered));
  }

  res.json({ ok: true });
});

app.delete('/api/students/:id', (req, res) => {
  db.prepare('DELETE FROM students WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ── Notes ─────────────────────────────────────────────────────────────────────

app.get('/api/students/:id/notes', (req, res) => {
  const rows = db.prepare('SELECT * FROM notes WHERE studentId=? ORDER BY createdAt DESC').all(req.params.id);
  res.json(rows);
});

app.post('/api/students/:id/notes', (req, res) => {
  const { content } = req.body;
  const id = uid();
  db.prepare('INSERT INTO notes (id,studentId,content) VALUES (?,?,?)').run(id, req.params.id, content);
  res.status(201).json({ id });
});

app.delete('/api/notes/:id', (req, res) => {
  db.prepare('DELETE FROM notes WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ── Encounters ────────────────────────────────────────────────────────────────

app.get('/api/students/:id/encounters', (req, res) => {
  const rows = db.prepare('SELECT * FROM encounters WHERE studentId=? ORDER BY createdAt DESC').all(req.params.id);
  res.json(rows);
});

app.post('/api/students/:id/encounters', (req, res) => {
  const { reason, outcome, needsRecheck = false } = req.body;
  const id = uid();
  db.prepare('INSERT INTO encounters (id,studentId,reason,outcome,needsRecheck) VALUES (?,?,?,?,?)').run(id, req.params.id, reason, outcome, needsRecheck ? 1 : 0);
  res.status(201).json({ id });
});

// ── Documents ─────────────────────────────────────────────────────────────────

app.get('/api/documents', (_req, res) => {
  const rows = db.prepare('SELECT * FROM documents ORDER BY createdAt DESC').all();
  res.json(rows);
});

app.post('/api/documents', (req, res) => {
  const { formType, thumbnail, filePath, linkedStudentId } = req.body;
  const id = uid();
  db.prepare('INSERT INTO documents (id,formType,thumbnail,filePath,linkedStudentId) VALUES (?,?,?,?,?)').run(id, formType, thumbnail, filePath, linkedStudentId || null);
  res.status(201).json({ id });
});

app.put('/api/documents/:id', (req, res) => {
  const { status, linkedStudentId, formType } = req.body;
  const { id } = req.params;
  const doc = db.prepare('SELECT * FROM documents WHERE id=?').get(id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  db.prepare('UPDATE documents SET status=?,linkedStudentId=?,formType=? WHERE id=?')
    .run(status ?? doc.status, linkedStudentId ?? doc.linkedStudentId, formType ?? doc.formType, id);
  res.json({ ok: true });
});

app.delete('/api/documents/:id', (req, res) => {
  db.prepare('DELETE FROM documents WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ── Daily Workflow (computed) ─────────────────────────────────────────────────

app.get('/api/daily-workflow', (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const in30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  // Meds due today (any student with active meds)
  const medsDue = db.prepare(`
    SELECT m.*, s.firstName, s.lastName, s.grade, s.homeroom
    FROM medications m
    JOIN students s ON s.id = m.studentId
    WHERE (m.endDate IS NULL OR m.endDate >= ?)
    AND (m.startDate IS NULL OR m.startDate <= ?)
  `).all(today, today);

  // Diabetes checks (students with diabetes in healthConditions)
  const allStudents = db.prepare('SELECT * FROM students').all().map(serializeStudent);
  const diabetesChecks = allStudents.filter(s =>
    s.healthConditions.some(c => c.toLowerCase().includes('diabetes'))
  ).map(s => ({ id: s.id, firstName: s.firstName, lastName: s.lastName, grade: s.grade }));

  // Students to follow up (flags contain needsFollowUp)
  const studentsToFollowUp = allStudents.filter(s =>
    s.flags.some(f => f.toLowerCase().includes('followup') || f.toLowerCase().includes('follow'))
  ).map(s => ({ id: s.id, firstName: s.firstName, lastName: s.lastName }));

  // Forms waiting review
  const formsWaitingReview = db.prepare("SELECT * FROM documents WHERE status='unreviewed' ORDER BY createdAt DESC").all();

  // Expiring orders in next 30 days
  const expiringOrders = db.prepare(`
    SELECT a.*, s.firstName, s.lastName
    FROM action_plans a
    JOIN students s ON s.id = a.studentId
    WHERE a.expiresAt IS NOT NULL AND a.expiresAt <= ? AND a.expiresAt >= ?
  `).all(in30, today);

  // Encounter log today
  const encounterLog = db.prepare(`
    SELECT e.*, s.firstName, s.lastName
    FROM encounters e
    JOIN students s ON s.id = e.studentId
    WHERE e.createdAt >= ?
    ORDER BY e.createdAt DESC
  `).all(today + 'T00:00:00.000Z');

  // Rechecks needed
  const rechecksNeeded = db.prepare(`
    SELECT e.*, s.firstName, s.lastName
    FROM encounters e
    JOIN students s ON s.id = e.studentId
    WHERE e.needsRecheck = 1
    ORDER BY e.createdAt DESC
  `).all();

  res.json({ medsDue, diabetesChecks, studentsToFollowUp, formsWaitingReview, expiringOrders, encounterLog, rechecksNeeded });
});

// ── Start ─────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`SMR backend running on http://localhost:${PORT}`));
