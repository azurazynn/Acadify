// ─── types/navigation.ts ─────────────────────────────────────────────────────

export type { Task, ClassSchedule, Grade, User } from '../AppContext';

// ── New feature types ─────────────────────────────────────────────────────────
export type {
  Subject,
  SessionLog,
  StudySession,
  Note,
  ExamSchedule,
  Flashcard,
  QuizQuestion,
  Reviewer,
} from '../AppContext';

// ─── Navigation param lists ───────────────────────────────────────────────────

export type RootStackParamList = {
  Splash:    undefined;
  Login:     undefined;
  SignUp:    undefined;
  Main:      undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Tasks:     undefined;
  Schedule:  undefined;
  Grades:    undefined;
  Profile:   undefined;
  More:      undefined;
};

export type TaskStackParamList = {
  TasksList:  undefined;
  TaskDetail: { taskId: string };
  AddTask:    undefined;
};

export type ScheduleStackParamList = {
  ScheduleList: undefined;
  AddClass:     undefined;
};

export type MoreStackParamList = {
  MoreMenu:      undefined;
  Subjects:      undefined;
  SessionLog:    undefined;
  Calendar:      undefined;
  StudyTimer:    undefined;
  Notes:         undefined;
  ExamCountdown: undefined;
  Reviewer:      undefined;
  AIAssistant:   undefined;
};