export type ClassroomClass = {
  id: string;
  title: string;
  description: string | null;
  invite_code: string;
  teacher_name: string;
  program: string;
  batch: number;
  section: string;
  cohort_label: string;
  student_count: number;
  can_manage: boolean;
};

export type ClassroomSession = {
  class_id: string;
  title: string;
  teacher_name: string;
  weekday: number;
  starts_at: string;
  ends_at: string;
  room: string | null;
  note: string | null;
};

export type ClassroomMarks = {
  scope: 'own' | 'class';
  columns: { id: string; name: string; max_score: number }[];
  rows: {
    roll_number?: string;
    student_name?: string;
    scores: Record<string, number | null>;
  }[];
};

export type ClassroomList = {
  items: ClassroomClass[];
  schedule: ClassroomSession[];
  cohort_label: string | null;
  roll_ready: boolean;
  can_create: boolean;
};

export type ClassroomAnnouncement = {
  id: string;
  body: string;
  author_name: string;
  created_at: string;
};

export type ClassroomAssignment = {
  id: string;
  title: string;
  details: string;
  due_at: string | null;
  submission_count: number;
  my_submission: string | null;
};

export type ClassroomMaterial = {
  id: string;
  title: string;
  details: string;
  created_at: string;
};

export type ClassroomPerson = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  role: string;
};

export type ClassroomDetail = ClassroomClass & {
  announcements: ClassroomAnnouncement[];
  assignments: ClassroomAssignment[];
  materials: ClassroomMaterial[];
  people: ClassroomPerson[];
  schedule: ClassroomSession[];
  marks: ClassroomMarks;
};
