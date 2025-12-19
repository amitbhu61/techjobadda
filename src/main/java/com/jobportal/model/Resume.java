// Resume.java
package com.jobportal.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "resumes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Resume {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long candidateId;
    private String filePath;
    private String contentSummary;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String structuredDataJson;

    private LocalDate uploadDate;

    // Optional fields for better preview and PDF content
    private String hobbies;
}
