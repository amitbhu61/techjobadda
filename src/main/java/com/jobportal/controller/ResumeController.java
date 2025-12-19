package com.jobportal.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobportal.model.Resume;
import com.jobportal.model.User;
import com.jobportal.repository.ResumeRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.service.ResumePdfGeneratorService;
import com.jobportal.service.ResumeParserService;
import com.jobportal.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resume")
// @PreAuthorize("hasRole('USER') or hasRole('ADMIN')") // Temporarily disabled
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    @Autowired
    private ResumePdfGeneratorService pdfGeneratorService;
    
    @Autowired
    private ResumeParserService resumeParserService;
    
    @Autowired
    private ResumeRepository resumeRepository;
    
    @Autowired
    private UserRepository userRepository;

    @GetMapping("/test-auth")
    public ResponseEntity<?> testAuthentication(Authentication authentication) {
        try {
            if (authentication == null) {
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "No authentication configured - running in open mode",
                    "authenticated", false
                ));
            }
            
            String username = authentication.getName();
            User user = userRepository.findByUsername(username).orElse(null);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "username", username,
                "userExists", user != null,
                "authenticated", true,
                "message", "Authentication successful"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error checking authentication: " + e.getMessage()
            ));
        }
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveResume(@RequestBody Map<String, Object> resumeData, Authentication authentication) {
        try {
            // For now, use a default user if authentication is null
            String username = "guest";
            Long userId = 1L;
            
            if (authentication != null) {
                username = authentication.getName();
                User user = userRepository.findByUsername(username).orElseThrow();
                userId = user.getId();
            }
            
            Resume resume = new Resume();
            resume.setCandidateId(userId);
            resume.setUploadDate(java.time.LocalDate.now());
            
            // Convert the complex resume data to JSON string
            ObjectMapper objectMapper = new ObjectMapper();
            resume.setStructuredDataJson(objectMapper.writeValueAsString(resumeData));
            
            // Generate a summary from personal info
            @SuppressWarnings("unchecked")
            Map<String, Object> personalInfo = (Map<String, Object>) resumeData.get("personalInfo");
            if (personalInfo != null) {
                String fullName = (String) personalInfo.get("fullName");
                String profession = (String) personalInfo.get("profession");
                resume.setContentSummary(fullName + " - " + (profession != null ? profession : "Professional"));
            }
            
            Resume savedResume = resumeRepository.save(resume);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Resume saved successfully",
                "resume", savedResume
            ));
        } catch (Exception e) {
            System.err.println("Error saving resume: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error saving resume: " + e.getMessage()
            ));
        }
    }

    @PostMapping("/generate-pdf")
    public ResponseEntity<byte[]> generatePDF(@RequestBody Map<String, Object> resumeData, Authentication authentication) {
        try {
            String username = authentication != null ? authentication.getName() : "guest";

            // Generate PDF
            byte[] pdfBytes = pdfGeneratorService.generateResumePdfFromData(resumeData, username);

            // Get filename from personal info
            @SuppressWarnings("unchecked")
            Map<String, Object> personalInfo = (Map<String, Object>) resumeData.get("personalInfo");
            String fileName = "resume.pdf";
            if (personalInfo != null && personalInfo.get("fullName") != null) {
                String fullName = personalInfo.get("fullName").toString().trim();
                if (!fullName.isEmpty()) {
                    fileName = fullName.replaceAll("[^a-zA-Z0-9]", "_") + "_resume.pdf";
                }
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", fileName);
            headers.setContentLength(pdfBytes.length);

            return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);

        } catch (Exception e) {
            System.err.println("PDF generation error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(null);
        }
    }

    @GetMapping("/user-resumes")
    public ResponseEntity<?> getUserResumes(Authentication authentication) {
        try {
            String username = authentication.getName();
            var resumes = resumeService.getUserResumes(username);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "resumes", resumes
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error fetching resumes: " + e.getMessage()
            ));
        }
    }

    /**
     * Import resume from PDF, DOC, or DOCX file
     * Parses the document and returns structured resume data
     */
    @PostMapping("/import")
    public ResponseEntity<?> importResume(@RequestParam("file") MultipartFile file) {
        try {
            // Validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Please upload a file"
                ));
            }
            
            String fileName = file.getOriginalFilename();
            if (fileName == null) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Invalid file name"
                ));
            }
            
            // Check file extension
            String extension = fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
            if (!extension.equals("pdf") && !extension.equals("doc") && !extension.equals("docx")) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Unsupported file format. Please upload PDF, DOC, or DOCX files."
                ));
            }
            
            // Check file size (max 10MB)
            if (file.getSize() > 10 * 1024 * 1024) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "File size exceeds 10MB limit"
                ));
            }
            
            // Parse the resume
            Map<String, Object> resumeData = resumeParserService.parseResume(file);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Resume imported successfully",
                "resumeData", resumeData
            ));
            
        } catch (Exception e) {
            System.err.println("Error importing resume: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error importing resume: " + e.getMessage()
            ));
        }
    }

    // Legacy endpoints for backward compatibility
    @PostMapping
    public ResponseEntity<Resume> createResume(@RequestBody Resume resume) {
        return ResponseEntity.ok(resumeService.saveOrUpdateStructuredResume(resume));
    }

    @GetMapping("/{candidateId}")
    public ResponseEntity<Resume> getResumeByCandidateId(@PathVariable Long candidateId) {
        return ResponseEntity.ok(resumeService.getStructuredResume(candidateId));
    }

    @PutMapping("/{candidateId}")
    public ResponseEntity<Resume> updateResume(@PathVariable Long candidateId, @RequestBody Resume resume) {
        return ResponseEntity.ok(resumeService.saveOrUpdateStructuredResume(resume));
    }

    @DeleteMapping("/{candidateId}")
    public ResponseEntity<?> deleteResume(@PathVariable Long candidateId) {
        resumeService.deleteResume(candidateId);
        return ResponseEntity.ok("Resume deleted");
    }

    @GetMapping
    public ResponseEntity<List<Resume>> getAllResumes() {
        return ResponseEntity.ok(resumeService.getAllResumes());
    }
}