// src/constants/dummyResumeData.ts
// import types/resume.ts
// import this from F:\jobportal\frontend\types\resume.ts

import { ResumeData } from '../../types/resume';

// Lightweight rich demo (kept small for fast preview renders)
export const dummyResumeData: ResumeData = {
  personalInfo: {
    fullName: 'John Doe',
    profession: 'Full Stack Developer',
    email: 'john.doe@example.com',
    phone: '+1 234 567 8901',
    address: 'San Francisco, CA',
    github: 'github.com/johndoe',
    linkedIn: 'linkedin.com/in/johndoe',
    profileImage: ''
  },
  summary:
    'Passionate full stack developer with 5+ years experience building scalable web applications using React, TypeScript, Node.js and cloud services.',
  experience: [
    {
      id: 'exp1',
      role: 'Senior Frontend Developer',
      position: 'Senior Frontend Developer',
      company: 'TechCorp Inc.',
      companyWebsite: '',
      location: 'Remote',
      startDate: '2021-02-01',
      endDate: '',
      current: true,
      description:
        'Led frontend development using React and Tailwind CSS\nCollaborated with designers and backend teams to deliver features\nImproved performance and accessibility across core product'
    }
  ],
  education: [
    {
      id: 'edu1',
      institution: 'ABC University',
      degree: 'B.Tech',
      field: 'Computer Science',
      startDate: '2016-08-01',
      endDate: '2020-05-01',
      gpa: '3.8/4.0'
    }
  ],
  projects: [
    {
      id: 'pr1',
      name: 'Realtime Dashboard',
      technologies: 'React, Node.js, WebSocket',
      description:
        'Built realtime analytics dashboard for streaming metrics\nImplemented data virtualization to handle large datasets',
      link: 'https://example.com'
    }
  ],
  certifications: [
    { id: 'c1', name: 'AWS Certified Developer' }
  ],
  skills: [
    { name: 'React' },
    { name: 'TypeScript' },
    { name: 'Node.js' },
    { name: 'PostgreSQL' },
    { name: 'Docker' }
  ],
  softSkills: ['Leadership', 'Problem Solving', 'Communication'],
  hardSkills: [],
  projectsOrder: [],
  hobbies: '',
  languages: [{ name: 'English' }, { name: 'Spanish' }],
  socialMedia: { linkedin: '', instagram: '' }
};

export default dummyResumeData;
