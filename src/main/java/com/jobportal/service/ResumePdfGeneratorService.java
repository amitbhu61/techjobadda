// filepath: f:\jobportal\src\main\java\com\jobportal\service\ResumePdfGeneratorService.java
package com.jobportal.service;

import com.jobportal.model.User;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
import java.io.PrintWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

import com.itextpdf.html2pdf.HtmlConverter;

// === SERVICES ==
@Service
public class ResumePdfGeneratorService {

    @Autowired
    private UserRepository userRepository;

    public byte[] generateResumePdfFromData(Map<String, Object> resumeData, String username) {
        try {
            // 1. Use provided HTML if present
            String htmlContent = null;
            if (resumeData.containsKey("html") && resumeData.get("html") != null) {
                htmlContent = resumeData.get("html").toString();
            } else {
                // 2. Fallback to internal builder
                User user = null;
                if (username != null && !username.equals("guest")) {
                    user = userRepository.findByUsername(username).orElse(null);
                }
                htmlContent = generateHtmlContentFromData(resumeData, user);
            }

            // Save HTML content to a file for debugging
            saveHtmlToFile(htmlContent, "debug_resume.html");

            // Convert HTML to PDF using iText7's HtmlConverter
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            HtmlConverter.convertToPdf(htmlContent, outputStream);

            return outputStream.toByteArray();
        } catch (Exception e) {
            System.err.println("Error generating PDF: " + e.getMessage());
            e.printStackTrace();
            return createFallbackPdf(resumeData, e.getMessage());
        }
    }

    private void saveHtmlToFile(String htmlContent, String fileName) {
        try {
            Path debugFilePath = Paths.get(System.getProperty("java.io.tmpdir"), fileName);
            Files.write(debugFilePath, htmlContent.getBytes());
            System.out.println("Debug HTML saved to: " + debugFilePath.toAbsolutePath());
        } catch (Exception e) {
            System.err.println("Error saving debug HTML: " + e.getMessage());
        }
    }

    private byte[] createFallbackPdf(Map<String, Object> resumeData, String errorMessage) {
        try {
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

            // Create PDF using iText7 core
            com.itextpdf.kernel.pdf.PdfWriter writer = new com.itextpdf.kernel.pdf.PdfWriter(outputStream);
            com.itextpdf.kernel.pdf.PdfDocument pdfDoc = new com.itextpdf.kernel.pdf.PdfDocument(writer);
            com.itextpdf.layout.Document document = new com.itextpdf.layout.Document(pdfDoc);

            // Add title
            document.add(new com.itextpdf.layout.element.Paragraph("Resume")
                .setFontSize(20)
                .setBold()
                .setTextAlignment(com.itextpdf.layout.properties.TextAlignment.CENTER)
                .setMarginBottom(20));

            // Add error message if any
            if (errorMessage != null && !errorMessage.isEmpty()) {
                document.add(new com.itextpdf.layout.element.Paragraph("Error: " + errorMessage)
                    .setFontSize(10)
                    .setFontColor(com.itextpdf.kernel.colors.ColorConstants.RED));
            }

            document.close();
            return outputStream.toByteArray();
        } catch (Exception e) {
            System.err.println("Fallback PDF generation failed: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to generate PDF", e);
        }
    }

