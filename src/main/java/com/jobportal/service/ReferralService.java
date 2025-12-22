package com.jobportal.service;

import com.jobportal.model.Candidate;
import com.jobportal.model.JobPosting;
import com.jobportal.model.ReferralRequest;
import com.jobportal.repository.CandidateRepository;
import com.jobportal.repository.JobPostingRepository;
import com.jobportal.repository.ReferralRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReferralService {

    @Autowired
    private ReferralRequestRepository referralRequestRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private JobPostingRepository jobPostingRepository;

    @Autowired
    private EligibilityService eligibilityService;

    /**
     * Get all referral jobs
     */
    public List<JobPosting> getReferralJobs() {
        return jobPostingRepository.findByIsReferralJobTrue();
    }

    /**
     * Submit a referral request
     */
    @Transactional
    public ReferralRequestResult submitReferralRequest(Long jobId, Candidate candidateData) {
        // Find the job
        JobPosting job = jobPostingRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + jobId));

        if (!Boolean.TRUE.equals(job.getIsReferralJob())) {
            throw new RuntimeException("This job does not accept referral requests");
        }

        // Find or create candidate
        Candidate candidate = candidateRepository.findByEmail(candidateData.getEmail())
                .orElse(null);

        if (candidate == null) {
            candidate = Candidate.builder()
                    .name(candidateData.getName())
                    .email(candidateData.getEmail())
                    .phone(candidateData.getPhone())
                    .resumeUrl(candidateData.getResumeUrl())
                    .skills(candidateData.getSkills())
                    .experienceYears(candidateData.getExperienceYears())
                    .linkedinUrl(candidateData.getLinkedinUrl())
                    .build();
            candidate = candidateRepository.save(candidate);
        } else {
            // Update existing candidate info
            candidate.setName(candidateData.getName());
            candidate.setPhone(candidateData.getPhone());
            candidate.setResumeUrl(candidateData.getResumeUrl());
            candidate.setSkills(candidateData.getSkills());
            candidate.setExperienceYears(candidateData.getExperienceYears());
            candidate.setLinkedinUrl(candidateData.getLinkedinUrl());
            candidate = candidateRepository.save(candidate);
        }

        // Check if already applied
        if (referralRequestRepository.existsByJobIdAndCandidateId(jobId, candidate.getId())) {
            throw new RuntimeException("You have already submitted a referral request for this job");
        }

        // Check eligibility
        EligibilityService.EligibilityResult eligibility = eligibilityService.checkEligibility(candidate, job);

        // Create referral request
        ReferralRequest request = ReferralRequest.builder()
                .job(job)
                .candidate(candidate)
                .status(eligibility.isEligible() ? 
                        ReferralRequest.ReferralStatus.ELIGIBLE : 
                        ReferralRequest.ReferralStatus.INELIGIBLE)
                .eligibilityMessage(eligibility.getFormattedMessage())
                .createdAt(LocalDateTime.now())
                .build();

        ReferralRequest savedRequest = referralRequestRepository.save(request);

        return new ReferralRequestResult(
                savedRequest.getId(),
                eligibility.isEligible(),
                eligibility.getFormattedMessage(),
                savedRequest.getStatus().name()
        );
    }

    /**
     * Get all referral requests (for admin)
     */
    public List<ReferralRequest> getAllReferralRequests() {
        return referralRequestRepository.findAllByOrderByCreatedAtDesc();
    }

    /**
     * Get referral requests by status
     */
    public List<ReferralRequest> getReferralRequestsByStatus(ReferralRequest.ReferralStatus status) {
        return referralRequestRepository.findByStatus(status);
    }

    /**
     * Approve or reject a referral request
     */
    @Transactional
    public ReferralRequest updateReferralStatus(Long requestId, ReferralRequest.ReferralStatus newStatus) {
        ReferralRequest request = referralRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Referral request not found with id: " + requestId));

        request.setStatus(newStatus);
        request.setUpdatedAt(LocalDateTime.now());

        return referralRequestRepository.save(request);
    }

    /**
     * Get referral requests for a specific candidate
     */
    public List<ReferralRequest> getCandidateReferralRequests(Long candidateId) {
        return referralRequestRepository.findByCandidateId(candidateId);
    }

    public record ReferralRequestResult(
            Long requestId,
            boolean isEligible,
            String message,
            String status
    ) {}
}
