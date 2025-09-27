export interface Job {
  id: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  salary: string;
  applicants: number;
  status: 'active' | 'draft' | 'archived';
  postedDate: string;
  tags: string[];
  description?: string;
  requirements?: string[];
  order: number;
}

export interface JobFormData {
  title: string;
  slug: string;
  department: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  salary: string;
  tags: string[];
  description?: string;
  requirements?: string[];
}

export interface JobFilters {
  search: string;
  status: string;
  tags: string[];
  department: string;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}