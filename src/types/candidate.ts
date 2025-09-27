export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  location: string;
  stage: CandidateStage;
  rating: number;
  appliedDate: string;
  experience: string;
  avatar?: string;
  resume?: string;
  portfolio?: string;
  notes: CandidateNote[];
  timeline: TimelineEvent[];
}

export type CandidateStage = 'applied' | 'screen' | 'tech' | 'offer' | 'hired' | 'rejected';

export interface CandidateNote {
  id: string;
  content: string;
  author: string;
  createdAt: string;
  mentions: string[];
}

export interface TimelineEvent {
  id: string;
  type: 'stage_change' | 'note_added' | 'interview_scheduled' | 'email_sent';
  title: string;
  description: string;
  timestamp: string;
  author: string;
  metadata?: {
    fromStage?: CandidateStage;
    toStage?: CandidateStage;
    noteId?: string;
  };
}

export interface KanbanColumn {
  id: CandidateStage;
  title: string;
  candidates: Candidate[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}