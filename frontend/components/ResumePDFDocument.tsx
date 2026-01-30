import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Link,
} from '@react-pdf/renderer';
import type { ResumeData } from '../types/resume';

// Register fonts for better typography
Font.register({
  family: 'Open Sans',
  fonts: [
    { src: 'https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-regular.ttf', fontWeight: 'normal' },
    { src: 'https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-600.ttf', fontWeight: 'bold' },
  ],
});

// PDF Styles - Brighter and lighter colors
const styles = StyleSheet.create({
  page: {
    padding: 40,
    paddingBottom: 60,
    fontFamily: 'Open Sans',
    fontSize: 10,
    lineHeight: 1.4,
    color: '#3d4852',
    backgroundColor: '#fefefe',
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#4a90d9',
    paddingBottom: 15,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c5282',
    marginBottom: 8,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  contactItem: {
    fontSize: 9,
    color: '#718096',
  },
  contactLink: {
    fontSize: 9,
    color: '#4a90d9',
    textDecoration: 'none',
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2c5282',
    borderBottomWidth: 1,
    borderBottomColor: '#e8edf4',
    paddingBottom: 4,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summaryText: {
    fontSize: 10,
    color: '#4a5568',
    lineHeight: 1.5,
  },
  experienceItem: {
    marginBottom: 12,
  },
  experienceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  jobTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  dateRange: {
    fontSize: 9,
    color: '#718096',
  },
  company: {
    fontSize: 10,
    color: '#4a5568',
    marginBottom: 4,
  },
  description: {
    fontSize: 9,
    color: '#4a5568',
    lineHeight: 1.5,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  bullet: {
    width: 10,
    fontSize: 9,
    color: '#718096',
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    color: '#4a5568',
  },
  educationItem: {
    marginBottom: 10,
  },
  degree: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  institution: {
    fontSize: 10,
    color: '#4a5568',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillChip: {
    backgroundColor: '#e6f2ff',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  skillText: {
    fontSize: 9,
    color: '#2563eb',
  },
  projectItem: {
    marginBottom: 10,
  },
  projectName: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  projectLink: {
    fontSize: 9,
    color: '#2563eb',
    textDecoration: 'none',
  },
  certItem: {
    marginBottom: 6,
  },
  certName: {
    fontSize: 10,
    color: '#1f2937',
  },
  certDetails: {
    fontSize: 9,
    color: '#6b7280',
  },
  twoColumn: {
    flexDirection: 'row',
    gap: 20,
  },
  column: {
    flex: 1,
  },
});

interface ResumePDFDocumentProps {
  resumeData: ResumeData;
}

const ResumePDFDocument: React.FC<ResumePDFDocumentProps> = ({ resumeData }) => {
  const { personalInfo, summary, experience, education, skills, projects, certifications } = resumeData;

  // Parse description into bullet points
  const parseDescription = (description: string): string[] => {
    if (!description) return [];
    return description
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => line.replace(/^[-•*]\s*/, ''));
  };

  return (
    <Document>
      <Page size="LETTER" style={styles.page} wrap>
        {/* Header / Personal Info - wrap={false} keeps it together */}
        <View style={styles.header} wrap={false}>
          <Text style={styles.name}>{personalInfo.fullName || 'Your Name'}</Text>
          
          <View style={styles.contactRow}>
            {personalInfo.email && (
              <Link src={`mailto:${personalInfo.email}`} style={styles.contactLink}>
                {personalInfo.email}
              </Link>
            )}
            {personalInfo.phone && (
              <Text style={styles.contactItem}>| {personalInfo.phone}</Text>
            )}
            {personalInfo.address && (
              <Text style={styles.contactItem}>| {personalInfo.address}</Text>
            )}
          </View>
          
          <View style={styles.contactRow}>
            {personalInfo.linkedIn && (
              <Link src={personalInfo.linkedIn} style={styles.contactLink}>
                LinkedIn
              </Link>
            )}
            {personalInfo.github && (
              <Link src={personalInfo.github} style={styles.contactLink}>
                | GitHub
              </Link>
            )}
          </View>
        </View>

        {/* Summary - wrap={false} keeps it together */}
        {summary && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{summary}</Text>
          </View>
        )}

        {/* Experience - each item stays together */}
        {experience && experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience</Text>
            {experience.map((exp, index) => (
              <View key={exp.id || index} style={styles.experienceItem} wrap={false}>
                <View style={styles.experienceHeader}>
                  <Text style={styles.jobTitle}>{exp.position}</Text>
                  <Text style={styles.dateRange}>
                    {exp.startDate} - {exp.endDate || 'Present'}
                  </Text>
                </View>
                <Text style={styles.company}>{exp.company}</Text>
                {exp.description && parseDescription(exp.description).map((bullet, i) => (
                  <View key={i} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Education - each item stays together */}
        {education && education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {education.map((edu, index) => (
              <View key={edu.id || index} style={styles.educationItem} wrap={false}>
                <View style={styles.experienceHeader}>
                  <Text style={styles.degree}>
                    {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                  </Text>
                  <Text style={styles.dateRange}>
                    {edu.startDate} - {edu.endDate || 'Present'}
                  </Text>
                </View>
                <Text style={styles.institution}>{edu.institution}</Text>
                {edu.gpa && <Text style={styles.certDetails}>GPA: {edu.gpa}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Skills - wrap={false} keeps skills section together */}
        {skills && skills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsContainer}>
              {skills.map((skill, index) => (
                <View key={index} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill.name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Projects - each item stays together */}
        {projects && projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((project, index) => (
              <View key={project.id || index} style={styles.projectItem} wrap={false}>
                <View style={styles.experienceHeader}>
                  <Text style={styles.projectName}>{project.name}</Text>
                  {project.link && (
                    <Link src={project.link} style={styles.projectLink}>
                      View Project
                    </Link>
                  )}
                </View>
                {project.technologies && (
                  <Text style={styles.certDetails}>Tech: {project.technologies}</Text>
                )}
                {project.description && (
                  <Text style={styles.description}>{project.description}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Certifications - each item stays together */}
        {certifications && certifications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certifications</Text>
            {certifications.map((cert, index) => (
              <View key={cert.id || index} style={styles.certItem} wrap={false}>
                <Text style={styles.certName}>{cert.name}</Text>
                <Text style={styles.certDetails}>
                  {cert.organization}{cert.year ? ` • ${cert.year}` : ''}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};

export default ResumePDFDocument;
