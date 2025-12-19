// Shared ResumeData type for resume builder and templates
export interface ResumeData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    linkedIn: string;
    github: string;
    profession?: string;
    profileImage?: string;
  };
  summary: string;
  experience: Array<{
    id: string;
    company: string;
    position: string;
    role?: string; // alias for position
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
    location?: string;
    companyWebsite?: string;
  }>;
  education: Array<{
    id: string;
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
    gpa?: string;
  }>;
  skills: Array<{
    name: string;
    //proficiency: string;
  }>;
  projects: Array<{
    id: string;
    name: string;
    description: string;
    technologies: string;
    link?: string;
  }>;
  certifications: Array<{
    id?: string;
    name: string;
    year?: string;
    organization?: string;
  }>;
  softSkills: string[];
  hardSkills: string[];
  hobbies: string;
  socialMedia: {
    linkedin: string;
    instagram: string;
  };
  languages: Array<{
    name: string;
    proficiency?: string;
  }>;
  projectsOrder?: string[];
}

