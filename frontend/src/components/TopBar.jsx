import { useState } from 'react';
import useStore from '../store';

export default function TopBar({ onAddStudent, onAddDocument }) {
  const { searchQuery, setSearch, workflow } = useStore();
  const alertCount = workflow
    ? (workflow.formsWaitingReview?.length || 0) + (workflow.expiringOrders?.length || 0)
    : 0;

  return (
    <div className="topbar">
      <div className="topbar-brand">🏥 SMR – A.N. Pritzker Elementary</div>
      <input
        className="topbar-search"
        placeholder="Search students…"
        value={searchQuery}
        onChange={e => setSearch(e.target.value)}
      />
      <div className="topbar-actions">
        <button onClick={onAddDocument} className="btn btn-secondary">+ Document</button>
        <button onClick={onAddStudent} className="btn btn-primary">+ Student</button>
        {alertCount > 0 && (
          <span className="alert-badge">{alertCount} ⚠</span>
        )}
      </div>
    </div>
  );
}
