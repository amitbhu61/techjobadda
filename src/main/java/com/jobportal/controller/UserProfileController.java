package com.jobportal.controller;

import com.jobportal.model.*;
import com.jobportal.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/user/profile")
public class UserProfileController {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private JobApplicationRepository jobApplicationRepository;
    
    @Autowired
    private SavedJobRepository savedJobRepository;
    
    @Autowired
    private ReferralRequestRepository referralRequestRepository;
    
    @Autowired
    private CandidateRepository candidateRepository;
    
    @Autowired
    private JobPostingRepository jobPostingRepository;

    /**
     * Get user profile with all activity data
     */
    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserProfile(@PathVariable Long userId) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Get job applications
            List<JobApplication> applications = jobApplicationRepository.findByUserIdOrderByAppliedAtDesc(userId);
            
            // Get saved jobs
            List<SavedJob> savedJobs = savedJobRepository.findByUserIdOrderBySavedAtDesc(userId);
            
            // Get referral requests sent by this user's email
            List<ReferralRequest> referralRequests = referralRequestRepository.findAllByOrderByCreatedAtDesc()
                    .stream()
                    .filter(req -> req.getCandidate() != null && 
                                 user.getEmail().equals(req.getCandidate().getEmail()))
                    .collect(Collectors.toList());

            // Build response
            Map<String, Object> profileData = new HashMap<>();
            profileData.put("user", Map.of(
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "displayName", user.getDisplayName() != null ? user.getDisplayName() : user.getUsername(),
                "roles", user.getRoles()
            ));
            
            profileData.put("statistics", Map.of(
                "totalApplications", applications.size(),
                "totalSavedJobs", savedJobs.size(),
                "totalReferralRequests", referralRequests.size()
            ));
            
            profileData.put("jobApplications", applications.stream()
                    .map(app -> Map.of(
                        "id", app.getId(),
                        "job", Map.of(
                            "id", app.getJob().getId(),
                            "title", app.getJob().getTitle(),
                            "company", app.getJob().getCompany(),
                            "location", app.getJob().getLocation()
                        ),
                        "status", app.getStatus().toString(),
                        "appliedAt", app.getAppliedAt().toString()
                    ))
                    .collect(Collectors.toList())
            );
            
            profileData.put("savedJobs", savedJobs.stream()
                    .map(saved -> Map.of(
                        "id", saved.getId(),
                        "job", Map.of(
                            "id", saved.getJob().getId(),
                            "title", saved.getJob().getTitle(),
                            "company", saved.getJob().getCompany(),
                            "location", saved.getJob().getLocation(),
                            "salary", saved.getJob().getSalary() != null ? saved.getJob().getSalary() : "Not specified"
                        ),
                        "savedAt", saved.getSavedAt().toString(),
                        "notes", saved.getNotes() != null ? saved.getNotes() : ""
                    ))
                    .collect(Collectors.toList())
            );
            
            profileData.put("referralRequests", referralRequests.stream()
                    .map(req -> Map.of(
                        "id", req.getId(),
                        "job", Map.of(
                            "id", req.getJob().getId(),
                            "title", req.getJob().getTitle(),
                            "company", req.getJob().getCompany()
                        ),
                        "status", req.getStatus().toString(),
                        "createdAt", req.getCreatedAt().toString(),
                        "eligibilityMessage", req.getEligibilityMessage() != null ? req.getEligibilityMessage() : ""
                    ))
                    .collect(Collectors.toList())
            );

            return ResponseEntity.ok(profileData);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Save a job for later
     */
    @PostMapping("/save-job")
    @Transactional
    public ResponseEntity<?> saveJob(@RequestBody Map<String, Object> request) {
        try {
            Long userId = Long.parseLong(request.get("userId").toString());
            Long jobId = Long.parseLong(request.get("jobId").toString());
            String notes = request.get("notes") != null ? request.get("notes").toString() : null;

            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            // Check if already saved
            if (savedJobRepository.findByUserIdAndJobId(userId, jobId).isPresent()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Job already saved"));
            }
            
            // Fetch the actual JobPosting from database
            JobPosting job = jobPostingRepository.findById(jobId)
                    .orElseThrow(() -> new RuntimeException("Job not found"));

            SavedJob savedJob = SavedJob.builder()
                    .user(user)
                    .job(job)
                    .notes(notes)
                    .build();
            
            savedJobRepository.save(savedJob);
            
            return ResponseEntity.ok(Map.of("success", true, "message", "Job saved successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Remove a saved job
     */
    @DeleteMapping("/save-job/{userId}/{jobId}")
    @Transactional
    public ResponseEntity<?> removeSavedJob(@PathVariable Long userId, @PathVariable Long jobId) {
        try {
            savedJobRepository.deleteByUserIdAndJobId(userId, jobId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Job removed from saved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Update user display name
     */
    @PutMapping("/update-name/{userId}")
    public ResponseEntity<?> updateDisplayName(@PathVariable Long userId, @RequestBody Map<String, String> request) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            String displayName = request.get("displayName");
            if (displayName != null && !displayName.trim().isEmpty()) {
                user.setDisplayName(displayName.trim());
                userRepository.save(user);
                
                return ResponseEntity.ok(Map.of(
                    "success", true, 
                    "message", "Display name updated",
                    "displayName", user.getDisplayName()
                ));
            } else {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Display name cannot be empty"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
