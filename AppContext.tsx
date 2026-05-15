import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from './utils/supabaseClient';
import { Colors } from './constants/Colors';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  studentId: string;
  course: string;
  section: string;
  photo?: string | null;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  subject: string;
  deadline: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  type: 'assignment' | 'quiz' | 'project' | 'exam';
}

export interface ClassSchedule {
  id: string;
  user_id: string;
  subject: string;
  subjectCode: string;
  days: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')[];
  startTime: string;
  endTime: string;
  room: string;
  professor: string;
  units: number;
}

export interface Grade {
  id: string;
  user_id: string;
  subject: string;
  subjectCode: string;
  units: number;
  midterm: number | null;
  final: number | null;
  gwa: number | null;
}

// ─── New Types ────────────────────────────────────────────────────────────────

export interface Subject {
  id: string;
  code: string;
  name: string;
  professor: string;
  units: number;
  color?: string;
}

export interface SessionLog {
  id: string;
  subjectCode: string;
  subjectName: string;
  date: string;
  startTime: string;
  endTime: string;
  topic: string;
  remarks: string;
  type: 'f2f' | 'synchronous' | 'asynchronous';
}

export interface StudySession {
  id: string;
  subjectCode: string;
  subjectName: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

export interface Note {
  id: string;
  subjectCode: string;
  subjectName: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExamSchedule {
  id: string;
  subjectCode: string;
  subjectName: string;
  title: string;
  date: string;
  room: string;
  notes: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  type: 'multiple_choice' | 'identification' | 'enumeration';
  question: string;
  choices?: string[];
  correctAnswer: string;
  points: number;
}

export interface Reviewer {
  id: string;
  subjectCode: string;
  subjectName: string;
  title: string;
  createdAt: string;
  flashcards: Flashcard[];
  questions: QuizQuestion[];
}

// ─── Context Type ─────────────────────────────────────────────────────────────

interface AppContextType {
  // existing
  theme: typeof Colors.light;
  isDarkMode: boolean;
  toggleTheme: () => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => Promise<void>;
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  schedule: ClassSchedule[];
  setSchedule: (schedule: ClassSchedule[]) => void;
  grades: Grade[];
  setGrades: (grades: Grade[]) => void;
  loading: boolean;
  refreshUserData: () => Promise<void>;
  // new
  subjects: Subject[];
  setSubjects: (subjects: Subject[]) => void;
  sessionLogs: SessionLog[];
  setSessionLogs: (logs: SessionLog[]) => void;
  studySessions: StudySession[];
  setStudySessions: (sessions: StudySession[]) => void;
  notes: Note[];
  setNotes: (notes: Note[]) => void;
  examSchedules: ExamSchedule[];
  setExamSchedules: (exams: ExamSchedule[]) => void;
  reviewers: Reviewer[];
  setReviewers: (reviewers: Reviewer[]) => void;
}

const AppContext = createContext<AppContextType>({
  theme: Colors.light,
  isDarkMode: false,
  toggleTheme: () => { return; },
  currentUser: null,
  setCurrentUser: async () => { return; },
  tasks: [],
  setTasks: () => { return; },
  schedule: [],
  setSchedule: () => { return; },
  grades: [],
  setGrades: () => { return; },
  loading: false,
  refreshUserData: async () => { return; },
  subjects: [],
  setSubjects: () => { return; },
  sessionLogs: [],
  setSessionLogs: () => { return; },
  studySessions: [],
  setStudySessions: () => { return; },
  notes: [],
  setNotes: () => { return; },
  examSchedules: [],
  setExamSchedules: () => { return; },
  reviewers: [],
  setReviewers: () => { return; },
});

export function useApp() {
  return useContext(AppContext);
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [isDarkMode, setIsDarkMode]         = useState(false);
  const [currentUser, setCurrentUserState]  = useState<User | null>(null);
  const [tasks, setTasksState]              = useState<Task[]>([]);
  const [schedule, setScheduleState]        = useState<ClassSchedule[]>([]);
  const [grades, setGradesState]            = useState<Grade[]>([]);
  const [loading, setLoading]               = useState(false);

  // new state
  const [subjects, setSubjectsState]           = useState<Subject[]>([]);
  const [sessionLogs, setSessionLogsState]     = useState<SessionLog[]>([]);
  const [studySessions, setStudySessionsState] = useState<StudySession[]>([]);
  const [notes, setNotesState]                 = useState<Note[]>([]);
  const [examSchedules, setExamSchedulesState] = useState<ExamSchedule[]>([]);
  const [reviewers, setReviewersState]         = useState<Reviewer[]>([]);

  const theme       = isDarkMode ? Colors.dark : Colors.light;
  const toggleTheme = () => setIsDarkMode(prev => !prev);

  // ── Fetch all data for a user ─────────────────────────────────────────────

  const loadUserData = async (userId: string) => {
    setLoading(true);
    try {
      const [{ data: td }, { data: sd }, { data: gd }] = await Promise.all([
        supabase.from('tasks').select('*').eq('user_id', userId).order('deadline', { ascending: true }),
        supabase.from('schedule').select('*').eq('user_id', userId),
        supabase.from('grades').select('*').eq('user_id', userId),
      ]);

      setTasksState((td || []).map((t: any): Task => ({
        id: t.id, user_id: t.user_id, title: t.title,
        description: t.description ?? '', subject: t.subject,
        deadline: t.deadline, status: t.status,
        priority: t.priority, type: t.type,
      })));

      const scheduleList: ClassSchedule[] = (sd || []).map((s: any): ClassSchedule => ({
        id: s.id, user_id: s.user_id, subject: s.subject,
        subjectCode: s.subject_code, days: s.days,
        startTime: s.start_time, endTime: s.end_time,
        room: s.room, professor: s.professor, units: s.units,
      }));
      setScheduleState(scheduleList);

      const gradeValuesMap: Record<string, { midterm: number | null; final: number | null; gwa: number | null }> = {};
      (gd || []).forEach((g: any) => {
        gradeValuesMap[g.id] = { midterm: g.midterm ?? null, final: g.final ?? null, gwa: g.gwa ?? null };
      });

      const derivedGrades: Grade[] = scheduleList.map((c): Grade => {
        const saved = gradeValuesMap[c.id] ?? {};
        return {
          id:          c.id,
          user_id:     userId,
          subject:     c.subject,
          subjectCode: c.subjectCode,
          units:       c.units,
          midterm:     saved.midterm ?? null,
          final:       saved.final   ?? null,
          gwa:         saved.gwa     ?? null,
        };
      });
      setGradesState(derivedGrades);

      // Load new feature data from Supabase
      // These tables are optional — if they don't exist yet the queries return empty arrays
      const [{ data: subData }, { data: logData }, { data: ssData }, { data: noteData }, { data: examData }, { data: revData }] = await Promise.all([
        supabase.from('subjects').select('*').eq('user_id', userId),
        supabase.from('session_logs').select('*').eq('user_id', userId).order('date', { ascending: false }),
        supabase.from('study_sessions').select('*').eq('user_id', userId).order('start_time', { ascending: false }),
        supabase.from('notes').select('*').eq('user_id', userId).order('updated_at', { ascending: false }),
        supabase.from('exam_schedules').select('*').eq('user_id', userId).order('date', { ascending: true }),
        supabase.from('reviewers').select('*').eq('user_id', userId),
      ]);

      if (subData) setSubjectsState(subData.map((s: any): Subject => ({
        id: s.id,
        code: s.code,
        name: s.name,
        professor: s.professor,
        units: s.units,
        color: s.color ?? undefined,
      })));

      if (logData) setSessionLogsState(logData.map((l: any): SessionLog => ({
        id: l.id,
        subjectCode: l.subject_code ?? l.subjectCode,
        subjectName: l.subject_name ?? l.subjectName,
        date: l.date,
        startTime: l.start_time ?? l.startTime,
        endTime: l.end_time ?? l.endTime,
        topic: l.topic,
        remarks: l.remarks,
        type: l.type,
      })));

      if (ssData) setStudySessionsState(ssData.map((s: any): StudySession => ({
        id: s.id,
        subjectCode: s.subject_code ?? s.subjectCode,
        subjectName: s.subject_name ?? s.subjectName,
        startTime: s.start_time ?? s.startTime,
        endTime: s.end_time ?? s.endTime,
        durationMinutes: s.duration_minutes ?? s.durationMinutes ?? 0,
      })));

      if (noteData) setNotesState(noteData.map((n: any): Note => ({
        id: n.id,
        subjectCode: n.subject_code ?? n.subjectCode,
        subjectName: n.subject_name ?? n.subjectName,
        title: n.title,
        content: n.content,
        createdAt: n.created_at ?? n.createdAt,
        updatedAt: n.updated_at ?? n.updatedAt,
      })));

      if (examData) setExamSchedulesState(examData.map((e: any): ExamSchedule => ({
        id: e.id,
        subjectCode: e.subject_code ?? e.subjectCode,
        subjectName: e.subject_name ?? e.subjectName,
        title: e.title,
        date: e.date,
        room: e.room,
        notes: e.notes,
      })));

      if (revData) setReviewersState(revData.map((r: any): Reviewer => ({
        id: r.id,
        subjectCode: r.subject_code ?? r.subjectCode,
        subjectName: r.subject_name ?? r.subjectName,
        title: r.title,
        createdAt: r.created_at ?? r.createdAt,
        flashcards: r.flashcards ?? [],
        questions: r.questions ?? [],
      })));

    } catch (e) {
      console.error('loadUserData error:', e);
    }
    setLoading(false);
  };

  // ── Login / Logout ────────────────────────────────────────────────────────

  const setCurrentUser = async (user: User | null) => {
    setCurrentUserState(user);
    if (user) {
      await loadUserData(user.id);
    } else {
      setTasksState([]);
      setScheduleState([]);
      setGradesState([]);
      setSubjectsState([]);
      setSessionLogsState([]);
      setStudySessionsState([]);
      setNotesState([]);
      setExamSchedulesState([]);
      setReviewersState([]);
      await supabase.auth.signOut();
    }
  };

  const refreshUserData = async () => {
    if (currentUser) await loadUserData(currentUser.id);
  };

  // ── Sync tasks ────────────────────────────────────────────────────────────

  const setTasks = async (newTasks: Task[]) => {
    setTasksState(newTasks);
    if (!currentUser) return;

    const { data: ex } = await supabase.from('tasks').select('id').eq('user_id', currentUser.id);
    const exIds  = new Set((ex || []).map((t: any) => t.id));
    const newIds = new Set(newTasks.map(t => t.id));

    for (const t of newTasks) {
      const row = {
        id: t.id, user_id: currentUser.id, title: t.title,
        description: t.description ?? '', subject: t.subject,
        deadline: t.deadline, status: t.status, priority: t.priority, type: t.type,
      };
      if (exIds.has(t.id)) await supabase.from('tasks').update(row).eq('id', t.id);
      else                  await supabase.from('tasks').insert(row);
    }
    for (const id of exIds) {
      if (!newIds.has(id)) await supabase.from('tasks').delete().eq('id', id);
    }
  };

  // ── Sync schedule ─────────────────────────────────────────────────────────

  const setSchedule = async (newSchedule: ClassSchedule[]) => {
    setScheduleState(newSchedule);
    if (!currentUser) return;

    const { data: ex } = await supabase.from('schedule').select('id').eq('user_id', currentUser.id);
    const exIds  = new Set((ex || []).map((s: any) => s.id));
    const newIds = new Set(newSchedule.map(c => c.id));

    for (const c of newSchedule) {
      const row = {
        id: c.id, user_id: currentUser.id, subject: c.subject,
        subject_code: c.subjectCode, days: c.days,
        start_time: c.startTime, end_time: c.endTime,
        room: c.room, professor: c.professor, units: c.units,
      };
      if (exIds.has(c.id)) {
        await supabase.from('schedule').update(row).eq('id', c.id);
      } else {
        await supabase.from('schedule').insert(row);

        const gradeRow = {
          id:           c.id,
          user_id:      currentUser.id,
          subject:      c.subject,
          subject_code: c.subjectCode,
          units:        c.units,
          midterm:      null,
          final:        null,
          gwa:          null,
        };
        await supabase.from('grades').insert(gradeRow);

        setGradesState(prev => {
          if (prev.some(g => g.id === c.id)) return prev;
          return [...prev, {
            id:          c.id,
            user_id:     currentUser.id,
            subject:     c.subject,
            subjectCode: c.subjectCode,
            units:       c.units,
            midterm:     null,
            final:       null,
            gwa:         null,
          }];
        });
      }
    }

    for (const id of exIds) {
      if (!newIds.has(id)) {
        await supabase.from('schedule').delete().eq('id', id);
        await supabase.from('grades').delete().eq('id', id);
        setGradesState(prev => prev.filter(g => g.id !== id));
      }
    }
  };

  // ── Sync grades ───────────────────────────────────────────────────────────

  const setGrades = async (newGrades: Grade[]) => {
    setGradesState(newGrades);
    if (!currentUser) return;

    for (const g of newGrades) {
      await supabase.from('grades').upsert({
        id: g.id, user_id: currentUser.id, subject: g.subject,
        subject_code: g.subjectCode, units: g.units,
        midterm: g.midterm, final: g.final, gwa: g.gwa,
      });
    }
  };

  // ── Sync subjects ─────────────────────────────────────────────────────────

  const setSubjects = async (newSubjects: Subject[]) => {
    setSubjectsState(newSubjects);
    if (!currentUser) return;

    const { data: ex } = await supabase.from('subjects').select('id').eq('user_id', currentUser.id);
    const exIds  = new Set((ex || []).map((s: any) => s.id));
    const newIds = new Set(newSubjects.map(s => s.id));

    for (const s of newSubjects) {
      const row = { id: s.id, user_id: currentUser.id, code: s.code, name: s.name, professor: s.professor, units: s.units, color: s.color ?? null };
      if (exIds.has(s.id)) await supabase.from('subjects').update(row).eq('id', s.id);
      else                  await supabase.from('subjects').insert(row);
    }
    for (const id of exIds) {
      if (!newIds.has(id)) await supabase.from('subjects').delete().eq('id', id);
    }
  };

  // ── Sync session logs ─────────────────────────────────────────────────────

  const setSessionLogs = async (newLogs: SessionLog[]) => {
    setSessionLogsState(newLogs);
    if (!currentUser) return;

    const { data: ex } = await supabase.from('session_logs').select('id').eq('user_id', currentUser.id);
    const exIds  = new Set((ex || []).map((l: any) => l.id));
    const newIds = new Set(newLogs.map(l => l.id));

    for (const l of newLogs) {
      const row = { id: l.id, user_id: currentUser.id, subject_code: l.subjectCode, subject_name: l.subjectName, date: l.date, start_time: l.startTime, end_time: l.endTime, topic: l.topic, remarks: l.remarks, type: l.type };
      if (exIds.has(l.id)) await supabase.from('session_logs').update(row).eq('id', l.id);
      else                  await supabase.from('session_logs').insert(row);
    }
    for (const id of exIds) {
      if (!newIds.has(id)) await supabase.from('session_logs').delete().eq('id', id);
    }
  };

  // ── Sync study sessions ───────────────────────────────────────────────────

  const setStudySessions = async (newSessions: StudySession[]) => {
    setStudySessionsState(newSessions);
    if (!currentUser) return;

    const { data: ex } = await supabase.from('study_sessions').select('id').eq('user_id', currentUser.id);
    const exIds  = new Set((ex || []).map((s: any) => s.id));
    const newIds = new Set(newSessions.map(s => s.id));

    for (const s of newSessions) {
      const row = { id: s.id, user_id: currentUser.id, subject_code: s.subjectCode, subject_name: s.subjectName, start_time: s.startTime, end_time: s.endTime, duration_minutes: s.durationMinutes };
      if (exIds.has(s.id)) await supabase.from('study_sessions').update(row).eq('id', s.id);
      else                  await supabase.from('study_sessions').insert(row);
    }
    for (const id of exIds) {
      if (!newIds.has(id)) await supabase.from('study_sessions').delete().eq('id', id);
    }
  };

  // ── Sync notes ────────────────────────────────────────────────────────────

  const setNotes = async (newNotes: Note[]) => {
    setNotesState(newNotes);
    if (!currentUser) return;

    const { data: ex } = await supabase.from('notes').select('id').eq('user_id', currentUser.id);
    const exIds  = new Set((ex || []).map((n: any) => n.id));
    const newIds = new Set(newNotes.map(n => n.id));

    for (const n of newNotes) {
      const row = { id: n.id, user_id: currentUser.id, subject_code: n.subjectCode, subject_name: n.subjectName, title: n.title, content: n.content, created_at: n.createdAt, updated_at: n.updatedAt };
      if (exIds.has(n.id)) await supabase.from('notes').update(row).eq('id', n.id);
      else                  await supabase.from('notes').insert(row);
    }
    for (const id of exIds) {
      if (!newIds.has(id)) await supabase.from('notes').delete().eq('id', id);
    }
  };

  // ── Sync exam schedules ───────────────────────────────────────────────────

  const setExamSchedules = async (newExams: ExamSchedule[]) => {
    setExamSchedulesState(newExams);
    if (!currentUser) return;

    const { data: ex } = await supabase.from('exam_schedules').select('id').eq('user_id', currentUser.id);
    const exIds  = new Set((ex || []).map((e: any) => e.id));
    const newIds = new Set(newExams.map(e => e.id));

    for (const e of newExams) {
      const row = { id: e.id, user_id: currentUser.id, subject_code: e.subjectCode, subject_name: e.subjectName, title: e.title, date: e.date, room: e.room, notes: e.notes };
      if (exIds.has(e.id)) await supabase.from('exam_schedules').update(row).eq('id', e.id);
      else                  await supabase.from('exam_schedules').insert(row);
    }
    for (const id of exIds) {
      if (!newIds.has(id)) await supabase.from('exam_schedules').delete().eq('id', id);
    }
  };

  // ── Sync reviewers ────────────────────────────────────────────────────────

  const setReviewers = async (newReviewers: Reviewer[]) => {
    setReviewersState(newReviewers);
    if (!currentUser) return;

    const { data: ex } = await supabase.from('reviewers').select('id').eq('user_id', currentUser.id);
    const exIds  = new Set((ex || []).map((r: any) => r.id));
    const newIds = new Set(newReviewers.map(r => r.id));

    for (const r of newReviewers) {
      const row = { id: r.id, user_id: currentUser.id, subject_code: r.subjectCode, subject_name: r.subjectName, title: r.title, created_at: r.createdAt, flashcards: r.flashcards, questions: r.questions };
      if (exIds.has(r.id)) await supabase.from('reviewers').update(row).eq('id', r.id);
      else                  await supabase.from('reviewers').insert(row);
    }
    for (const id of exIds) {
      if (!newIds.has(id)) await supabase.from('reviewers').delete().eq('id', id);
    }
  };

  // ── Restore Supabase session on app start ─────────────────────────────────

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) return;

        const { data: p } = await supabase
          .from('users').select('*').eq('id', session.user.id).single();

        if (p) {
          const user: User = {
            id: p.id, name: p.name, email: p.email,
            studentId: p.student_id, course: p.course,
            section: p.section, photo: p.photo ?? null,
          };
          setCurrentUserState(user);
          await loadUserData(user.id);
        }
      } catch (e) {
        console.error('Session restore error:', e);
      }
    };
    restoreSession();
  }, []);

  return (
    <AppContext.Provider value={{
      theme, isDarkMode, toggleTheme,
      currentUser, setCurrentUser,
      tasks, setTasks,
      schedule, setSchedule,
      grades, setGrades,
      loading, refreshUserData,
      subjects, setSubjects,
      sessionLogs, setSessionLogs,
      studySessions, setStudySessions,
      notes, setNotes,
      examSchedules, setExamSchedules,
      reviewers, setReviewers,
    }}>
      {children}
    </AppContext.Provider>
  );
}
