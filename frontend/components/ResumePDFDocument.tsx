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
    { src: 'https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-italic.ttf', fontWeight: 'normal', fontStyle: 'italic' },
    { src: 'https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-600.ttf', fontWeight: 'bold' },
    { src: 'https://cdn.jsdelivr.net/npm/open-sans-all@0.1.3/fonts/open-sans-600italic.ttf', fontWeight: 'bold', fontStyle: 'italic' },
  ],
});

const accent = '#1e40af';
const textPrimary = '#111827';
const textSecondary = '#374151';
const textMuted = '#6b7280';
const dividerColor = '#d1d5db';
const accentLight = '#dbeafe';

const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 50,
    paddingLeft: 47,
    paddingRight: 47,
    fontFamily: 'Open Sans',
    fontSize: 10,
    lineHeight: 1.5,
    color: textPrimary,
    backgroundColor: '#ffffff',
  },
  // --- Header ---
  header: {
    textAlign: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: accent,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: textPrimary,
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  profession: {
    fontSize: 9,
    fontWeight: 'bold',
    color: accent,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 4,
    marginBottom: 6,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  contactItem: {
    fontSize: 8.5,
    color: textSecondary,
  },
  contactSep: {
    fontSize: 7,
    color: dividerColor,
    marginHorizontal: 5,
  },
  contactLink: {
    fontSize: 8.5,
    color: accent,
    textDecoration: 'none',
  },
  // --- Sections ---
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: accent,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    paddingBottom: 3,
    marginBottom: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: dividerColor,
  },
  summaryText: {
    fontSize: 9.5,
    color: textSecondary,
    lineHeight: 1.55,
  },
  // --- Experience ---
  experienceItem: {
    marginBottom: 10,
  },
  experienceItemBorder: {
    marginBottom: 10,
    borderTopWidth: 0.5,
    borderTopColor: dividerColor,
    paddingTop: 8,
  },
  experienceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 1,
  },
  jobTitle: {
    fontSize: 10.5,
    fontWeight: 'bold',
    color: textPrimary,
  },
  dateRange: {
    fontSize: 8.5,
    color: textMuted,
    fontStyle: 'italic',
  },
  company: {
    fontSize: 9.5,
    color: textSecondary,
    fontStyle: 'italic',
    marginBottom: 3,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 1.5,
    paddingLeft: 2,
  },
  bullet: {
    width: 8,
    fontSize: 8.5,
    color: textMuted,
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    color: textSecondary,
    lineHeight: 1.5,
  },
  // --- Education ---
  educationItem: {
    marginBottom: 8,
  },
  degree: {
    fontSize: 10,
    fontWeight: 'bold',
    color: textPrimary,
  },
  degreeField: {
    fontSize: 10,
    fontWeight: 'normal',
    fontStyle: 'italic',
    color: textPrimary,
  },
  institution: {
    fontSize: 9.5,
    color: textSecondary,
    fontStyle: 'italic',
  },
  gpaText: {
    fontSize: 8.5,
    color: textMuted,
    marginTop: 1,
  },
  // --- Skills ---
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 2,
  },
  skillChip: {
    backgroundColor: accentLight,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 3,
    borderWidth: 0.3,
    borderColor: '#93c5fd',
    marginRight: 4,
    marginBottom: 4,
  },
  skillText: {
    fontSize: 8.5,
    color: accent,
    fontWeight: 'bold',
  },
  // --- Projects ---
  projectItem: {
    marginBottom: 8,
  },
  projectItemBorder: {
    marginBottom: 8,
    borderTopWidth: 0.5,
    borderTopColor: dividerColor,
    paddingTop: 6,
  },
  projectName: {
    fontSize: 10,
    fontWeight: 'bold',
    color: textPrimary,
  },
  projectTech: {
    fontSize: 8.5,
    color: textMuted,
    marginTop: 1,
  },
  projectTechLabel: {
    fontWeight: 'bold',
    color: textSecondary,
  },
  projectLink: {
    fontSize: 8.5,
    color: accent,
    textDecoration: 'none',
  },
  projectDesc: {
    fontSize: 9,
    color: textSecondary,
    lineHeight: 1.5,
    marginTop: 2,
  },
  // --- Certifications ---
  certItem: {
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  certBullet: {
    width: 8,
    fontSize: 8.5,
    color: textMuted,
  },
  certContent: {
    flex: 1,
  },
  certName: {
    fontSize: 9.5,
    fontWeight: 'bold',
    color: textPrimary,
  },
  certDetails: {
    fontSize: 8.5,
    color: textMuted,
  },
  // --- Languages ---
  langContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 2,
  },
  langChip: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 3,
    borderWidth: 0.5,
    borderColor: dividerColor,
    marginRight: 5,
    marginBottom: 4,
  },
  langName: {
    fontSize: 8.5,
    fontWeight: 'bold',
    color: textSecondary,
  },
  langLevel: {
    fontSize: 8,
    color: textMuted,
    fontWeight: 'normal',
  },
});

interface ResumePDFDocumentProps {
  resumeData: ResumeData;
}

