import { useEffect, useState } from 'react';
import useStore from './store';
import TopBar from './components/TopBar';
import LeftColumn from './components/LeftColumn';
import CenterPanel from './components/CenterPanel';
import RightColumn from './components/RightColumn';
import StudentForm from './components/StudentForm';
import DocumentForm from './components/DocumentForm';
import './App.css';

export default function App() {
  const { loadStudents, loadDocuments, loadWorkflow, createStudent, updateStudent } = useStore();
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [showDocumentForm, setShowDocumentForm] = useState(false);

  useEffect(() => {
    loadStudents();
    loadDocuments();
    loadWorkflow();
  }, []);

  const handleSaveStudent = async (data) => {
    if (editingStudent) {
      await updateStudent(editingStudent.id, data);
    } else {
      await createStudent(data);
    }
    setShowStudentForm(false);
    setEditingStudent(null);
  };

  const handleEditStudent = (s) => {
    setEditingStudent(s);
    setShowStudentForm(true);
  };

  return (
    <div className="app">
      <TopBar
        onAddStudent={() => { setEditingStudent(null); setShowStudentForm(true); }}
        onAddDocument={() => setShowDocumentForm(true)}
      />
      <div className="dashboard">
        <LeftColumn />
        <CenterPanel onEditStudent={handleEditStudent} />
        <RightColumn />
      </div>

      {showStudentForm && (
        <StudentForm
          initial={editingStudent}
          onSave={handleSaveStudent}
          onCancel={() => { setShowStudentForm(false); setEditingStudent(null); }}
        />
      )}

      {showDocumentForm && (
        <DocumentForm onClose={() => setShowDocumentForm(false)} />
      )}
    </div>
  );
}
