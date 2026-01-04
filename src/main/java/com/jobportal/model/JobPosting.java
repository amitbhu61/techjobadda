package com.jobportal.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "job_postings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobPosting {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String company;

    private String location;
    private String salary;

    @Column(columnDefinition = "TEXT")
    private String requirements;

    @Enumerated(EnumType.STRING)
    @Column(name = "job_type")
    @Builder.Default
    private JobType jobType = JobType.FULL_TIME;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate postedDate;

    @Column(name = "recruiter_id")
    private Long recruiterId;

    // Referral-specific fields
    @Column(name = "is_referral_job")
    @Builder.Default
    private Boolean isReferralJob = false;

    @Column(name = "min_experience")
    private Integer minExperience;

    @ElementCollection
    @CollectionTable(name = "job_required_skills", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "skill")
    private List<String> requiredSkills;

    @Column(name = "referrer_id")
    private Long referrerId;

    @Column(name = "apply_url", length = 1000)
    private String applyUrl;

    @Column(name = "source_url", length = 1000)
    private String sourceUrl;

    public enum JobType {
        FULL_TIME,
        PART_TIME,
        CONTRACT,
        INTERN,
        REFERRAL
    }
}