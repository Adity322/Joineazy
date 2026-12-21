import React, { useState } from 'react';
import { useDashboard } from './context/DashboardContext.jsx';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { TopBar } from './components/layout/TopBar.jsx';
import { CommandPalette } from './components/common/CommandPalette.jsx';
import { ActivityLedger } from './components/common/ActivityLedger.jsx';
import { SkeletonLoader } from './components/common/SkeletonLoader.jsx';
import { ErrorState } from './components/common/ErrorState.jsx';
import { ToastContainer } from './components/common/ToastContainer.jsx';
import { StudentWorkspace } from './components/student/StudentWorkspace.jsx';
import { StudentCalendar } from './components/student/StudentCalendar.jsx';
import { ProfessorWorkspace } from './components/professor/ProfessorWorkspace.jsx';
import { ClassMatrix } from './components/professor/ClassMatrix.jsx';
import { AssignmentDrawer } from './components/professor/AssignmentDrawer.jsx';
import { JoineazyPortal } from './components/auth/JoineazyPortal.jsx';

export default function App() {
  const { currentUser, activeNav, setActiveNav, isLoading, simulatedError,
        retryFromError, isAuthenticated, login, theme, toggleTheme, avatars } = useDashboard();
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);

  const openCreateDrawer = () => {
    setEditingAssignment(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (assignment) => {
    setEditingAssignment(assignment);
    setDrawerOpen(true);
  };
if (!isAuthenticated) {
  return (
    <JoineazyPortal
      onLogin={login}
      theme={theme}
      onToggleTheme={toggleTheme}
      avatars={avatars}
    />
  );
}
  const renderContent = () => {
    if (isLoading) return <SkeletonLoader />;
    if (simulatedError) return <ErrorState onRetry={retryFromError} />;

    if (activeNav === 'activity') {
      return <ActivityLedger />;
    }

    if (currentUser.role === 'student') {
      if (activeNav === 'calendar') {
        return (
          <StudentCalendar
            onOpenAssignment={(id) => {
              setSelectedAssignmentId(id);
              setActiveNav('assignments');
            }}
          />
        );
      }
      return (
        <StudentWorkspace
          selectedId={selectedAssignmentId}
          setSelectedId={setSelectedAssignmentId}
        />
      );
    }

    // Professor views
    if (activeNav === 'matrix') {
      return (
        <ClassMatrix
          onInspectAssignment={(id) => {
            setSelectedAssignmentId(id);
            setActiveNav('assignments');
          }}
        />
      );
    }

    return (
      <ProfessorWorkspace
        selectedId={selectedAssignmentId}
        setSelectedId={setSelectedAssignmentId}
        onOpenCreate={openCreateDrawer}
        onOpenEdit={openEditDrawer}
      />
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F7F7F5] dark:bg-[#0B0B0C] text-zinc-900 dark:text-zinc-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onOpenCreate={openCreateDrawer} />
        <main className="flex-1">{renderContent()}</main>
      </div>

      <CommandPalette
        onSelectAssignment={(id) => setSelectedAssignmentId(id)}
        onOpenCreate={openCreateDrawer}
      />

      {currentUser.role === 'admin' && (
        <AssignmentDrawer
          open={drawerOpen}
          initialAssignment={editingAssignment}
          onClose={() => setDrawerOpen(false)}
          onSaved={(savedId) => {
            if (savedId) {
              setSelectedAssignmentId(savedId);
              setActiveNav('assignments');
            }
          }}
        />
      )}

      <ToastContainer />
    </div>
  );
}
