import { z } from "zod";

export type QuestionType = 
  | 'single-choice' 
  | 'multi-choice' 
  | 'short-text' 
  | 'long-text' 
  | 'numeric' 
  | 'file-upload';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  order: number;
  conditional?: {
    dependsOn: string; // question id
    showWhen: string | string[]; // answer value(s)
  };
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single-choice';
  options: string[];
}

export interface MultiChoiceQuestion extends BaseQuestion {
  type: 'multi-choice';
  options: string[];
  maxSelections?: number;
}

export interface ShortTextQuestion extends BaseQuestion {
  type: 'short-text';
  maxLength?: number;
  placeholder?: string;
}

export interface LongTextQuestion extends BaseQuestion {
  type: 'long-text';
  maxLength?: number;
  placeholder?: string;
  minLength?: number;
}

export interface NumericQuestion extends BaseQuestion {
  type: 'numeric';
  min?: number;
  max?: number;
  step?: number;
}

export interface FileUploadQuestion extends BaseQuestion {
  type: 'file-upload';
  allowedTypes?: string[];
  maxSize?: number; // in MB
}

export type Question = 
  | SingleChoiceQuestion 
  | MultiChoiceQuestion 
  | ShortTextQuestion 
  | LongTextQuestion 
  | NumericQuestion 
  | FileUploadQuestion;

export interface Assessment {
  id: string;
  title: string;
  description?: string;
  jobId?: string;
  jobTitle?: string;
  sections: AssessmentSection[];
  status: 'draft' | 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  settings: {
    timeLimit?: number; // in minutes
    allowRetakes: boolean;
    randomizeOrder: boolean;
    showProgressBar: boolean;
  };
}

export interface AssessmentSection {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  order: number;
}

export interface QuestionResponse {
  questionId: string;
  answer: string | string[] | number | File | null;
  skipped: boolean;
}

export interface AssessmentResponse {
  id: string;
  assessmentId: string;
  candidateId?: string;
  candidateName?: string;
  candidateEmail?: string;
  responses: QuestionResponse[];
  startedAt: string;
  completedAt?: string;
  score?: number;
  status: 'in-progress' | 'completed' | 'abandoned';
}

// Validation schemas
export const questionBaseSchema = z.object({
  id: z.string(),
  type: z.enum(['single-choice', 'multi-choice', 'short-text', 'long-text', 'numeric', 'file-upload']),
  title: z.string().min(1, "Question title is required").max(500, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
  required: z.boolean(),
  order: z.number(),
  conditional: z.object({
    dependsOn: z.string(),
    showWhen: z.union([z.string(), z.array(z.string())])
  }).optional()
});

export const singleChoiceQuestionSchema = questionBaseSchema.extend({
  type: z.literal('single-choice'),
  options: z.array(z.string().min(1)).min(2, "At least 2 options required")
});

export const multiChoiceQuestionSchema = questionBaseSchema.extend({
  type: z.literal('multi-choice'),
  options: z.array(z.string().min(1)).min(2, "At least 2 options required"),
  maxSelections: z.number().positive().optional()
});

export const shortTextQuestionSchema = questionBaseSchema.extend({
  type: z.literal('short-text'),
  maxLength: z.number().positive().max(1000).optional(),
  placeholder: z.string().optional()
});

export const longTextQuestionSchema = questionBaseSchema.extend({
  type: z.literal('long-text'),
  maxLength: z.number().positive().max(10000).optional(),
  minLength: z.number().positive().optional(),
  placeholder: z.string().optional()
});

export const numericQuestionSchema = questionBaseSchema.extend({
  type: z.literal('numeric'),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().positive().optional()
});

export const fileUploadQuestionSchema = questionBaseSchema.extend({
  type: z.literal('file-upload'),
  allowedTypes: z.array(z.string()).optional(),
  maxSize: z.number().positive().max(20).optional()
});

export const questionSchema = z.discriminatedUnion('type', [
  singleChoiceQuestionSchema,
  multiChoiceQuestionSchema,
  shortTextQuestionSchema,
  longTextQuestionSchema,
  numericQuestionSchema,
  fileUploadQuestionSchema
]);

export const assessmentSectionSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Section title is required").max(200, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
  questions: z.array(questionSchema),
  order: z.number()
});

export const assessmentSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Assessment title is required").max(200, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
  jobId: z.string().optional(),
  jobTitle: z.string().optional(),
  sections: z.array(assessmentSectionSchema).min(1, "At least one section required"),
  status: z.enum(['draft', 'active', 'archived']),
  createdAt: z.string(),
  updatedAt: z.string(),
  settings: z.object({
    timeLimit: z.number().positive().optional(),
    allowRetakes: z.boolean(),
    randomizeOrder: z.boolean(),
    showProgressBar: z.boolean()
  })
});