const ResumePDFDocument: React.FC<ResumePDFDocumentProps> = ({ resumeData }) => {
  const { personalInfo, summary, experience, education, skills, softSkills, projects, certifications, languages } = resumeData;

  const parseDescription = (description: string): string[] => {
    if (!description) return [];
    return description
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => line.replace(/^[-•*]\s*/, ''));
  };

  // Build contact items
  const contactItems: string[] = [personalInfo.email, personalInfo.phone, personalInfo.address].filter(Boolean) as string[];

  // Build profile links
  const profileLinks: { label: string; url: string }[] = [];
  if (personalInfo.linkedIn) {
    const url = personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://linkedin.com/in/${personalInfo.linkedIn}`;
    profileLinks.push({ label: 'LinkedIn', url });
  }
  if (personalInfo.github) {
    const url = personalInfo.github.startsWith('http') ? personalInfo.github : `https://github.com/${personalInfo.github}`;
    profileLinks.push({ label: 'GitHub', url });
  }

  // Merge all skills for display
  const allSkills = [
    ...(skills || []).map(s => typeof s === 'string' ? s : s?.name || ''),
    ...(softSkills || []),
  ].map(s => s.trim()).filter(Boolean);

  return (
    <Document>
      <Page size="LETTER" style={styles.page} wrap>
        {/* Header */}
        <View style={styles.header} wrap={false}>
          <Text style={styles.name}>{personalInfo.fullName || 'Your Name'}</Text>
          {personalInfo.profession && (
            <Text style={styles.profession}>{personalInfo.profession}</Text>
          )}

          {/* Contact row: email • phone • address */}
          {contactItems.length > 0 && (
            <View style={styles.contactRow}>
              {contactItems.map((item, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Text style={styles.contactSep}>•</Text>}
                  {item === personalInfo.email ? (
                    <Link src={`mailto:${item}`} style={styles.contactLink}>{item}</Link>
                  ) : (
                    <Text style={styles.contactItem}>{item}</Text>
                  )}
                </React.Fragment>
              ))}
            </View>
          )}

          {/* Profile links row: LinkedIn • GitHub */}
          {profileLinks.length > 0 && (
            <View style={styles.contactRow}>
              {profileLinks.map((link, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Text style={styles.contactSep}>•</Text>}
                  <Link src={link.url} style={styles.contactLink}>{link.label}</Link>
                </React.Fragment>
              ))}
            </View>
          )}
        </View>

        {/* Summary */}
        {summary && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{summary}</Text>
          </View>
        )}

        {/* Core Competencies / Skills */}
        {allSkills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Core Competencies</Text>
            <View style={styles.skillsContainer}>
              {allSkills.map((skill, index) => (
                <View key={index} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Experience */}
        {experience && experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            {experience.map((exp, index) => (
              <View key={exp.id || index} style={index > 0 ? styles.experienceItemBorder : styles.experienceItem} wrap={false}>
                <View style={styles.experienceHeader}>
                  <Text style={styles.jobTitle}>{exp.position}</Text>
                  <Text style={styles.dateRange}>
                    {exp.startDate}{(exp.startDate || exp.endDate) ? ' – ' : ''}{exp.current ? 'Present' : exp.endDate}
                  </Text>
                </View>
                <Text style={styles.company}>
                  {exp.company}{exp.location ? ` · ${exp.location}` : ''}
                </Text>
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

        {/* Education */}
        {education && education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {education.map((edu, index) => (
              <View key={edu.id || index} style={styles.educationItem} wrap={false}>
                <View style={styles.experienceHeader}>
                  <Text>
                    <Text style={styles.degree}>{edu.degree}</Text>
                    {edu.field ? <Text style={styles.degreeField}> in {edu.field}</Text> : null}
                  </Text>
                  <Text style={styles.dateRange}>
                    {edu.startDate}{(edu.startDate || edu.endDate) ? ' – ' : ''}{edu.endDate}
                  </Text>
                </View>
                <Text style={styles.institution}>{edu.institution}</Text>
                {edu.gpa && <Text style={styles.gpaText}>GPA: {edu.gpa}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Projects */}
        {projects && projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((project, index) => (
              <View key={project.id || index} style={index > 0 ? styles.projectItemBorder : styles.projectItem} wrap={false}>
                <View style={styles.experienceHeader}>
                  <Text style={styles.projectName}>{project.name}</Text>
                  {project.link && (
                    <Link src={project.link.startsWith('http') ? project.link : `https://${project.link}`} style={styles.projectLink}>
                      View Project
                    </Link>
                  )}
                </View>
                {project.technologies && (
                  <Text style={styles.projectTech}>
                    <Text style={styles.projectTechLabel}>Tech: </Text>
                    {project.technologies}
                  </Text>
                )}
                {project.description && (
                  <Text style={styles.projectDesc}>{project.description}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Certifications */}
        {certifications && certifications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certifications</Text>
            {certifications.map((cert, index) => (
              <View key={cert.id || index} style={styles.certItem} wrap={false}>
                <Text style={styles.certBullet}>•</Text>
                <View style={styles.certContent}>
                  <Text>
                    <Text style={styles.certName}>{cert.name}</Text>
                    {cert.organization && <Text style={styles.certDetails}> – {cert.organization}</Text>}
                    {cert.year && <Text style={styles.certDetails}> ({cert.year})</Text>}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Languages */}
        {languages && languages.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Languages</Text>
            <View style={styles.langContainer}>
              {languages.map((lang, index) => (
                <View key={index} style={styles.langChip}>
                  <Text>
                    <Text style={styles.langName}>{lang.name}</Text>
                    {lang.proficiency && <Text style={styles.langLevel}> · {lang.proficiency}</Text>}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </Page>
    </Document>
  );
};

export default ResumePDFDocument;
