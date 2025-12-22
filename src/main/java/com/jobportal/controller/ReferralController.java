package com.jobportal.controller;

import com.jobportal.model.Candidate;
import com.jobportal.model.JobPosting;
import com.jobportal.model.ReferralRequest;
import com.jobportal.service.ReferralService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ReferralController {

    @Autowired
    private ReferralService referralService;

    /**
     * Get all referral jobs
     */
    @GetMapping("/jobs/referral")
    public ResponseEntity<List<JobPosting>> getReferralJobs() {
        return ResponseEntity.ok(referralService.getReferralJobs());
    }

    /**
     * Submit a referral request
     */
    @PostMapping("/referral/request")
    public ResponseEntity<?> submitReferralRequest(@RequestBody ReferralRequestDTO requestDTO) {
        try {
            Candidate candidateData = Candidate.builder()
                    .name(requestDTO.name())
                    .email(requestDTO.email())
                    .phone(requestDTO.phone())
                    .resumeUrl(requestDTO.resumeUrl())
                    .skills(requestDTO.skills())
                    .experienceYears(requestDTO.experienceYears())
                    .linkedinUrl(requestDTO.linkedinUrl())
                    .build();

            ReferralService.ReferralRequestResult result = 
                    referralService.submitReferralRequest(requestDTO.jobId(), candidateData);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "requestId", result.requestId(),
                    "isEligible", result.isEligible(),
                    "message", result.message(),
                    "status", result.status()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", e.getMessage()
            ));
        }
    }

    /**
     * Get all referral requests (admin)
     */
    @GetMapping("/admin/referral/requests")
    public ResponseEntity<List<ReferralRequest>> getAllReferralRequests() {
        return ResponseEntity.ok(referralService.getAllReferralRequests());
    }

    /**
     * Get referral requests by status (admin)
     */
    @GetMapping("/admin/referral/requests/status/{status}")
    public ResponseEntity<List<ReferralRequest>> getReferralRequestsByStatus(
            @PathVariable String status) {
        ReferralRequest.ReferralStatus referralStatus = 
                ReferralRequest.ReferralStatus.valueOf(status.toUpperCase());
        return ResponseEntity.ok(referralService.getReferralRequestsByStatus(referralStatus));
    }

    /**
     * Approve or reject a referral request (admin)
     */
    @PutMapping("/admin/referral/requests/{id}/status")
    public ResponseEntity<?> updateReferralStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        try {
            String status = body.get("status");
            ReferralRequest.ReferralStatus newStatus = 
                    ReferralRequest.ReferralStatus.valueOf(status.toUpperCase());
            ReferralRequest updated = referralService.updateReferralStatus(id, newStatus);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Status updated to " + newStatus,
                    "request", updated
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", e.getMessage()
            ));
        }
    }

    /**
     * DTO for referral request submission
     */
    public record ReferralRequestDTO(
            Long jobId,
            String name,
            String email,
            String phone,
            String resumeUrl,
            List<String> skills,
            Integer experienceYears,
            String linkedinUrl
    ) {}
}
