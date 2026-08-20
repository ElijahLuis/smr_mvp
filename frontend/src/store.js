import { create } from 'zustand';
import { api } from './api';

const useStore = create((set, get) => ({
  students: [],
  selectedStudentId: null,
  selectedStudent: null,
  documents: [],
  workflow: null,
  searchQuery: '',
  filterGrade: '',
  filterCondition: '',
  filterFlagged: false,
  activeTab: 'meds',

  setSearch: (q) => set({ searchQuery: q }),
  setFilterGrade: (g) => set({ filterGrade: g }),
  setFilterCondition: (c) => set({ filterCondition: c }),
  setFilterFlagged: (f) => set({ filterFlagged: f }),
  setActiveTab: (t) => set({ activeTab: t }),

  loadStudents: async () => {
    const students = await api.getStudents();
    set({ students });
  },

  selectStudent: async (id) => {
    set({ selectedStudentId: id, activeTab: 'meds' });
    const s = await api.getStudent(id);
    set({ selectedStudent: s });
  },

  refreshSelectedStudent: async () => {
    const { selectedStudentId } = get();
    if (!selectedStudentId) return;
    const s = await api.getStudent(selectedStudentId);
    set({ selectedStudent: s });
  },

  loadDocuments: async () => {
    const documents = await api.getDocuments();
    set({ documents });
  },

  loadWorkflow: async () => {
    const workflow = await api.getDailyWorkflow();
    set({ workflow });
  },

  createStudent: async (data) => {
    await api.createStudent(data);
    await get().loadStudents();
    await get().loadWorkflow();
  },

  updateStudent: async (id, data) => {
    await api.updateStudent(id, data);
    await get().loadStudents();
    await get().refreshSelectedStudent();
    await get().loadWorkflow();
  },

  deleteStudent: async (id) => {
    await api.deleteStudent(id);
    set({ selectedStudentId: null, selectedStudent: null });
    await get().loadStudents();
    await get().loadWorkflow();
  },

  addNote: async (studentId, content) => {
    await api.createNote(studentId, content);
    await get().refreshSelectedStudent();
  },

  addEncounter: async (studentId, data) => {
    await api.createEncounter(studentId, data);
    await get().refreshSelectedStudent();
    await get().loadWorkflow();
  },

  addDocument: async (data) => {
    await api.createDocument(data);
    await get().loadDocuments();
    await get().loadWorkflow();
  },

  updateDocument: async (id, data) => {
    await api.updateDocument(id, data);
    await get().loadDocuments();
    await get().loadWorkflow();
  },

  deleteDocument: async (id) => {
    await api.deleteDocument(id);
    await get().loadDocuments();
    await get().loadWorkflow();
  },
}));

export default useStore;
