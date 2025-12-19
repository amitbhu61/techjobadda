package com.jobportal.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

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

    @Column(length = 5000)
    private String description;

    @Column(nullable = false)
    private String company;

    private String location;
    private String salary;

    @Column(length = 5000)
    private String requirements;

    @Enumerated(EnumType.STRING)
    @Column(name = "job_type")
    @Builder.Default
    private JobType jobType = JobType.FULL_TIME;

    private LocalDate postedDate;

    @Column(name = "recruiter_id")
    private Long recruiterId;

    public enum JobType {
        FULL_TIME,
        PART_TIME,
        CONTRACT,
        INTERN
    }
}