import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  STORAGE_KEY,
  SEED_USERS,
  createInitialState,
} from '../data/seedData.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [persisted, setPersisted] = useLocalStorage(STORAGE_KEY, createInitialState);
  const [activeNav, setActiveNav] = useState('assignments');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [simulatedError, setSimulatedError] = useState(false);
  const [emptyPreview, setEmptyPreview] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Sync Tailwind dark mode class
  useEffect(() => {
    const root = document.documentElement;
    if (persisted.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [persisted.theme]);
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const addToast = useCallback((message, tone = 'default') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = useMemo(() => {
    return SEED_USERS.find((u) => u.id === persisted.currentUserId) || SEED_USERS[2];
  }, [persisted.currentUserId]);

  const students = useMemo(() => SEED_USERS.filter((u) => u.role === 'student'), []);
  const professors = useMemo(() => SEED_USERS.filter((u) => u.role === 'admin'), []);

  const visibleAssignments = useMemo(() => {
    if (emptyPreview) return [];
    if (currentUser.role === 'admin') {
      return persisted.assignments.filter((a) => a.createdBy === currentUser.id);
    }
    return persisted.assignments.filter((a) => a.assignedTo.includes(currentUser.id));
  }, [persisted.assignments, currentUser, emptyPreview]);

  const visibleActivities = useMemo(() => {
    const visibleIds = new Set(visibleAssignments.map((a) => a.id));
    if (currentUser.role === 'admin') {
      return persisted.activities.filter(
        (act) => visibleIds.has(act.assignmentId) || act.actorId === currentUser.id
      );
    }
    return persisted.activities.filter(
      (act) => act.actorId === currentUser.id || (act.type === 'created' && visibleIds.has(act.assignmentId))
    );
  }, [persisted.activities, visibleAssignments, currentUser]);
  const isAuthenticated = Boolean(persisted.isAuthenticated);

  const login = useCallback(
    (user) => {
      setPersisted((prev) => ({ ...prev, currentUserId: user.id, isAuthenticated: true }));
      setActiveNav('assignments');
    },
    [setPersisted]
  );

  const logout = useCallback(() => {
    setPersisted((prev) => ({ ...prev, isAuthenticated: false }));
    setMobileMenuOpen(false);
    setCommandOpen(false);
  }, [setPersisted]);
  const avatars = persisted.avatars || {};

  const updateAvatar = useCallback(
    (userId, dataUrl) => {
      setPersisted((prev) => {
        const next = { ...(prev.avatars || {}) };
        if (dataUrl) next[userId] = dataUrl;
        else delete next[userId];
        return { ...prev, avatars: next };
      });
      addToast(dataUrl ? 'Profile photo updated.' : 'Profile photo removed.', 'success');
    },
    [setPersisted, addToast]
  );

  const switchUser = useCallback(
    (userId) => {
      const nextUser = SEED_USERS.find((u) => u.id === userId);
      if (!nextUser || nextUser.id === persisted.currentUserId) return;

      setIsLoading(true);
      setSimulatedError(false);
      setEmptyPreview(false);
      setMobileMenuOpen(false);

      setTimeout(() => {
        setPersisted((prev) => ({ ...prev, currentUserId: userId }));
        setActiveNav('assignments');
        setIsLoading(false);
        addToast(
          `Switched to ${nextUser.name} (${nextUser.role === 'admin' ? 'Professor' : 'Student'})`
        );
      }, 220);
    },
    [persisted.currentUserId, setPersisted, addToast]
  );

  const toggleTheme = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, [setPersisted]);

  const submitAssignment = useCallback(
    (assignmentId, note = '') => {
      if (currentUser.role !== 'student') return;
      const now = new Date().toISOString();
      let targetTitle = '';
      let targetCode = '';

      setPersisted((prev) => {
        const nextAssignments = prev.assignments.map((asg) => {
          if (asg.id !== assignmentId) return asg;
          targetTitle = asg.title;
          targetCode = asg.code;
          return {
            ...asg,
            submissions: {
              ...asg.submissions,
              [currentUser.id]: {
                submittedAt: now,
                note: note.trim(),
              },
            },
          };
        });

        const newActivity = {
          id: `act-${Date.now()}`,
          type: 'submission',
          actorId: currentUser.id,
          assignmentId,
          assignmentCode: targetCode || 'TASK',
          summary: `Verified submission for ${targetTitle || 'assignment'}`,
          timestamp: now,
        };

        return {
          ...prev,
          assignments: nextAssignments,
          activities: [newActivity, ...prev.activities],
        };
      });

      addToast('Submission confirmed and recorded.', 'success');
    },
    [currentUser, setPersisted, addToast]
  );

  const createAssignment = useCallback(
    (payload) => {
      if (currentUser.role !== 'admin') return null;
      const now = new Date().toISOString();
      const id = `asg-${Date.now()}`;
      const prefix = currentUser.id === 'prof-1' ? 'CS301' : 'SE304';
      const existingCount = persisted.assignments.filter((a) => a.createdBy === currentUser.id).length;
      const code = payload.code?.trim() || `${prefix}-0${existingCount + 1}`;

      const newAssignment = {
        id,
        code,
        title: payload.title.trim(),
        course:
          payload.course?.trim() ||
          (currentUser.id === 'prof-1'
            ? 'CS301 · Distributed Systems'
            : 'SE304 · Human-Computer Systems'),
        description: payload.description.trim(),
        dueDate: payload.dueDate,
        driveLink: payload.driveLink.trim(),
        createdBy: currentUser.id,
        createdAt: now,
        assignedTo: payload.assignedTo,
        priority: payload.priority || 'Medium',
        submissions: {},
      };

      const newActivity = {
        id: `act-${Date.now()}`,
        type: 'created',
        actorId: currentUser.id,
        assignmentId: id,
        assignmentCode: code,
        summary: `Published ${newAssignment.title} to ${
          payload.assignedTo.length === students.length
            ? 'all students'
            : `${payload.assignedTo.length} student${payload.assignedTo.length === 1 ? '' : 's'}`
        }`,
        timestamp: now,
      };

      setPersisted((prev) => ({
        ...prev,
        assignments: [newAssignment, ...prev.assignments],
        activities: [newActivity, ...prev.activities],
      }));
      setEmptyPreview(false);
      addToast(`Created "${newAssignment.title}"`, 'success');
      return id;
    },
    [currentUser, persisted.assignments, students.length, setPersisted, addToast]
  );

  const updateAssignment = useCallback(
    (assignmentId, payload) => {
      if (currentUser.role !== 'admin') return;
      const now = new Date().toISOString();

      setPersisted((prev) => {
        let code = '';
        const nextAssignments = prev.assignments.map((asg) => {
          if (asg.id !== assignmentId || asg.createdBy !== currentUser.id) return asg;
          code = payload.code?.trim() || asg.code;
          return {
            ...asg,
            code,
            title: payload.title.trim(),
            course: payload.course?.trim() || asg.course,
            description: payload.description.trim(),
            dueDate: payload.dueDate,
            driveLink: payload.driveLink.trim(),
            assignedTo: payload.assignedTo,
            priority: payload.priority || asg.priority,
          };
        });

        const newActivity = {
          id: `act-${Date.now()}`,
          type: 'updated',
          actorId: currentUser.id,
          assignmentId,
          assignmentCode: code || 'TASK',
          summary: `Updated details for ${payload.title.trim()}`,
          timestamp: now,
        };

        return {
          ...prev,
          assignments: nextAssignments,
          activities: [newActivity, ...prev.activities],
        };
      });

      addToast(`Updated "${payload.title.trim()}"`, 'success');
    },
    [currentUser, setPersisted, addToast]
  );

  const duplicateAssignment = useCallback(
    (assignment) => {
      if (currentUser.role !== 'admin') return null;
      return createAssignment({
        ...assignment,
        code: `${assignment.code}-COPY`,
        title: `${assignment.title} (Copy)`,
      });
    },
    [currentUser, createAssignment]
  );

  const deleteAssignment = useCallback(
    (assignmentId) => {
      if (currentUser.role !== 'admin') return;
      const target = persisted.assignments.find((a) => a.id === assignmentId);
      if (!target || target.createdBy !== currentUser.id) return;

      const now = new Date().toISOString();
      setPersisted((prev) => ({
        ...prev,
        assignments: prev.assignments.filter((a) => a.id !== assignmentId),
        activities: [
          {
            id: `act-${Date.now()}`,
            type: 'deleted',
            actorId: currentUser.id,
            assignmentId,
            assignmentCode: target.code,
            summary: `Removed assignment "${target.title}"`,
            timestamp: now,
          },
          ...prev.activities,
        ],
      }));
      addToast(`Deleted "${target.title}"`, 'default');
    },
    [currentUser, persisted.assignments, setPersisted, addToast]
  );

  // Evaluator utility controls
  const triggerLoadingPreview = useCallback(() => {
    setSimulatedError(false);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1200);
  }, []);

  const triggerErrorPreview = useCallback(() => {
    setIsLoading(false);
    setSimulatedError(true);
  }, []);

  const retryFromError = useCallback(() => {
    setSimulatedError(false);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      addToast('Connection restored.', 'success');
    }, 450);
  }, [addToast]);

  const toggleEmptyPreview = useCallback(() => {
    setSimulatedError(false);
    setEmptyPreview((prev) => {
      const next = !prev;
      addToast(next ? 'Previewing empty state' : 'Restored workspace items');
      return next;
    });
  }, [addToast]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    // Preserve theme and the signed-in flag so a reset doesn't log the user out
    setPersisted((prev) => ({
      ...fresh,
      theme: prev.theme,
      isAuthenticated: prev.isAuthenticated,
      avatars: prev.avatars || {},
    }));
    setEmptyPreview(false);
    setSimulatedError(false);
    setActiveNav('assignments');
    addToast('Workspace reset to default seed data.', 'success');
  }, [setPersisted, addToast]);

  const getUserById = useCallback(
    (id) => SEED_USERS.find((u) => u.id === id),
    []
  );

  const value = {
    users: SEED_USERS,
    students,
    professors,
    currentUser,
    isAuthenticated,
    login,
    logout,
    avatars,
    updateAvatar,
    theme: persisted.theme,
    assignments: visibleAssignments,
    activities: visibleActivities,
    activeNav,
    setActiveNav,
    mobileMenuOpen,
    setMobileMenuOpen,
    commandOpen,
    setCommandOpen,
    isLoading,
    simulatedError,
    emptyPreview,
    toasts,
    addToast,
    dismissToast,
    switchUser,
    toggleTheme,
    submitAssignment,
    createAssignment,
    updateAssignment,
    duplicateAssignment,
    deleteAssignment,
    triggerLoadingPreview,
    triggerErrorPreview,
    retryFromError,
    toggleEmptyPreview,
    resetDemoData,
    getUserById,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used inside a DashboardProvider');
  }
  return ctx;
}