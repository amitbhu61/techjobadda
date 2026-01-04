package com.jobportal.controller;

import com.jobportal.model.JobPosting;
import com.jobportal.model.User;
import com.jobportal.service.JobPostingService;
import com.jobportal.service.AIJobService;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
// @PreAuthorize("hasRole('ADMIN')") // Temporarily disabled
public class AdminController {

    @Autowired
    private JobPostingService jobPostingService;

    @Autowired
    private AIJobService aiJobService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/jobs")
    public ResponseEntity<?> createJob(@RequestBody JobPosting jobPosting) {
        try {
            JobPosting savedJob = jobPostingService.createJob(jobPosting);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Job posted successfully",
                "job", savedJob
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error creating job: " + e.getMessage()
            ));
        }
    }

    @PutMapping("/jobs/{id}")
    public ResponseEntity<?> updateJob(@PathVariable Long id, @RequestBody JobPosting jobPosting) {
        try {
            jobPosting.setId(id);
            JobPosting updatedJob = jobPostingService.updateJob(jobPosting);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Job updated successfully",
                "job", updatedJob
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error updating job: " + e.getMessage()
            ));
        }
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable Long id) {
        try {
            jobPostingService.deleteJob(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Job deleted successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error deleting job: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<JobPosting>> getAllJobsForAdmin() {
        List<JobPosting> jobs = jobPostingService.getAllJobs();
        return ResponseEntity.ok(jobs);
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getAdminStats() {
        try {
            Map<String, Object> stats = jobPostingService.getJobStats();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error fetching stats: " + e.getMessage()
            ));
        }
    }

    // AI-powered job processing endpoints
    @PostMapping("/jobs/ai-process")
    public ResponseEntity<?> processJobFromUrl(@RequestBody Map<String, String> request) {
        try {
            String jobUrl = request.get("url");
            if (jobUrl == null || jobUrl.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Job URL is required"
                ));
            }

            Map<String, Object> result = aiJobService.processJobFromUrl(jobUrl.trim());
            
            if ((Boolean) result.get("success")) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.badRequest().body(result);
            }
        } catch (Exception e) {
            String errorMessage = e.getMessage();
            
            // Handle specific error types with user-friendly messages
            if (errorMessage.contains("Rate limit") || errorMessage.contains("Too Many Requests")) {
                return ResponseEntity.status(429).body(Map.of(
                    "success", false,
                    "message", "AI service is currently busy. Please wait a moment and try again.",
                    "error", "rate_limit_exceeded"
                ));
            } else if (errorMessage.contains("Job posting not found") || errorMessage.contains("not found")) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Job posting not found. Please verify the URL is correct and the job is still active.",
                    "error", "job_not_found"
                ));
            } else if (errorMessage.contains("Insufficient job content")) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "The URL does not contain enough job content to process. Please check the URL.",
                    "error", "insufficient_content"
                ));
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Error processing job from URL: " + errorMessage,
                    "error", "processing_error"
                ));
            }
        }
    }

    @PostMapping("/jobs/ai-preview")
    public ResponseEntity<?> previewJobFromUrl(@RequestBody Map<String, String> request) {
        try {
            String jobUrl = request.get("url");
            if (jobUrl == null || jobUrl.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Job URL is required"
                ));
            }

            Map<String, Object> result = aiJobService.previewJobFromUrl(jobUrl.trim());
            
            if ((Boolean) result.get("success")) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.badRequest().body(result);
            }
        } catch (Exception e) {
            String errorMessage = e.getMessage();
            
            // Handle specific error types with user-friendly messages
            if (errorMessage.contains("Rate limit") || errorMessage.contains("Too Many Requests")) {
                return ResponseEntity.status(429).body(Map.of(
                    "success", false,
                    "message", "AI service is currently busy. Please wait a moment and try again.",
                    "error", "rate_limit_exceeded"
                ));
            } else if (errorMessage.contains("Job posting not found") || errorMessage.contains("not found")) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Job posting not found. Please verify the URL is correct and the job is still active.",
                    "error", "job_not_found"
                ));
            } else if (errorMessage.contains("Insufficient job content")) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "The URL does not contain enough job content to process. Please check the URL.",
                    "error", "insufficient_content"
                ));
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Error generating job preview: " + errorMessage,
                    "error", "processing_error"
                ));
            }
        }
    }

    @PostMapping("/jobs/ai-content")
    public ResponseEntity<?> processJobFromContent(@RequestBody Map<String, String> request) {
        try {
            String content = request.get("content");
            String applyUrl = request.get("applyUrl");
            String companyName = request.get("company");
            
            if (content == null || content.trim().length() < 50) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Please provide job content (minimum 50 characters)"
                ));
            }

            Map<String, Object> result = aiJobService.processJobFromContent(
                content.trim(), 
                companyName != null ? companyName.trim() : "",
                applyUrl != null ? applyUrl.trim() : ""
            );
            
            if ((Boolean) result.get("success")) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.badRequest().body(result);
            }
        } catch (Exception e) {
            String errorMessage = e.getMessage();
            
            if (errorMessage.contains("Rate limit") || errorMessage.contains("Too Many Requests") || errorMessage.contains("RATE_LIMIT")) {
                return ResponseEntity.status(429).body(Map.of(
                    "success", false,
                    "message", "AI service is currently busy. Please wait a moment and try again.",
                    "error", "rate_limit_exceeded"
                ));
            } else {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Error processing job content: " + errorMessage,
                    "error", "processing_error"
                ));
            }
        }
    }

    @PostMapping("/jobs/test-scraping")
    public ResponseEntity<?> testScraping(@RequestBody Map<String, String> request) {
        try {
            String jobUrl = request.get("url");
            if (jobUrl == null || jobUrl.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Job URL is required"
                ));
            }

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Test endpoint working. Use /jobs/ai-preview for full AI processing",
                "testUrl", jobUrl,
                "timestamp", System.currentTimeMillis()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error in test endpoint: " + e.getMessage()
            ));
        }
    }

    // User Management Endpoints
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userRepository.findAll();
            List<Map<String, Object>> userList = users.stream().map(user -> {
                Map<String, Object> userMap = new HashMap<>();
                userMap.put("id", user.getId());
                userMap.put("username", user.getUsername());
                userMap.put("email", user.getEmail());
                userMap.put("roles", user.getRoles().stream()
                    .map(role -> role.getName())
                    .collect(Collectors.toList()));
                return userMap;
            }).collect(Collectors.toList());
            
            return ResponseEntity.ok(userList);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error fetching users: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/users/stats")
    public ResponseEntity<?> getUserStats() {
        try {
            long totalUsers = userRepository.count();
            List<User> users = userRepository.findAll();
            long adminCount = users.stream()
                .filter(u -> u.getRoles().stream().anyMatch(r -> r.getName().equals("ADMIN")))
                .count();
            long regularUsers = totalUsers - adminCount;
            
            return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "adminCount", adminCount,
                "regularUsers", regularUsers
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error fetching user stats: " + e.getMessage()
            ));
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            if (!userRepository.existsById(id)) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "User not found"
                ));
            }
            userRepository.deleteById(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User deleted successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error deleting user: " + e.getMessage()
            ));
        }
    }
}
