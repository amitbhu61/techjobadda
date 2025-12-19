package com.jobportal.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ResumeParserService {

    // Common section headers to identify resume sections
    private static final List<String> EXPERIENCE_HEADERS = Arrays.asList(
        "experience", "work experience", "employment history", "professional experience",
        "work history", "career history", "employment"
    );
    
    private static final List<String> EDUCATION_HEADERS = Arrays.asList(
        "education", "academic background", "academic qualifications", "qualifications",
        "educational background", "academic history"
    );
    
    private static final List<String> SKILLS_HEADERS = Arrays.asList(
        "skills", "technical skills", "core competencies", "competencies",
        "key skills", "professional skills", "expertise", "technologies"
    );
    
    private static final List<String> PROJECT_HEADERS = Arrays.asList(
        "projects", "personal projects", "key projects", "project experience"
    );
    
    private static final List<String> SUMMARY_HEADERS = Arrays.asList(
        "summary", "professional summary", "profile", "objective", "about me",
        "career objective", "professional profile"
    );
    
    private static final List<String> CERTIFICATION_HEADERS = Arrays.asList(
        "certifications", "certificates", "professional certifications", "licenses"
    );

    /**
     * Parse resume from uploaded file (PDF, DOC, DOCX)
     */
    public Map<String, Object> parseResume(MultipartFile file) throws IOException {
        String fileName = file.getOriginalFilename();
        if (fileName == null) {
            throw new IllegalArgumentException("File name is required");
        }
        
        String extension = fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
        String text;
        
        switch (extension) {
            case "pdf":
                text = extractTextFromPdf(file.getInputStream());
                break;
            case "docx":
                text = extractTextFromDocx(file.getInputStream());
                break;
            case "doc":
                // For old .doc format, try using DOCX parser (may work for some files)
                // or inform user to convert to DOCX
                throw new IllegalArgumentException("Old .doc format is not fully supported. Please save as .docx or PDF.");
            default:
                throw new IllegalArgumentException("Unsupported file format: " + extension + ". Supported formats: PDF, DOCX");
        }
        
        return parseResumeText(text);
    }

    /**
     * Extract text from PDF file
     */
    private String extractTextFromPdf(InputStream inputStream) throws IOException {
        try (PDDocument document = Loader.loadPDF(inputStream.readAllBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    /**
     * Extract text from DOCX file
     */
    private String extractTextFromDocx(InputStream inputStream) throws IOException {
        try (XWPFDocument document = new XWPFDocument(inputStream)) {
            StringBuilder text = new StringBuilder();
            for (XWPFParagraph paragraph : document.getParagraphs()) {
                text.append(paragraph.getText()).append("\n");
            }
            return text.toString();
        }
    }

    /**
     * Parse extracted text into structured resume data
     */
    private Map<String, Object> parseResumeText(String text) {
        Map<String, Object> resumeData = new HashMap<>();
        
        // Parse personal info
        resumeData.put("personalInfo", parsePersonalInfo(text));
        
        // Parse sections
        resumeData.put("summary", parseSummary(text));
        resumeData.put("experience", parseExperience(text));
        resumeData.put("education", parseEducation(text));
        resumeData.put("skills", parseSkills(text));
        resumeData.put("projects", parseProjects(text));
        resumeData.put("certifications", parseCertifications(text));
        resumeData.put("softSkills", new ArrayList<>());
        resumeData.put("hardSkills", new ArrayList<>());
        resumeData.put("hobbies", "");
        resumeData.put("languages", new ArrayList<>());
        resumeData.put("socialMedia", Map.of("linkedin", "", "instagram", ""));
        
        return resumeData;
    }

    /**
     * Parse personal information from resume text
     */
    private Map<String, Object> parsePersonalInfo(String text) {
        Map<String, Object> personalInfo = new HashMap<>();
        String[] lines = text.split("\n");
        
        // Try to get name from first non-empty line
        String fullName = "";
        for (String line : lines) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty() && !containsEmail(trimmed) && !containsPhone(trimmed)) {
                // Likely the name if it's short and at the top
                if (trimmed.length() < 50 && !isSectionHeader(trimmed)) {
                    fullName = trimmed;
                    break;
                }
            }
        }
        personalInfo.put("fullName", fullName);
        
        // Extract email
        String email = extractEmail(text);
        personalInfo.put("email", email != null ? email : "");
        
        // Extract phone
        String phone = extractPhone(text);
        personalInfo.put("phone", phone != null ? phone : "");
        
        // Extract LinkedIn
        String linkedIn = extractLinkedIn(text);
        personalInfo.put("linkedIn", linkedIn != null ? linkedIn : "");
        
        // Extract GitHub
        String github = extractGitHub(text);
        personalInfo.put("github", github != null ? github : "");
        
        // Try to extract profession/title from first few lines
        String profession = "";
        for (int i = 1; i < Math.min(5, lines.length); i++) {
            String line = lines[i].trim();
            if (!line.isEmpty() && !containsEmail(line) && !containsPhone(line) 
                && !isSectionHeader(line) && line.length() < 60) {
                // Check if it looks like a job title
                if (isLikelyJobTitle(line)) {
                    profession = line;
                    break;
                }
            }
        }
        personalInfo.put("profession", profession);
        personalInfo.put("address", "");
        personalInfo.put("profileImage", "");
        
        return personalInfo;
    }

    /**
     * Parse summary section
     */
    private String parseSummary(String text) {
        String section = extractSection(text, SUMMARY_HEADERS);
        if (section != null && !section.isEmpty()) {
            // Clean up and return first paragraph
            String[] paragraphs = section.split("\n\n");
            return paragraphs[0].replaceAll("\\s+", " ").trim();
        }
        return "";
    }

    /**
     * Parse experience section
     */
    private List<Map<String, Object>> parseExperience(String text) {
        List<Map<String, Object>> experiences = new ArrayList<>();
        String section = extractSection(text, EXPERIENCE_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return experiences;
        }
        
        // Split by date patterns or company-like entries
        String[] lines = section.split("\n");
        Map<String, Object> currentExp = null;
        StringBuilder description = new StringBuilder();
        
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) continue;
            
            // Check if this line starts a new experience entry
            if (containsDateRange(trimmed) || looksLikeCompanyLine(trimmed)) {
                // Save previous experience
                if (currentExp != null) {
                    currentExp.put("description", description.toString().trim());
                    experiences.add(currentExp);
                }
                
                // Start new experience
                currentExp = new HashMap<>();
                currentExp.put("id", UUID.randomUUID().toString());
                currentExp.put("current", trimmed.toLowerCase().contains("present"));
                
                // Try to extract company and position
                parseExperienceLine(trimmed, currentExp);
                description = new StringBuilder();
            } else if (currentExp != null) {
                // Add to description
                if (trimmed.startsWith("•") || trimmed.startsWith("-") || trimmed.startsWith("*")) {
                    description.append(trimmed.substring(1).trim()).append("\n");
                } else {
                    description.append(trimmed).append(" ");
                }
            }
        }
        
        // Add last experience
        if (currentExp != null) {
            currentExp.put("description", description.toString().trim());
            experiences.add(currentExp);
        }
        
        // Ensure required fields
        for (Map<String, Object> exp : experiences) {
            exp.putIfAbsent("company", "");
            exp.putIfAbsent("position", "");
            exp.putIfAbsent("startDate", "");
            exp.putIfAbsent("endDate", "");
            exp.putIfAbsent("location", "");
            exp.putIfAbsent("current", false);
        }
        
        return experiences;
    }

    /**
     * Parse education section
     */
    private List<Map<String, Object>> parseEducation(String text) {
        List<Map<String, Object>> educations = new ArrayList<>();
        String section = extractSection(text, EDUCATION_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return educations;
        }
        
        String[] lines = section.split("\n");
        Map<String, Object> currentEdu = null;
        
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) continue;
            
            // Check for degree keywords or institution patterns
            if (containsDegreeKeyword(trimmed) || looksLikeInstitution(trimmed)) {
                if (currentEdu != null) {
                    educations.add(currentEdu);
                }
                
                currentEdu = new HashMap<>();
                currentEdu.put("id", UUID.randomUUID().toString());
                
                // Try to extract degree and institution
                parseEducationLine(trimmed, currentEdu);
            } else if (currentEdu != null && containsDateRange(trimmed)) {
                // Extract dates
                String[] dates = extractDateRange(trimmed);
                if (dates != null) {
                    currentEdu.put("startDate", dates[0]);
                    currentEdu.put("endDate", dates[1]);
                }
            }
        }
        
        if (currentEdu != null) {
            educations.add(currentEdu);
        }
        
        // Ensure required fields
        for (Map<String, Object> edu : educations) {
            edu.putIfAbsent("institution", "");
            edu.putIfAbsent("degree", "");
            edu.putIfAbsent("field", "");
            edu.putIfAbsent("startDate", "");
            edu.putIfAbsent("endDate", "");
            edu.putIfAbsent("gpa", "");
        }
        
        return educations;
    }

    /**
     * Parse skills section
     */
    private List<Map<String, String>> parseSkills(String text) {
        List<Map<String, String>> skills = new ArrayList<>();
        String section = extractSection(text, SKILLS_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return skills;
        }
        
        // Split by common delimiters
        String[] skillItems = section.split("[,•\\-\\|\\n]+");
        
        for (String skill : skillItems) {
            String trimmed = skill.trim()
                .replaceAll("^[\\s•\\-\\*]+", "")
                .replaceAll("[\\s•\\-\\*]+$", "");
            
            if (!trimmed.isEmpty() && trimmed.length() < 50 && !isSectionHeader(trimmed)) {
                skills.add(Map.of("name", trimmed));
            }
        }
        
        return skills;
    }

    /**
     * Parse projects section
     */
    private List<Map<String, Object>> parseProjects(String text) {
        List<Map<String, Object>> projects = new ArrayList<>();
        String section = extractSection(text, PROJECT_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return projects;
        }
        
        String[] lines = section.split("\n");
        Map<String, Object> currentProject = null;
        StringBuilder description = new StringBuilder();
        
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) continue;
            
            // Check if this looks like a project title (short, possibly bold)
            if (looksLikeProjectTitle(trimmed)) {
                if (currentProject != null) {
                    currentProject.put("description", description.toString().trim());
                    projects.add(currentProject);
                }
                
                currentProject = new HashMap<>();
                currentProject.put("id", UUID.randomUUID().toString());
                currentProject.put("name", trimmed.replaceAll("^[\\*\\-•]+", "").trim());
                currentProject.put("technologies", "");
                currentProject.put("link", "");
                description = new StringBuilder();
            } else if (currentProject != null) {
                if (trimmed.startsWith("•") || trimmed.startsWith("-") || trimmed.startsWith("*")) {
                    description.append(trimmed.substring(1).trim()).append("\n");
                } else {
                    description.append(trimmed).append(" ");
                }
            }
        }
        
        if (currentProject != null) {
            currentProject.put("description", description.toString().trim());
            projects.add(currentProject);
        }
        
        return projects;
    }

    /**
     * Parse certifications section
     */
    private List<Map<String, Object>> parseCertifications(String text) {
        List<Map<String, Object>> certifications = new ArrayList<>();
        String section = extractSection(text, CERTIFICATION_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return certifications;
        }
        
        String[] lines = section.split("\n");
        
        for (String line : lines) {
            String trimmed = line.trim()
                .replaceAll("^[\\s•\\-\\*]+", "");
            
            if (!trimmed.isEmpty() && !isSectionHeader(trimmed)) {
                Map<String, Object> cert = new HashMap<>();
                cert.put("id", UUID.randomUUID().toString());
                cert.put("name", trimmed);
                cert.put("year", "");
                cert.put("organization", "");
                
                // Try to extract year
                Pattern yearPattern = Pattern.compile("\\b(20\\d{2})\\b");
                Matcher m = yearPattern.matcher(trimmed);
                if (m.find()) {
                    cert.put("year", m.group(1));
                }
                
                certifications.add(cert);
            }
        }
        
        return certifications;
    }

    // ==================== Helper Methods ====================

    private String extractEmail(String text) {
        Pattern pattern = Pattern.compile("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
        Matcher matcher = pattern.matcher(text);
        return matcher.find() ? matcher.group() : null;
    }

    private String extractPhone(String text) {
        Pattern pattern = Pattern.compile("(\\+?\\d{1,3}[-.\\s]?)?(\\(?\\d{3}\\)?[-.\\s]?)?\\d{3}[-.\\s]?\\d{4}");
        Matcher matcher = pattern.matcher(text);
        return matcher.find() ? matcher.group() : null;
    }

    private String extractLinkedIn(String text) {
        Pattern pattern = Pattern.compile("(?:linkedin\\.com/in/|linkedin:\\s*)([a-zA-Z0-9-]+)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return "https://linkedin.com/in/" + matcher.group(1);
        }
        return null;
    }

    private String extractGitHub(String text) {
        Pattern pattern = Pattern.compile("(?:github\\.com/|github:\\s*)([a-zA-Z0-9-]+)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return "https://github.com/" + matcher.group(1);
        }
        return null;
    }

    private boolean containsEmail(String text) {
        return extractEmail(text) != null;
    }

    private boolean containsPhone(String text) {
        return extractPhone(text) != null;
    }

    private boolean isSectionHeader(String text) {
        String lower = text.toLowerCase().trim();
        List<List<String>> allHeaders = Arrays.asList(
            EXPERIENCE_HEADERS, EDUCATION_HEADERS, SKILLS_HEADERS,
            PROJECT_HEADERS, SUMMARY_HEADERS, CERTIFICATION_HEADERS
        );
        for (List<String> headers : allHeaders) {
            for (String header : headers) {
                if (lower.equals(header) || lower.startsWith(header + ":")) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean isLikelyJobTitle(String text) {
        String lower = text.toLowerCase();
        List<String> titleKeywords = Arrays.asList(
            "engineer", "developer", "manager", "analyst", "designer",
            "architect", "consultant", "specialist", "lead", "senior",
            "junior", "intern", "director", "executive", "coordinator"
        );
        for (String keyword : titleKeywords) {
            if (lower.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    private boolean containsDateRange(String text) {
        Pattern pattern = Pattern.compile("(\\d{4}|\\w+\\s+\\d{4})\\s*[-–—to]+\\s*(\\d{4}|\\w+\\s+\\d{4}|present|current)", Pattern.CASE_INSENSITIVE);
        return pattern.matcher(text).find();
    }

    private String[] extractDateRange(String text) {
        Pattern pattern = Pattern.compile("(\\d{4}|\\w+\\s+\\d{4})\\s*[-–—to]+\\s*(\\d{4}|\\w+\\s+\\d{4}|present|current)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return new String[]{matcher.group(1), matcher.group(2)};
        }
        return null;
    }

    private boolean looksLikeCompanyLine(String text) {
        // Company lines often have location patterns or specific keywords
        return text.contains(",") || 
               Pattern.compile("[A-Z][a-z]+\\s+(Inc|LLC|Ltd|Corp|Company|Technologies|Solutions)", Pattern.CASE_INSENSITIVE)
                   .matcher(text).find();
    }

    private void parseExperienceLine(String line, Map<String, Object> exp) {
        // Try to split by common separators
        String[] parts = line.split("[|,]");
        
        if (parts.length >= 2) {
            exp.put("position", parts[0].trim());
            exp.put("company", parts[1].trim().replaceAll("\\d{4}.*", "").trim());
        } else {
            exp.put("company", line.replaceAll("\\d{4}.*", "").trim());
            exp.put("position", "");
        }
        
        // Extract dates
        String[] dates = extractDateRange(line);
        if (dates != null) {
            exp.put("startDate", dates[0]);
            exp.put("endDate", dates[1]);
        } else {
            exp.put("startDate", "");
            exp.put("endDate", "");
        }
    }

    private boolean containsDegreeKeyword(String text) {
        String lower = text.toLowerCase();
        List<String> degreeKeywords = Arrays.asList(
            "bachelor", "master", "phd", "doctorate", "associate", "diploma",
            "b.s.", "b.a.", "m.s.", "m.a.", "b.tech", "m.tech", "bsc", "msc",
            "mba", "b.e.", "m.e."
        );
        for (String keyword : degreeKeywords) {
            if (lower.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    private boolean looksLikeInstitution(String text) {
        String lower = text.toLowerCase();
        List<String> institutionKeywords = Arrays.asList(
            "university", "college", "institute", "school", "academy"
        );
        for (String keyword : institutionKeywords) {
            if (lower.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    private void parseEducationLine(String line, Map<String, Object> edu) {
        // Try to identify degree and institution
        if (containsDegreeKeyword(line)) {
            edu.put("degree", line.replaceAll("\\d{4}.*", "").trim());
        } else if (looksLikeInstitution(line)) {
            edu.put("institution", line.replaceAll("\\d{4}.*", "").trim());
        }
        
        // Extract dates
        String[] dates = extractDateRange(line);
        if (dates != null) {
            edu.put("startDate", dates[0]);
            edu.put("endDate", dates[1]);
        }
    }

    private boolean looksLikeProjectTitle(String text) {
        // Project titles are usually short and may start with bullet
        return text.length() < 80 && 
               (text.matches("^[•\\-\\*].*") || 
                Character.isUpperCase(text.charAt(0)));
    }

    private String extractSection(String text, List<String> headers) {
        String[] lines = text.split("\n");
        StringBuilder section = new StringBuilder();
        boolean inSection = false;
        
        for (String line : lines) {
            String trimmed = line.trim().toLowerCase();
            
            // Check if we're entering the target section
            if (!inSection) {
                for (String header : headers) {
                    if (trimmed.equals(header) || trimmed.startsWith(header + ":") || trimmed.startsWith(header + " ")) {
                        inSection = true;
                        break;
                    }
                }
            } else {
                // Check if we're entering a different section
                if (isSectionHeader(trimmed) && !containsAnyHeader(trimmed, headers)) {
                    break;
                }
                section.append(line).append("\n");
            }
        }
        
        return section.toString().trim();
    }

    private boolean containsAnyHeader(String text, List<String> headers) {
        String lower = text.toLowerCase();
        for (String header : headers) {
            if (lower.equals(header) || lower.startsWith(header + ":")) {
                return true;
            }
        }
        return false;
    }
}
