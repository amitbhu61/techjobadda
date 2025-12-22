package com.jobportal.service;

import com.jobportal.model.Candidate;
import com.jobportal.model.JobPosting;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class EligibilityService {

    /**
     * Check if a candidate is eligible for a referral job based on experience and skills
     */
    public EligibilityResult checkEligibility(Candidate candidate, JobPosting job) {
        List<String> reasons = new ArrayList<>();
        boolean isEligible = true;

        // Check experience requirement
        if (job.getMinExperience() != null && job.getMinExperience() > 0) {
            if (candidate.getExperienceYears() == null || 
                candidate.getExperienceYears() < job.getMinExperience()) {
                isEligible = false;
                reasons.add(String.format("Minimum %d years of experience required. You have %d years.",
                        job.getMinExperience(),
                        candidate.getExperienceYears() != null ? candidate.getExperienceYears() : 0));
            }
        }

        // Check skills requirement
        if (job.getRequiredSkills() != null && !job.getRequiredSkills().isEmpty()) {
            List<String> candidateSkills = candidate.getSkills() != null ? 
                    candidate.getSkills().stream()
                            .map(String::toLowerCase)
                            .toList() : 
                    List.of();

            List<String> missingSkills = new ArrayList<>();
            int matchedSkills = 0;

            for (String requiredSkill : job.getRequiredSkills()) {
                String normalizedRequired = requiredSkill.toLowerCase().trim();
                boolean found = candidateSkills.stream()
                        .anyMatch(skill -> skill.contains(normalizedRequired) || 
                                          normalizedRequired.contains(skill));
                if (found) {
                    matchedSkills++;
                } else {
                    missingSkills.add(requiredSkill);
                }
            }

            // Require at least 60% skill match
            double matchPercentage = (double) matchedSkills / job.getRequiredSkills().size() * 100;
            if (matchPercentage < 60) {
                isEligible = false;
                reasons.add(String.format("Only %.0f%% skill match (60%% required). Missing: %s",
                        matchPercentage,
                        String.join(", ", missingSkills)));
            }
        }

        // Check if resume is provided
        if (candidate.getResumeUrl() == null || candidate.getResumeUrl().isEmpty()) {
            reasons.add("Resume is recommended for referral requests.");
        }

        return new EligibilityResult(isEligible, reasons);
    }

    public record EligibilityResult(boolean isEligible, List<String> messages) {
        public String getFormattedMessage() {
            if (isEligible) {
                return messages.isEmpty() ? 
                        "You are eligible for this referral!" : 
                        "You are eligible! Notes: " + String.join("; ", messages);
            }
            return "Not eligible: " + String.join("; ", messages);
        }
    }
}
