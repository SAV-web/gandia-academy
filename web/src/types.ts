export type WorldId = 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4' | 'mundo5' | 'libreta' | 'coleccion';

export interface TestCaseResult {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export interface GradeResponse {
  passed: boolean;
  cases: TestCaseResult[];
  stdout: string;
  stderr?: string;
  elapsedMs: number;
}

export interface RunResponse {
  ok: boolean;
  stdout: string;
  stderr: string;
  elapsedMs: number;
}

export interface CodeExercise {
  id: string;
  world: 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4' | 'mundo5';
  title: string;
  sourceRef: string;
  epsSignature: string;
  description: string;
  starterCode: string;
  solutionCode: string;
  hints: string[];
  xp: number;
  examRuleBadge?: string;
}

export interface NotebookCard {
  id: string;
  world: 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4';
  title: string;
  summary: string;
  codeOrFormula: string;
  examWarning: string;
}

export interface QuizQuestion {
  id: string;
  block: 'T1' | 'T2' | 'T3' | 'T4';
  category: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xp: number;
}

export interface WorldProgressSummary {
  completedCount: number;
  totalCount: number;
  percent: number;
  isComplete: boolean;
}
