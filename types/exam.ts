/** What an exam asks of the person, as the admin set it. */
export type ExamRules = {
  questionsCount: number;
  timeLimitSeconds: number;
  /** 0 to 100. */
  passPercent: number;
  /** Attempts in one round. */
  maxAttempts: number;
  /**
   * How long someone waits once every attempt of a round is used without
   * passing. When the wait ends the attempts start over: there is no wait
   * between attempts of the same round.
   */
  cooldownSeconds: number;
  /** Not every exam gives one; passing a course exam may give nothing. */
  certificate: boolean;
};

export type ExamAttemptSummary = {
  /** From 1, within the round. */
  number: number;
  /** 0 to 100. */
  percent: number;
  passed: boolean;
};

export type ExamInfo = {
  id: string;
  title: string;
  rules: ExamRules;
  /** The finished attempts of the current round, oldest first. */
  attempts: ExamAttemptSummary[];
  /** Set once the exam is passed; there is nothing left to take. */
  passed: { percent: number; certificateId: string | null } | null;
  /**
   * Seconds until a new round of attempts, only while every attempt of this
   * round is used. Counted by the server, so a wrong clock cannot shorten it.
   */
  retryAfterSeconds: number | null;
};

export type ExamQuestion = {
  id: string;
  text: string;
  /** Several answers are right; otherwise one. */
  multiple: boolean;
  options: { id: string; text: string }[];
};

/** An attempt that has begun. The answers stay on the server. */
export type ExamAttempt = {
  id: string;
  /** From 1, within the round. */
  number: number;
  secondsLeft: number;
  questions: ExamQuestion[];
};

/** Chosen option ids by question id. A question left out is unanswered. */
export type ExamAnswers = Record<string, string[]>;

export type ExamSubmission = { answers: ExamAnswers };

export type ExamResult = {
  attemptNumber: number;
  maxAttempts: number;
  /** 0 to 100. */
  percent: number;
  passPercent: number;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  passed: boolean;
  /** Only when passed, and only for an exam that gives one. */
  certificateId: string | null;
  /** Left in this round. */
  attemptsLeft: number;
  /** Set when this was the last attempt of the round and it did not pass. */
  retryAfterSeconds: number | null;
};

export type ExamErrorCode =
  | "not_found"
  | "not_enrolled"
  /** Every attempt is used and the wait is not over. */
  | "locked"
  /** Already passed. */
  | "passed";

/** What an error response from the exam endpoints carries. */
export type ExamErrorBody = {
  message: ExamErrorCode;
  retryAfterSeconds?: number;
};
