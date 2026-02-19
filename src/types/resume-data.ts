// Resume data types
export interface ExperienceItem {
  position: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent?: boolean;
  responsibilities: string[];
  achievements?: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location?: string;
  startDate: string;
  endDate?: string;
  gpa?: string;
  honors?: string;
  relevantCourses?: string[];
}

export interface SkillsData {
  technical: string[];
  soft: string[];
  languages?: string[];
  certifications?: string[];
}

export interface ProjectItem {
  name: string;
  description: string;
  technologies: string[];
  link?: string;
  highlights?: string[];
}

export interface CertificationItem {
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

export interface ResumeData {
  fullName: string;
  targetTitle?: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  summary?: string;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillsData;
  projects: ProjectItem[];
  certifications: CertificationItem[];
}

// Job data types
export interface PDFGenerationJobData {
  jobId: string;
  resumeId: string;
  userId: string;
  templateId: string;
  data: ResumeData;
}

// Webhook payload types
export interface PDFWebhookPayload {
  jobId: string;
  resumeId: string;
  userId: string;
  status: 'success' | 'failed' | 'generating';
  pdfUrl?: string;
  pdfKey?: string;
  error?: string;
}
