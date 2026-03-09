export type Role = 'admin' | 'teacher' | 'student';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  class_id?: number;
  created_at: string;
}

export interface Question {
  id: number;
  topic: string;
  lesson: string;
  difficulty: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
}

export interface Test {
  id: number;
  name: string;
  topic: string;
  number_question: number;
  time_limit: number;
  created_by: number;
}

export interface Result {
  id: number;
  user_id: number;
  test_id: number;
  score: number;
  correct: number;
  wrong: number;
  time_spent: number;
  date: string;
  test_name?: string;
  topic?: string;
}

export interface Class {
  id: number;
  name: string;
  code: string;
  teacher_id: number;
}

export interface LearningLog {
  id: number;
  student_id: number;
  activity: string;
  score: number;
  date: string;
}
