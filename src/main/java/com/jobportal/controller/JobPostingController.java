package com.jobportal.controller;

import com.jobportal.model.JobPosting;
import com.jobportal.service.JobPostingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobPostingController {

    @Autowired
    private JobPostingService jobPostingService;

    @PostMapping
    public ResponseEntity<JobPosting> createJob(@RequestBody JobPosting jobPosting) {
        return ResponseEntity.ok(jobPostingService.createJobPosting(jobPosting));
    }

    @GetMapping
    public ResponseEntity<List<JobPosting>> getAllJobs(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String company,
            @RequestParam(required = false) String jobType,
            @RequestParam(required = false) String salaryRange,
            @RequestParam(required = false, defaultValue = "newest") String sortBy,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer limit) {
        
        // If no search parameters are provided, return all jobs with default sorting
        if ((search == null || search.trim().isEmpty()) &&
            (location == null || location.trim().isEmpty()) &&
            (company == null || company.trim().isEmpty()) &&
            (jobType == null || jobType.trim().isEmpty()) &&
            (salaryRange == null || salaryRange.trim().isEmpty()) &&
            page == null && limit == null &&
            "newest".equals(sortBy)) {
            
            // Apply default sorting (newest first)
            return ResponseEntity.ok(jobPostingService.searchJobs(null, null, null, null, null, "newest", null, null));
        }
        
        // Use search method with filters
        List<JobPosting> jobs = jobPostingService.searchJobs(
            search, location, company, jobType, salaryRange, sortBy, page, limit
        );
        
        return ResponseEntity.ok(jobs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobPosting> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobPostingService.getJobById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobPosting> updateJob(@PathVariable Long id, @RequestBody JobPosting jobPosting) {
        return ResponseEntity.ok(jobPostingService.updateJob(id, jobPosting));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable Long id) {
        jobPostingService.deleteJob(id);
        return ResponseEntity.ok("Job deleted");
    }
}