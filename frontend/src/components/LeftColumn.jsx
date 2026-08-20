import useStore from '../store';

function statusDot(student) {
  const flags = student.flags || [];
  if (flags.some(f => /urgent|red|missing.*sig/i.test(f))) return 'dot-red';
  if (flags.length > 0) return 'dot-yellow';
  const today = new Date().toISOString().slice(0, 10);
  const in30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const hasExpiring = (student.actionPlansOrders || []).some(a => a.expiresAt && a.expiresAt <= in30 && a.expiresAt >= today);
  if (hasExpiring) return 'dot-yellow';
  return 'dot-green';
}

export default function LeftColumn() {
  const {
    students, selectedStudentId, selectStudent,
    searchQuery, filterGrade, filterCondition, filterFlagged,
    setFilterGrade, setFilterCondition, setFilterFlagged,
  } = useStore();

  const grades = [...new Set(students.map(s => s.grade).filter(Boolean))].sort();
  const allConditions = [...new Set(students.flatMap(s => s.healthConditions || []))].sort();

  let list = students;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(s =>
      s.firstName.toLowerCase().includes(q) ||
      s.lastName.toLowerCase().includes(q) ||
      (s.grade || '').toLowerCase().includes(q)
    );
  }
  if (filterGrade) list = list.filter(s => s.grade === filterGrade);
  if (filterCondition) list = list.filter(s => (s.healthConditions || []).includes(filterCondition));
  if (filterFlagged) list = list.filter(s => (s.flags || []).length > 0);

  return (
    <div className="left-col">
      <div className="left-filters">
        <select value={filterGrade} onChange={e => setFilterGrade(e.target.value)}>
          <option value="">All Grades</option>
          {grades.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={filterCondition} onChange={e => setFilterCondition(e.target.value)}>
          <option value="">All Conditions</option>
          {allConditions.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <label className="flag-filter">
          <input type="checkbox" checked={filterFlagged} onChange={e => setFilterFlagged(e.target.checked)} />
          Flagged only
        </label>
      </div>
      <div className="student-count">{list.length} student{list.length !== 1 ? 's' : ''}</div>
      <ul className="student-list">
        {list.map(s => (
          <li
            key={s.id}
            className={`student-item ${s.id === selectedStudentId ? 'selected' : ''}`}
            onClick={() => selectStudent(s.id)}
          >
            <span className={`dot ${statusDot(s)}`} title="Status" />
            <span className="student-name">{s.lastName}, {s.firstName}</span>
            <span className="student-meta">Gr {s.grade || '?'}</span>
            {(s.healthConditions || []).length > 0 && (
              <span className="condition-chips">
                {s.healthConditions.slice(0, 2).map(c => (
                  <span key={c} className="chip">{c}</span>
                ))}
              </span>
            )}
          </li>
        ))}
        {list.length === 0 && <li className="no-results">No students found</li>}
      </ul>
    </div>
  );
}
