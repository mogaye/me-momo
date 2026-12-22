import type {
  AcademyModuleMeta,
  AcademyTrackLevel,
  LessonContent,
  LessonIllustration,
} from '@meridian/shared';

export interface SeedQuestion {
  prompt: string;
  explanation: string;
  answers: Array<{ label: string; isCorrect: boolean }>;
}

export interface SeedLesson {
  lessonNumber: number;
  chapterNumber?: number;
  chapterTitle?: string;
  difficultyLevel?: AcademyTrackLevel;
  slug: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  simulatorExerciseId?: string;
  illustration: LessonIllustration;
  content: LessonContent;
}

export interface SeedModule {
  moduleNumber: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  level: 'debutant' | 'intermediaire' | 'avance';
  estimatedMinutes: number;
  meta?: AcademyModuleMeta;
  lessons: SeedLesson[];
  examTitle: string;
  examPassScore: number;
  examQuestions: SeedQuestion[];
}