    private String generateHtmlContentFromData(Map<String, Object> resumeData, User user) {
        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html><html><head>");
        html.append("<meta charset='UTF-8'>");
        html.append("<title>Resume</title>");
        html.append("<style>");
        
        // Add comprehensive CSS styling to match the preview
        html.append("body { font-family: Arial, sans-serif; margin: 0; padding: 0; line-height: 1.6; }");
        html.append(".container { max-width: 210mm; margin: 0 auto; background: white; box-shadow: 0 0 10px rgba(0,0,0,0.1); }");
        html.append(".blue-bar { height: 8px; background: linear-gradient(90deg, #22d3ee, #3b82f6); }");
        html.append(".content { display: flex; min-height: 297mm; }");
        html.append(".left-panel { width: 30%; background: #f3f4f6; padding: 30px 20px; }");
        html.append(".right-panel { width: 70%; padding: 30px; }");
        html.append(".profile-circle { width: 120px; height: 120px; border-radius: 50%; background: linear-gradient(135deg, #22d3ee, #3b82f6); margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; color: white; font-size: 48px; font-weight: bold; }");
        html.append(".contact-item { display: flex; align-items: center; margin-bottom: 15px; }");
        html.append(".contact-icon { width: 30px; height: 30px; background: #22d3ee; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px; color: white; font-size: 12px; }");
        html.append(".section-title { font-size: 14px; font-weight: bold; color: #1f2937; text-transform: uppercase; letter-spacing: 1px; margin: 25px 0 15px 0; border-bottom: 2px solid #22d3ee; padding-bottom: 8px; }");
        html.append(".skill-item { display: flex; align-items: center; margin-bottom: 8px; }");
        html.append(".skill-dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; margin-right: 12px; }");
        html.append(".main-name { font-size: 32px; font-weight: bold; color: #1f2937; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px; }");
        html.append(".main-title { font-size: 18px; color: #6b7280; font-weight: 500; margin-bottom: 30px; }");
        html.append(".main-section { margin-bottom: 30px; }");
        html.append(".main-section h2 { font-size: 20px; font-weight: bold; color: #1f2937; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px; border-bottom: 2px solid #22d3ee; padding-bottom: 8px; }");
        html.append(".job-title { font-size: 16px; font-weight: bold; color: #1f2937; margin-bottom: 5px; }");
        html.append(".job-company { font-size: 14px; color: #6b7280; font-weight: 500; }");
        html.append(".job-date { font-size: 14px; color: #6b7280; font-weight: 500; float: right; }");
        html.append(".job-description { font-size: 14px; color: #374151; margin-top: 10px; }");
        html.append(".job-description ul { margin: 10px 0; padding-left: 20px; }");
        html.append(".job-description li { margin-bottom: 5px; }");
        html.append(".education-item { margin-bottom: 15px; }");
        html.append(".education-degree { font-weight: bold; color: #1f2937; font-size: 14px; }");
        html.append(".education-school { color: #6b7280; font-size: 13px; }");
        html.append(".education-date { color: #6b7280; font-size: 12px; }");
        html.append(".project-item { margin-bottom: 20px; }");
        html.append(".project-title { font-size: 16px; font-weight: bold; color: #1f2937; margin-bottom: 5px; }");
        html.append(".project-tech { font-size: 14px; color: #6b7280; font-weight: 500; margin-bottom: 8px; }");
        html.append(".project-description { font-size: 14px; color: #374151; }");
        html.append(".cert-item { margin-bottom: 12px; }");
        html.append(".cert-name { font-size: 12px; color: #6b7280; }");
        html.append(".cert-org { font-size: 11px; color: #9ca3af; }");
        html.append(".social-item { display: flex; align-items: center; margin-bottom: 10px; }");
        html.append(".social-icon { width: 24px; height: 24px; border-radius: 4px; display: flex; align-items: center; justify-content: center; margin-right: 12px; color: white; font-size: 10px; font-weight: bold; }");
        html.append(".linkedin-icon { background: #0077b5; }");
        html.append(".github-icon { background: #333; }");
        html.append(".hobby-text { font-size: 12px; color: #374151; line-height: 1.5; }");
        html.append("</style></head><body>");

        html.append("<div class='container'>");
        html.append("<div class='blue-bar'></div>");
        html.append("<div class='content'>");
        
        // Left Panel
        html.append("<div class='left-panel'>");
        
        // Profile Picture
        Map<String, Object> personalInfo = (Map<String, Object>) resumeData.get("personalInfo");
        if (personalInfo != null) {
            String fullName = (String) personalInfo.get("fullName");
            String firstLetter = fullName != null && !fullName.isEmpty() ? 
                fullName.substring(0, 1).toUpperCase() : "U";
            html.append("<div class='profile-circle'>").append(firstLetter).append("</div>");
        }
        
        // Contact Information
        if (personalInfo != null) {
            html.append("<div class='contact-item'>");
            html.append("<div class='contact-icon'>@</div>");
            html.append("<div>");
            html.append("<div style='font-size: 10px; color: #6b7280; text-transform: uppercase;'>Email</div>");
            html.append("<div style='font-size: 12px; font-weight: 500; color: #1f2937;'>").append(personalInfo.get("email")).append("</div>");
            html.append("</div></div>");
            
            html.append("<div class='contact-item'>");
            html.append("<div class='contact-icon'>📞</div>");
            html.append("<div>");
            html.append("<div style='font-size: 10px; color: #6b7280; text-transform: uppercase;'>Phone</div>");
            html.append("<div style='font-size: 12px; font-weight: 500; color: #1f2937;'>").append(personalInfo.get("phone")).append("</div>");
            html.append("</div></div>");
            
            if (personalInfo.get("address") != null) {
                html.append("<div class='contact-item'>");
                html.append("<div class='contact-icon'>📍</div>");
                html.append("<div>");
                html.append("<div style='font-size: 10px; color: #6b7280; text-transform: uppercase;'>Address</div>");
                html.append("<div style='font-size: 12px; font-weight: 500; color: #1f2937; line-height: 1.3;'>").append(personalInfo.get("address")).append("</div>");
                html.append("</div></div>");
            }
        }
        
        // Social Media
        if (personalInfo != null && (personalInfo.get("linkedIn") != null || personalInfo.get("github") != null)) {
            html.append("<div class='section-title'>Social Media</div>");

            if (personalInfo.get("linkedIn") != null && !personalInfo.get("linkedIn").toString().trim().isEmpty()) {
                html.append("<div class='social-item'>");
                html.append("<div class='social-icon linkedin-icon'>LinkedIn</div>");
                html.append("<a href='").append(personalInfo.get("linkedIn")).append("' style='font-size: 12px; color: #0077b5; text-decoration: underline;'>View LinkedIn</a>");
               // html.append("View LinkedIn</a>");
                html.append("</div>");
            }

            if (personalInfo.get("github") != null && !personalInfo.get("github").toString().trim().isEmpty()) {
                html.append("<div class='social-item'>");
                html.append("<div class='social-icon github-icon'>Git</div>");
                html.append("<a href='").append(personalInfo.get("github")).append("' target='_blank' style='font-size: 12px; color: #333; text-decoration: underline;'>");
                html.append("View GitHub</a>");
                html.append("</div>");
    }
}

        
        // Education
        Object education = resumeData.get("education");
        if (education instanceof List) {
            List<Map<String, Object>> educationList = (List<Map<String, Object>>) education;
            if (!educationList.isEmpty()) {
                html.append("<div class='section-title'>Education</div>");
                for (Map<String, Object> edu : educationList) {
                    html.append("<div class='education-item'>");
                    html.append("<div class='education-date'>").append(edu.get("startDate")).append(" - ").append(edu.get("endDate")).append("</div>");
                    html.append("<div class='education-degree'>").append(edu.get("institution")).append("</div>");
                    html.append("<div class='education-school'>").append(edu.get("degree")).append(" in ").append(edu.get("field")).append("</div>");
                    if (edu.get("gpa") != null) {
                        html.append("<div class='education-school'>GPA: ").append(edu.get("gpa")).append("</div>");
                    }
                    html.append("</div>");
                }
            }
        }
        
        // Soft Skills
        Object softSkills = resumeData.get("softSkills");
        if (softSkills instanceof List) {
            List<String> softSkillsList = (List<String>) softSkills;
            if (!softSkillsList.isEmpty()) {
                html.append("<div class='section-title'>Soft Skills</div>");
                for (String skill : softSkillsList) {
                    html.append("<div class='skill-item'>");
                    html.append("<div class='skill-dot'></div>");
                    html.append("<span style='font-size: 12px; color: #374151;'>").append(skill).append("</span>");
                    html.append("</div>");
                }
            }
        }
        
        // Certifications
        Object certifications = resumeData.get("certifications");
        if (certifications instanceof List) {
            List<Map<String, Object>> certificationList = (List<Map<String, Object>>) certifications;
            if (!certificationList.isEmpty()) {
                html.append("<div class='section-title'>Certifications</div>");
                for (Map<String, Object> cert : certificationList) {
                    html.append("<div class='cert-item'>");
                    html.append("<div class='cert-name'>").append(cert.get("year")).append(" - ").append(cert.get("name")).append("</div>");
                    html.append("<div class='cert-org'>").append(cert.get("organization")).append("</div>");
                    html.append("</div>");
                }
            }
        }
        
        // Technical Skills
        Object skills = resumeData.get("skills");
        if (skills instanceof List) {
            List<String> skillsList = (List<String>) skills;
            if (!skillsList.isEmpty()) {
                html.append("<div class='section-title'>Technical Skills</div>");
                for (String skill : skillsList) {
                    html.append("<div class='skill-item'>");
                    html.append("<div class='skill-dot'></div>");
                    html.append("<span style='font-size: 12px; color: #374151;'>").append(skill).append("</span>");
                    html.append("</div>");
                }
            }
        }
        
        // Hobbies
        Object hobbies = resumeData.get("hobbies");
        if (hobbies != null && !hobbies.toString().trim().isEmpty()) {
            html.append("<div class='section-title'>Hobby</div>");
            html.append("<div class='hobby-text'>").append(hobbies.toString()).append("</div>");
        }
        
        html.append("</div>"); // End left panel
        
        // Right Panel
        html.append("<div class='right-panel'>");
        
        // Name and Title
        if (personalInfo != null) {
            html.append("<div class='main-name'>").append(personalInfo.get("fullName")).append("</div>");
            html.append("<div class='main-title'>").append(personalInfo.get("profession") != null ? personalInfo.get("profession") : "Professional").append("</div>");
        }
        
        // Professional Summary
        Object summary = resumeData.get("summary");
        if (summary != null && !summary.toString().trim().isEmpty()) {
            html.append("<div style='font-size: 14px; color: #374151; line-height: 1.6; margin-bottom: 30px;'>").append(summary.toString()).append("</div>");
        }
        
        // Work Experience
        Object experience = resumeData.get("experience");
        if (experience instanceof List) {
            List<Map<String, Object>> experienceList = (List<Map<String, Object>>) experience;
            if (!experienceList.isEmpty()) {
                html.append("<div class='main-section'>");
                html.append("<h2>Experience</h2>");
                for (Map<String, Object> exp : experienceList) {
                    html.append("<div style='margin-bottom: 20px;'>");
                    html.append("<div style='display: flex; justify-content: space-between; margin-bottom: 8px;'>");
                    html.append("<div>");
                    html.append("<div class='job-title'>").append(exp.get("position")).append("</div>");
                    html.append("<div class='job-company'>").append(exp.get("company")).append("</div>");
                    html.append("</div>");
                    html.append("<div class='job-date'>").append(exp.get("startDate")).append(" - ").append(exp.get("endDate")).append("</div>");
                    html.append("</div>");
                    html.append("<div class='job-description'>");
                    String description = exp.get("description").toString();
                    String[] lines = description.split("\n");
                    html.append("<ul>");
                    for (String line : lines) {
                        if (line.trim().length() > 0) {
                            html.append("<li>").append(line.trim()).append("</li>");
                        }
                    }
                    html.append("</ul>");
                    html.append("</div>");
                    html.append("</div>");
                }
                html.append("</div>");
            }
        }
        
        // Projects
        Object projects = resumeData.get("projects");
        if (projects instanceof List) {
            List<Map<String, Object>> projectList = (List<Map<String, Object>>) projects;
            if (!projectList.isEmpty()) {
                html.append("<div class='main-section'>");
                html.append("<h2>Projects</h2>");
                for (Map<String, Object> project : projectList) {
                    html.append("<div class='project-item'>");
                    html.append("<div style='display: flex; justify-content: space-between; margin-bottom: 8px;'>");
                    html.append("<div>");
                    html.append("<div class='project-title'>").append(project.get("name")).append("</div>");
                    if (project.get("technologies") != null) {
                        html.append("<div class='project-tech'>Technologies: ").append(project.get("technologies")).append("</div>");
                    }
                    html.append("</div>");
                    if (project.get("link") != null) {
                        html.append("<div style='font-size: 14px; color: #0077b5; font-weight: 500;'>");
                        html.append("<a href='").append(project.get("link")).append("' style='color: #0077b5; text-decoration: underline;'>View Project</a>");
                        html.append("</div>");
                    }
                    html.append("</div>");
                    html.append("<div class='project-description'>");
                    String description = project.get("description").toString();
                    String[] lines = description.split("\n");
                    html.append("<ul>");
                    for (String line : lines) {
                        if (line.trim().length() > 0) {
                            html.append("<li>").append(line.trim()).append("</li>");
                        }
                    }
                    html.append("</ul>");
                    html.append("</div>");
                    html.append("</div>");
                }
                html.append("</div>");
            }
        }
        
        html.append("</div>"); // End right panel
        html.append("</div>"); // End content
        html.append("<div style='height: 24px; background: linear-gradient(90deg, #22d3ee, #3b82f6);'></div>");
        html.append("</div>"); // End container
        html.append("</body></html>");
        
        return html.toString();
    }
}