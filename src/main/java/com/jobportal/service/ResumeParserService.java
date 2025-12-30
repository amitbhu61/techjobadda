package com.jobportal.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.text.PDFTextStripperByArea;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.hwpf.HWPFDocument;
import org.apache.poi.hwpf.extractor.WordExtractor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.awt.geom.Rectangle2D;
import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ResumeParserService {

    // Common section headers to identify resume sections (expanded)
    private static final List<String> EXPERIENCE_HEADERS = Arrays.asList(
        "experience", "work experience", "employment history", "professional experience",
        "work history", "career history", "employment", "professional background",
        "career experience", "relevant experience", "job experience"
    );
    
    private static final List<String> EDUCATION_HEADERS = Arrays.asList(
        "education", "academic background", "academic qualifications", "qualifications",
        "educational background", "academic history", "academic credentials",
        "educational qualifications", "academics"
    );
    
    private static final List<String> SKILLS_HEADERS = Arrays.asList(
        "skills", "technical skills", "core competencies", "competencies",
        "key skills", "professional skills", "expertise", "technologies",
        "technical expertise", "core skills", "it skills", "programming skills",
        "tools & technologies", "tools and technologies", "tech stack"
    );
    
    private static final List<String> PROJECT_HEADERS = Arrays.asList(
        "projects", "personal projects", "key projects", "project experience",
        "academic projects", "professional projects", "side projects"
    );
    
    private static final List<String> SUMMARY_HEADERS = Arrays.asList(
        "summary", "professional summary", "profile", "objective", "about me",
        "career objective", "professional profile", "about", "introduction",
        "personal statement", "executive summary", "career summary"
    );
    
    private static final List<String> CERTIFICATION_HEADERS = Arrays.asList(
        "certifications", "certificates", "professional certifications", "licenses",
        "credentials", "professional credentials", "awards and certifications",
        "training and certifications", "certifications and training"
    );
    
    private static final List<String> LANGUAGE_HEADERS = Arrays.asList(
        "languages", "language skills", "spoken languages", "language proficiency"
    );
    
    private static final List<String> HOBBY_HEADERS = Arrays.asList(
        "hobbies", "interests", "hobbies and interests", "activities",
        "extracurricular activities", "personal interests"
    );

    /**
     * Parse resume from uploaded file (PDF, DOC, DOCX)
     */
    public Map<String, Object> parseResume(MultipartFile file) throws IOException {
        String fileName = file.getOriginalFilename();
        if (fileName == null) {
            throw new IllegalArgumentException("File name is required");
        }
        
        long fileSize = file.getSize();
        System.out.println("Parsing resume: " + fileName + " (Size: " + fileSize + " bytes)");
        
        String extension = fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
        String text;
        
        try {
            switch (extension) {
                case "pdf":
                    text = extractTextFromPdf(file.getInputStream());
                    break;
                case "docx":
                    text = extractTextFromDocx(file.getInputStream());
                    break;
                case "doc":
                    text = extractTextFromDoc(file.getInputStream());
                    break;
                default:
                    throw new IllegalArgumentException("Unsupported file format: " + extension + ". Supported formats: PDF, DOC, DOCX");
            }
            
            System.out.println("Extracted text length: " + (text != null ? text.length() : 0) + " characters");
            
            if (text == null || text.trim().isEmpty()) {
                if (extension.equals("pdf")) {
                    throw new RuntimeException("This PDF is image-based (created from screenshot or scan). Please upload a text-based PDF, or use a DOCX file instead. Tip: Use the 'Download PDF' button (not 'Styled PDF') to generate an importable text-based resume.");
                } else {
                    throw new RuntimeException("Could not extract text from the file. The file may be corrupted or in an unsupported format.");
                }
            }
            
        } catch (Exception e) {
            System.err.println("Error extracting text from " + fileName + ": " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to extract text from file: " + e.getMessage(), e);
        }
        
        return parseResumeText(text);
    }

    /**
     * Extract text from PDF file - handles various PDF types
     * Supports: standard text PDFs, multi-column layouts, various encodings, and scanned/image-based PDFs
     */
    private String extractTextFromPdf(InputStream inputStream) throws IOException {
        byte[] pdfBytes = inputStream.readAllBytes();
        System.out.println("PDF bytes read: " + pdfBytes.length);
        
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            int pageCount = document.getNumberOfPages();
            System.out.println("PDF loaded successfully. Pages: " + pageCount);
            
            // Check if PDF is encrypted
            if (document.isEncrypted()) {
                System.out.println("Warning: PDF is encrypted, attempting to extract anyway...");
            }
            
            // First, try standard extraction with position sorting
            String text = extractWithStandardStripper(document);
            System.out.println("Standard extraction result: " + text.trim().length() + " chars");
            
            // If extraction yields very little text, try alternative methods
            if (text.trim().length() < 50) {
                System.out.println("Trying extraction without sorting...");
                text = extractWithoutSorting(document);
                System.out.println("No-sort extraction result: " + text.trim().length() + " chars");
            }
            
            // If still not enough text, try extracting by area for multi-column PDFs
            if (text.trim().length() < 50) {
                System.out.println("Trying column-based extraction...");
                text = extractByColumns(document);
                System.out.println("Column extraction result: " + text.trim().length() + " chars");
            }
            
            // Clean up and normalize the extracted text
            text = cleanPdfText(text);
            
            return text;
        } catch (Exception e) {
            System.err.println("Primary PDF extraction failed: " + e.getMessage());
            // Fallback: try basic extraction
            try (PDDocument document = Loader.loadPDF(pdfBytes)) {
                PDFTextStripper stripper = new PDFTextStripper();
                return cleanPdfText(stripper.getText(document));
            } catch (Exception e2) {
                System.err.println("Fallback PDF extraction also failed: " + e2.getMessage());
                throw new IOException("Failed to extract text from PDF: " + e.getMessage(), e);
            }
        }
    }
    
    /**
     * Standard text extraction with position sorting
     */
    private String extractWithStandardStripper(PDDocument document) throws IOException {
        PDFTextStripper stripper = new PDFTextStripper();
        stripper.setSortByPosition(true);
        stripper.setAddMoreFormatting(true);
        stripper.setLineSeparator("\n");
        stripper.setParagraphStart("\n");
        stripper.setParagraphEnd("");
        stripper.setPageStart("");
        stripper.setPageEnd("\n");
        stripper.setArticleStart("");
        stripper.setArticleEnd("");
        return stripper.getText(document);
    }
    
    /**
     * Extract without sorting - works better for some PDF generators
     */
    private String extractWithoutSorting(PDDocument document) throws IOException {
        PDFTextStripper stripper = new PDFTextStripper();
        stripper.setSortByPosition(false);
        return stripper.getText(document);
    }
    
    /**
     * Extract text assuming multi-column layout (left and right halves)
     */
    private String extractByColumns(PDDocument document) throws IOException {
        StringBuilder fullText = new StringBuilder();
        int pageIndex = 0;
        
        for (PDPage page : document.getPages()) {
            float pageWidth = page.getMediaBox().getWidth();
            float pageHeight = page.getMediaBox().getHeight();
            
            // Try to extract left column first, then right
            try {
                PDFTextStripperByArea stripper = new PDFTextStripperByArea();
                stripper.setSortByPosition(true);
                
                // Define left half
                Rectangle2D leftRegion = new Rectangle2D.Float(0, 0, pageWidth / 2, pageHeight);
                stripper.addRegion("left", leftRegion);
                
                // Define right half
                Rectangle2D rightRegion = new Rectangle2D.Float(pageWidth / 2, 0, pageWidth / 2, pageHeight);
                stripper.addRegion("right", rightRegion);
                
                stripper.extractRegions(page);
                
                String leftText = stripper.getTextForRegion("left");
                String rightText = stripper.getTextForRegion("right");
                
                // Combine columns logically
                fullText.append(leftText).append("\n").append(rightText).append("\n");
            } catch (Exception e) {
                // Fallback to standard extraction for this page
                PDFTextStripper stripper = new PDFTextStripper();
                stripper.setStartPage(pageIndex + 1);
                stripper.setEndPage(pageIndex + 1);
                fullText.append(stripper.getText(document));
            }
            pageIndex++;
        }
        
        return fullText.toString();
    }
    
    /**
     * Clean and normalize PDF extracted text
     */
    private String cleanPdfText(String text) {
        if (text == null) return "";
        
        // Fix common PDF extraction issues
        text = text
            // Fix ligatures
            .replace("\uFB01", "fi")
            .replace("\uFB02", "fl")
            .replace("\uFB00", "ff")
            .replace("\uFB03", "ffi")
            .replace("\uFB04", "ffl")
            // Fix bullet points
            .replace("\u25CF", "-")  // ●
            .replace("\u25CB", "-")  // ○
            .replace("\u25A0", "-")  // ■
            .replace("\u25A1", "-")  // □
            .replace("\u25AA", "-")  // ▪
            .replace("\u25B8", "-")  // ▸
            .replace("\u25BA", "-")  // ►
            .replace("\u27A2", "-")  // ➢
            .replace("\u27A4", "-")  // ➤
            .replace("\u2192", "-")  // →
            .replace("\u2022", "-")  // •
            // Fix dashes
            .replace("\u2013", "-")  // en dash
            .replace("\u2014", "-")  // em dash
            // Fix quotes
            .replace("\u2018", "'")  // left single quote
            .replace("\u2019", "'")  // right single quote
            .replace("\u201C", "\"") // left double quote
            .replace("\u201D", "\"") // right double quote
            // Remove null characters
            .replace("\u0000", "")
            // Fix excessive whitespace
            .replaceAll("[ \\t]+", " ")
            .replaceAll("\\n{3,}", "\n\n")
            .replaceAll(" \\n", "\n")
            .replaceAll("\\n ", "\n");
        
        return text.trim();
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
     * Extract text from legacy DOC file
     */
    private String extractTextFromDoc(InputStream inputStream) throws IOException {
        try (HWPFDocument document = new HWPFDocument(inputStream);
             WordExtractor extractor = new WordExtractor(document)) {
            String[] paragraphs = extractor.getParagraphText();
            return String.join("\n", paragraphs);
        }
    }

    /**
     * Parse extracted text into structured resume data
     */
    private Map<String, Object> parseResumeText(String text) {
        Map<String, Object> resumeData = new HashMap<>();
        
        // Normalize text - replace multiple spaces/newlines
        text = normalizeText(text);
        
        // Parse personal info first (from header area)
        resumeData.put("personalInfo", parsePersonalInfo(text));
        
        // Parse sections - order matters for accurate parsing
        resumeData.put("summary", parseSummary(text));
        resumeData.put("experience", parseExperience(text));
        resumeData.put("education", parseEducation(text));
        resumeData.put("skills", parseSkills(text));
        resumeData.put("projects", parseProjects(text));
        resumeData.put("certifications", parseCertifications(text));
        resumeData.put("languages", parseLanguages(text));
        resumeData.put("softSkills", extractSoftSkills(text));
        resumeData.put("hardSkills", new ArrayList<>());
        resumeData.put("hobbies", parseHobbies(text));
        resumeData.put("socialMedia", Map.of("linkedin", "", "instagram", ""));
        
        return resumeData;
    }
    
    /**
     * Normalize text for better parsing
     */
    private String normalizeText(String text) {
        // Replace multiple spaces with single space
        text = text.replaceAll("[ \\t]+", " ");
        // Replace multiple newlines with double newline
        text = text.replaceAll("\\n{3,}", "\n\n");
        // Trim each line
        String[] lines = text.split("\n");
        StringBuilder sb = new StringBuilder();
        for (String line : lines) {
            sb.append(line.trim()).append("\n");
        }
        return sb.toString();
    }

    /**
     * Parse personal information from resume text
     */
    private Map<String, Object> parsePersonalInfo(String text) {
        Map<String, Object> personalInfo = new HashMap<>();
        String[] lines = text.split("\n");
        
        // Extract email first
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
        
        // Extract address (look for city, state patterns)
        String address = extractAddress(text);
        personalInfo.put("address", address != null ? address : "");
        
        // Try to get name from first non-empty, non-contact line
        String fullName = "";
        for (String line : lines) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty() && 
                !containsEmail(trimmed) && 
                !containsPhone(trimmed) &&
                !containsUrl(trimmed) &&
                !isSectionHeader(trimmed)) {
                // Likely the name if it's short and at the top
                if (trimmed.length() < 60 && isLikelyName(trimmed)) {
                    fullName = cleanName(trimmed);
                    break;
                }
            }
        }
        personalInfo.put("fullName", fullName);
        
        // Try to extract profession/title from first few lines (after name)
        String profession = "";
        boolean foundName = false;
        for (int i = 0; i < Math.min(10, lines.length); i++) {
            String line = lines[i].trim();
            
            if (!foundName && line.equals(fullName)) {
                foundName = true;
                continue;
            }
            
            if (foundName && !line.isEmpty() && 
                !containsEmail(line) && 
                !containsPhone(line) &&
                !containsUrl(line) &&
                !isSectionHeader(line) && 
                line.length() < 80) {
                // Check if it looks like a job title
                if (isLikelyJobTitle(line)) {
                    profession = line;
                    break;
                }
            }
        }
        personalInfo.put("profession", profession);
        personalInfo.put("profileImage", "");
        
        return personalInfo;
    }
    
    /**
     * Check if text is likely a person's name
     */
    private boolean isLikelyName(String text) {
        // Name should have 2-4 words, start with capital, no special characters
        String[] words = text.split("\\s+");
        if (words.length < 1 || words.length > 5) return false;
        
        // Should not contain numbers
        if (text.matches(".*\\d.*")) return false;
        
        // Should not contain special characters except period and hyphen
        if (text.matches(".*[^a-zA-Z\\s\\.\\-'].*")) return false;
        
        // Each word should start with uppercase
        for (String word : words) {
            if (word.length() > 0 && !Character.isUpperCase(word.charAt(0))) {
                return false;
            }
        }
        
        return true;
    }
    
    /**
     * Clean up extracted name
     */
    private String cleanName(String name) {
        // Remove common prefixes/suffixes
        name = name.replaceAll("(?i)^(mr\\.?|mrs\\.?|ms\\.?|dr\\.?)\\s+", "");
        return name.trim();
    }
    
    /**
     * Extract address from text
     */
    private String extractAddress(String text) {
        // Look for city, state patterns
        Pattern pattern = Pattern.compile(
            "([A-Za-z\\s]+),\\s*([A-Z]{2})(?:\\s+\\d{5})?|" + // City, ST or City, ST 12345
            "([A-Za-z\\s]+),\\s*([A-Za-z\\s]+),\\s*([A-Za-z\\s]+)" // City, State, Country
        );
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return matcher.group().trim();
        }
        return null;
    }
    
    /**
     * Check if text contains a URL
     */
    private boolean containsUrl(String text) {
        return text.matches(".*https?://.*|.*www\\..*|.*\\.com.*|.*\\.in.*|.*\\.org.*");
    }

    /**
     * Parse summary section
     */
    private String parseSummary(String text) {
        String section = extractSection(text, SUMMARY_HEADERS);
        if (section != null && !section.isEmpty()) {
            // Clean up and return - combine lines into paragraph
            String summary = section
                .replaceAll("\\n+", " ")
                .replaceAll("\\s+", " ")
                .trim();
            // Limit to reasonable length
            if (summary.length() > 1000) {
                summary = summary.substring(0, 1000) + "...";
            }
            return summary;
        }
        return "";
    }

    /**
     * Parse experience section - improved parsing
     */
    private List<Map<String, Object>> parseExperience(String text) {
        List<Map<String, Object>> experiences = new ArrayList<>();
        String section = extractSection(text, EXPERIENCE_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return experiences;
        }
        
        String[] lines = section.split("\n");
        Map<String, Object> currentExp = null;
        StringBuilder description = new StringBuilder();
        String lastPosition = "";
        String lastCompany = "";
        
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty()) continue;
            
            // Skip if this line is a section header for other sections
            if (isOtherSectionHeader(line)) break;
            
            // Check if this line starts a new experience entry
            boolean hasDate = containsDateRange(line);
            boolean looksLikeJobEntry = looksLikeJobEntry(line);
            
            if (hasDate || looksLikeJobEntry) {
                // Save previous experience
                if (currentExp != null && 
                    (currentExp.get("position") != null && !currentExp.get("position").toString().isEmpty() ||
                     currentExp.get("company") != null && !currentExp.get("company").toString().isEmpty())) {
                    String desc = description.toString().trim();
                    if (!desc.isEmpty()) {
                        currentExp.put("description", desc);
                    }
                    experiences.add(currentExp);
                }
                
                // Start new experience
                currentExp = new HashMap<>();
                currentExp.put("id", UUID.randomUUID().toString());
                currentExp.put("current", line.toLowerCase().contains("present") || 
                                         line.toLowerCase().contains("current"));
                
                // Parse the job entry - look ahead for next lines too
                String nextLine = (i + 1 < lines.length) ? lines[i + 1].trim() : "";
                parseJobEntry(line, nextLine, currentExp);
                
                lastPosition = currentExp.get("position") != null ? currentExp.get("position").toString() : "";
                lastCompany = currentExp.get("company") != null ? currentExp.get("company").toString() : "";
                
                description = new StringBuilder();
            } else if (currentExp != null) {
                // This is description content
                String cleanLine = line
                    .replaceAll("^[•\\-\\*▪◦→➢►]\\s*", "")  // Remove bullet points
                    .trim();
                
                if (!cleanLine.isEmpty() && 
                    !cleanLine.equalsIgnoreCase(lastPosition) && 
                    !cleanLine.equalsIgnoreCase(lastCompany)) {
                    description.append(cleanLine).append("\n");
                }
            }
        }
        
        // Add last experience
        if (currentExp != null && 
            (currentExp.get("position") != null && !currentExp.get("position").toString().isEmpty() ||
             currentExp.get("company") != null && !currentExp.get("company").toString().isEmpty())) {
            String desc = description.toString().trim();
            if (!desc.isEmpty()) {
                currentExp.put("description", desc);
            }
            experiences.add(currentExp);
        }
        
        // Ensure required fields and clean up
        for (Map<String, Object> exp : experiences) {
            exp.putIfAbsent("company", "");
            exp.putIfAbsent("position", "");
            exp.putIfAbsent("startDate", "");
            exp.putIfAbsent("endDate", "");
            exp.putIfAbsent("location", "");
            exp.putIfAbsent("description", "");
            exp.putIfAbsent("current", false);
        }
        
        return experiences;
    }
    
    /**
     * Check if line looks like a job entry (position/company line)
     */
    private boolean looksLikeJobEntry(String line) {
        // Contains company indicators
        if (Pattern.compile("\\b(Inc|LLC|Ltd|Corp|Company|Technologies|Solutions|Pvt|Private|Limited)\\b", 
                Pattern.CASE_INSENSITIVE).matcher(line).find()) {
            return true;
        }
        
        // Contains job title keywords
        if (isLikelyJobTitle(line) && line.length() < 80) {
            return true;
        }
        
        // Has separator patterns common in job headers
        if (line.contains("|") || line.matches(".*,\\s*[A-Z][a-z]+.*")) {
            return true;
        }
        
        return false;
    }
    
    /**
     * Parse a job entry line and following line
     */
    private void parseJobEntry(String line, String nextLine, Map<String, Object> exp) {
        // Extract dates first
        String[] dates = extractDateRange(line);
        if (dates != null) {
            exp.put("startDate", dates[0]);
            exp.put("endDate", dates[1]);
        } else {
            dates = extractDateRange(nextLine);
            if (dates != null) {
                exp.put("startDate", dates[0]);
                exp.put("endDate", dates[1]);
            } else {
                exp.put("startDate", "");
                exp.put("endDate", "");
            }
        }
        
        // Remove date from line for cleaner parsing
        String cleanLine = line.replaceAll(
            "(\\d{4}|\\w{3,9}\\s+\\d{4})\\s*[-–—to]+\\s*(\\d{4}|\\w{3,9}\\s+\\d{4}|present|current|till date)", 
            ""
        ).trim();
        cleanLine = cleanLine.replaceAll("\\s*[|]\\s*$", "").trim();
        
        // Try to identify position and company
        String position = "";
        String company = "";
        String location = "";
        
        // Check for common separators: |, at, @, -
        if (cleanLine.contains("|")) {
            String[] parts = cleanLine.split("\\|");
            if (parts.length >= 2) {
                position = parts[0].trim();
                company = parts[1].trim();
                if (parts.length >= 3) {
                    location = parts[2].trim();
                }
            }
        } else if (cleanLine.toLowerCase().contains(" at ")) {
            String[] parts = cleanLine.split("(?i)\\s+at\\s+");
            if (parts.length >= 2) {
                position = parts[0].trim();
                company = parts[1].trim();
            }
        } else if (cleanLine.contains("@")) {
            String[] parts = cleanLine.split("@");
            if (parts.length >= 2) {
                position = parts[0].trim();
                company = parts[1].trim();
            }
        } else if (cleanLine.contains(",")) {
            String[] parts = cleanLine.split(",");
            if (parts.length >= 2) {
                // First part is usually position or company
                if (isLikelyJobTitle(parts[0])) {
                    position = parts[0].trim();
                    company = parts[1].trim();
                } else {
                    company = parts[0].trim();
                    position = parts[1].trim();
                }
            }
        } else {
            // Single item - determine if it's position or company
            if (isLikelyJobTitle(cleanLine)) {
                position = cleanLine;
                // Check next line for company
                if (!nextLine.isEmpty() && !containsDateRange(nextLine) && !isLikelyJobTitle(nextLine)) {
                    company = nextLine.replaceAll("\\d{4}.*", "").trim();
                }
            } else {
                company = cleanLine;
                // Check next line for position
                if (!nextLine.isEmpty() && isLikelyJobTitle(nextLine)) {
                    position = nextLine.replaceAll("\\d{4}.*", "").trim();
                }
            }
        }
        
        // Clean up extracted values
        position = position.replaceAll("^[-–—•]\\s*", "").trim();
        company = company.replaceAll("^[-–—•]\\s*", "").trim();
        
        exp.put("position", position);
        exp.put("company", company);
        exp.put("location", location);
    }
    
    /**
     * Check if line is a header for a different section
     */
    private boolean isOtherSectionHeader(String line) {
        String lower = line.toLowerCase().trim();
        List<List<String>> otherHeaders = Arrays.asList(
            EDUCATION_HEADERS, SKILLS_HEADERS, PROJECT_HEADERS, 
            CERTIFICATION_HEADERS, LANGUAGE_HEADERS, HOBBY_HEADERS
        );
        for (List<String> headers : otherHeaders) {
            for (String header : headers) {
                if (lower.equals(header) || lower.equals(header + ":")) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Parse education section - improved parsing
     */
    private List<Map<String, Object>> parseEducation(String text) {
        List<Map<String, Object>> educations = new ArrayList<>();
        String section = extractSection(text, EDUCATION_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return educations;
        }
        
        String[] lines = section.split("\n");
        Map<String, Object> currentEdu = null;
        
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty()) continue;
            
            // Stop if we hit another section
            if (isOtherSectionHeader(line) && !containsAnyHeader(line, EDUCATION_HEADERS)) {
                break;
            }
            
            // Check for degree keywords or institution patterns
            boolean hasDegree = containsDegreeKeyword(line);
            boolean hasInstitution = looksLikeInstitution(line);
            boolean hasDate = containsDateRange(line);
            
            if (hasDegree || hasInstitution || (hasDate && currentEdu == null)) {
                // Save previous education
                if (currentEdu != null) {
                    educations.add(currentEdu);
                }
                
                currentEdu = new HashMap<>();
                currentEdu.put("id", UUID.randomUUID().toString());
                
                // Parse this education entry
                parseEducationEntry(line, currentEdu);
                
                // Check next lines for more info
                String nextLine = (i + 1 < lines.length) ? lines[i + 1].trim() : "";
                if (!nextLine.isEmpty() && !containsDegreeKeyword(nextLine) && !looksLikeInstitution(nextLine)) {
                    if (containsDateRange(nextLine)) {
                        String[] dates = extractDateRange(nextLine);
                        if (dates != null) {
                            currentEdu.put("startDate", dates[0]);
                            currentEdu.put("endDate", dates[1]);
                        }
                    }
                }
            } else if (currentEdu != null) {
                // Process additional info (dates, GPA, field)
                if (containsDateRange(line)) {
                    String[] dates = extractDateRange(line);
                    if (dates != null) {
                        currentEdu.put("startDate", dates[0]);
                        currentEdu.put("endDate", dates[1]);
                    }
                }
                
                // Check for GPA
                Pattern gpaPattern = Pattern.compile("(?:GPA|CGPA|Grade)[:\\s]*([\\d.]+)", Pattern.CASE_INSENSITIVE);
                Matcher gpaMatcher = gpaPattern.matcher(line);
                if (gpaMatcher.find()) {
                    currentEdu.put("gpa", gpaMatcher.group(1));
                }
                
                // Check for field of study
                if (line.toLowerCase().contains("major") || line.toLowerCase().contains("specialization")) {
                    String field = line.replaceAll("(?i)(major|specialization)[:\\s]*", "").trim();
                    currentEdu.put("field", field);
                }
            }
        }
        
        // Add last education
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
     * Parse a single education entry line
     */
    private void parseEducationEntry(String line, Map<String, Object> edu) {
        // Extract dates if present
        String[] dates = extractDateRange(line);
        if (dates != null) {
            edu.put("startDate", dates[0]);
            edu.put("endDate", dates[1]);
        }
        
        // Remove dates from line for cleaner parsing
        String cleanLine = line.replaceAll(
            "(\\d{4}|\\w{3,9}\\s+\\d{4})\\s*[-–—to]+\\s*(\\d{4}|\\w{3,9}\\s+\\d{4}|present|current)", 
            ""
        ).trim();
        
        // Check for common separators
        if (cleanLine.contains("|")) {
            String[] parts = cleanLine.split("\\|");
            for (String part : parts) {
                String trimmed = part.trim();
                if (containsDegreeKeyword(trimmed)) {
                    edu.put("degree", extractDegree(trimmed));
                    String field = extractField(trimmed);
                    if (!field.isEmpty()) edu.put("field", field);
                } else if (looksLikeInstitution(trimmed)) {
                    edu.put("institution", trimmed);
                }
            }
        } else if (cleanLine.contains(",")) {
            String[] parts = cleanLine.split(",");
            for (String part : parts) {
                String trimmed = part.trim();
                if (containsDegreeKeyword(trimmed)) {
                    edu.put("degree", extractDegree(trimmed));
                    String field = extractField(trimmed);
                    if (!field.isEmpty()) edu.put("field", field);
                } else if (looksLikeInstitution(trimmed)) {
                    edu.put("institution", trimmed);
                }
            }
        } else {
            // Single line - determine what it is
            if (containsDegreeKeyword(cleanLine)) {
                edu.put("degree", extractDegree(cleanLine));
                String field = extractField(cleanLine);
                if (!field.isEmpty()) edu.put("field", field);
            } else if (looksLikeInstitution(cleanLine)) {
                edu.put("institution", cleanLine);
            }
        }
    }
    
    /**
     * Extract degree from text
     */
    private String extractDegree(String text) {
        // Common degree patterns
        Pattern degreePattern = Pattern.compile(
            "(Bachelor|Master|Ph\\.?D\\.?|Doctorate|Associate|Diploma|" +
            "B\\.?S\\.?|B\\.?A\\.?|M\\.?S\\.?|M\\.?A\\.?|B\\.?Tech|M\\.?Tech|" +
            "B\\.?Sc|M\\.?Sc|MBA|B\\.?E\\.?|M\\.?E\\.?|B\\.?Com|M\\.?Com)[a-zA-Z.\\s]*",
            Pattern.CASE_INSENSITIVE
        );
        Matcher matcher = degreePattern.matcher(text);
        if (matcher.find()) {
            return matcher.group().trim();
        }
        return text.trim();
    }
    
    /**
     * Extract field of study from text
     */
    private String extractField(String text) {
        // Look for "in <field>" pattern
        Pattern fieldPattern = Pattern.compile("\\bin\\s+([A-Za-z\\s&]+)(?:\\s*\\(|,|$)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = fieldPattern.matcher(text);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        return "";
    }

    /**
     * Parse skills section - improved parsing
     */
    private List<Map<String, String>> parseSkills(String text) {
        List<Map<String, String>> skills = new ArrayList<>();
        Set<String> addedSkills = new HashSet<>(); // Avoid duplicates
        
        String section = extractSection(text, SKILLS_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return skills;
        }
        
        // Split by common delimiters
        String[] skillItems = section.split("[,•\\-\\|\\n:;]+");
        
        for (String skill : skillItems) {
            String trimmed = skill.trim()
                .replaceAll("^[\\s•\\-\\*▪◦→➢►]+", "")
                .replaceAll("[\\s•\\-\\*▪◦→➢►]+$", "")
                .replaceAll("\\s+", " ");
            
            // Skip if empty, too long, or is a section header
            if (trimmed.isEmpty() || 
                trimmed.length() > 50 || 
                trimmed.length() < 2 ||
                isSectionHeader(trimmed) ||
                isOtherSectionHeader(trimmed)) {
                continue;
            }
            
            // Skip if it looks like a sentence (has too many words)
            if (trimmed.split("\\s+").length > 5) {
                continue;
            }
            
            String lowerSkill = trimmed.toLowerCase();
            if (!addedSkills.contains(lowerSkill)) {
                skills.add(Map.of("name", trimmed));
                addedSkills.add(lowerSkill);
            }
        }
        
        return skills;
    }
    
    /**
     * Extract soft skills from text
     */
    private List<String> extractSoftSkills(String text) {
        List<String> softSkills = new ArrayList<>();
        Set<String> softSkillKeywords = new HashSet<>(Arrays.asList(
            "communication", "leadership", "teamwork", "problem solving", "critical thinking",
            "time management", "adaptability", "creativity", "collaboration", "interpersonal",
            "presentation", "negotiation", "conflict resolution", "decision making", "flexibility",
            "self-motivated", "detail-oriented", "analytical", "organizational", "multitasking"
        ));
        
        String lower = text.toLowerCase();
        for (String skill : softSkillKeywords) {
            if (lower.contains(skill)) {
                // Capitalize first letter
                softSkills.add(skill.substring(0, 1).toUpperCase() + skill.substring(1));
            }
        }
        
        return softSkills;
    }
    
    /**
     * Parse languages section
     */
    private List<Map<String, String>> parseLanguages(String text) {
        List<Map<String, String>> languages = new ArrayList<>();
        String section = extractSection(text, LANGUAGE_HEADERS);
        
        if (section == null || section.isEmpty()) {
            return languages;
        }
        
        String[] lines = section.split("[,\\n•\\-]+");
        
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isEmpty() || trimmed.length() > 50 || isSectionHeader(trimmed)) {
                continue;
            }
            
            Map<String, String> lang = new HashMap<>();
            
            // Check for proficiency indicators
            Pattern profPattern = Pattern.compile(
                "(\\w+)\\s*[-–:]?\\s*(native|fluent|proficient|intermediate|basic|beginner|advanced)?",
                Pattern.CASE_INSENSITIVE
            );
            Matcher matcher = profPattern.matcher(trimmed);
            if (matcher.find()) {
                lang.put("name", matcher.group(1).trim());
                if (matcher.group(2) != null) {
                    lang.put("proficiency", matcher.group(2).trim());
                } else {
                    lang.put("proficiency", "");
                }
                languages.add(lang);
            }
        }
        
        return languages;
    }
    
    /**
     * Parse hobbies section
     */
    private String parseHobbies(String text) {
        String section = extractSection(text, HOBBY_HEADERS);
        if (section != null && !section.isEmpty()) {
            return section.replaceAll("\\n+", ", ").replaceAll(",\\s*,", ",").trim();
        }
        return "";
    }

    /**
     * Parse projects section - improved parsing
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
        StringBuilder technologies = new StringBuilder();
        
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty()) continue;
            
            // Stop if we hit another section
            if (isOtherSectionHeader(line)) {
                break;
            }
            
            // Check if this looks like a project title
            if (looksLikeProjectTitle(line, i == 0)) {
                // Save previous project
                if (currentProject != null) {
                    currentProject.put("description", description.toString().trim());
                    if (technologies.length() > 0) {
                        currentProject.put("technologies", technologies.toString().trim());
                    }
                    projects.add(currentProject);
                }
                
                currentProject = new HashMap<>();
                currentProject.put("id", UUID.randomUUID().toString());
                currentProject.put("name", extractProjectName(line));
                currentProject.put("technologies", "");
                currentProject.put("link", extractProjectLink(line));
                
                description = new StringBuilder();
                technologies = new StringBuilder();
            } else if (currentProject != null) {
                String cleanLine = line.replaceAll("^[•\\-\\*▪◦→➢►]\\s*", "").trim();
                
                // Check if this line contains technologies
                if (cleanLine.toLowerCase().startsWith("tech") || 
                    cleanLine.toLowerCase().startsWith("technologies") ||
                    cleanLine.toLowerCase().startsWith("stack") ||
                    cleanLine.toLowerCase().startsWith("built with") ||
                    cleanLine.toLowerCase().startsWith("tools")) {
                    String tech = cleanLine.replaceAll("(?i)^(technologies?|tech stack|stack|built with|tools)[:\\s]*", "");
                    technologies.append(tech);
                } else if (!cleanLine.isEmpty()) {
                    description.append(cleanLine).append("\n");
                }
            }
        }
        
        // Add last project
        if (currentProject != null) {
            currentProject.put("description", description.toString().trim());
            if (technologies.length() > 0) {
                currentProject.put("technologies", technologies.toString().trim());
            }
            projects.add(currentProject);
        }
        
        return projects;
    }
    
    /**
     * Check if line looks like a project title
     */
    private boolean looksLikeProjectTitle(String line, boolean isFirst) {
        // First non-empty line in projects section is likely a title
        if (isFirst && line.length() < 100) {
            return true;
        }
        
        // Starts with bullet or number
        if (line.matches("^[•\\-\\*▪◦→➢►1-9][\\.\\)]?\\s+.*") && line.length() < 100) {
            return true;
        }
        
        // Contains project-like keywords
        if (line.toLowerCase().contains("project") && line.length() < 80) {
            return true;
        }
        
        // Short line that could be a title (less than 60 chars, starts with capital)
        if (line.length() < 60 && Character.isUpperCase(line.charAt(0)) && 
            !line.contains(":") && !line.startsWith("•") && !line.startsWith("-")) {
            return true;
        }
        
        return false;
    }
    
    /**
     * Extract project name from line
     */
    private String extractProjectName(String line) {
        String name = line
            .replaceAll("^[•\\-\\*▪◦→➢►1-9][\\.\\)]?\\s*", "")
            .replaceAll("\\s*[|–—-]\\s*.*$", "")
            .replaceAll("\\s*\\(.*\\)\\s*$", "")
            .replaceAll("https?://\\S+", "")
            .trim();
        return name;
    }
    
    /**
     * Extract project link from line
     */
    private String extractProjectLink(String line) {
        Pattern urlPattern = Pattern.compile("https?://[^\\s]+");
        Matcher matcher = urlPattern.matcher(line);
        if (matcher.find()) {
            return matcher.group();
        }
        return "";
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
