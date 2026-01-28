export type GameState = 'start' | 'playing' | 'result';

export interface Question {
  id: number;
  thai: string;
  pronunciation: string; // approximate korean pronunciation
  options: string[];
  correctIndex: number; // 0-based index
}

export interface ExplanationResponse {
  example: string;
  nuance: string;
}