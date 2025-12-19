package com.jobportal.service;

import com.jobportal.model.JobPosting;
import com.jobportal.repository.JobPostingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class JobPostingService {
    @Autowired 
    private JobPostingRepository jobPostingRepository;

    public JobPosting createJobPosting(JobPosting job) {
        job.setPostedDate(java.time.LocalDate.now());
        return jobPostingRepository.save(job);
    }

    // Admin method for creating jobs
    public JobPosting createJob(JobPosting job) {
        return createJobPosting(job);
    }

    public List<JobPosting> getAllJobs() {
        return jobPostingRepository.findAll();
    }

    public JobPosting getJobById(Long id) {
        return jobPostingRepository.findById(id).orElseThrow();
    }

    public JobPosting updateJob(Long id, JobPosting updatedJob) {
        JobPosting job = getJobById(id);
        job.setTitle(updatedJob.getTitle());
        job.setDescription(updatedJob.getDescription());
        job.setCompany(updatedJob.getCompany());
        job.setLocation(updatedJob.getLocation());
        job.setSalary(updatedJob.getSalary());
        return jobPostingRepository.save(job);
    }

    // Admin method for updating jobs
    public JobPosting updateJob(JobPosting jobPosting) {
        return jobPostingRepository.save(jobPosting);
    }

    public void deleteJob(Long id) {
        jobPostingRepository.deleteById(id);
    }

    // Search and filtering methods
    public List<JobPosting> searchJobs(String search, String location, String company, 
                                     String jobType, String salaryRange, String sortBy, 
                                     Integer page, Integer limit) {
        
        // Convert jobType string to enum
        JobPosting.JobType jobTypeEnum = null;
        if (jobType != null && !jobType.isEmpty()) {
            try {
                jobTypeEnum = JobPosting.JobType.valueOf(jobType.toUpperCase());
            } catch (IllegalArgumentException e) {
                // Invalid job type, ignore
            }
        }
        
        // Get filtered jobs
        List<JobPosting> jobs = jobPostingRepository.findJobsWithFilters(
            (search != null && !search.trim().isEmpty()) ? search.trim() : null,
            (location != null && !location.trim().isEmpty()) ? location.trim() : null,
            (company != null && !company.trim().isEmpty()) ? company.trim() : null,
            jobTypeEnum
        );
        
        // Apply salary filtering
        if (salaryRange != null && !salaryRange.isEmpty()) {
            jobs = filterBySalaryRange(jobs, salaryRange);
        }
        
        // Apply sorting
        jobs = applySorting(jobs, sortBy);
        
        // Apply pagination
        if (page != null && limit != null && page > 0 && limit > 0) {
            int startIndex = (page - 1) * limit;
            int endIndex = Math.min(startIndex + limit, jobs.size());
            if (startIndex < jobs.size()) {
                jobs = jobs.subList(startIndex, endIndex);
            } else {
                jobs = new ArrayList<>();
            }
        }
        
        return jobs;
    }
    
    private List<JobPosting> filterBySalaryRange(List<JobPosting> jobs, String salaryRange) {
        return jobs.stream().filter(job -> {
            if (job.getSalary() == null || job.getSalary().isEmpty()) {
                return false;
            }
            
            try {
                // Extract numeric values from salary string (e.g., "$50,000 - $75,000")
                String salaryStr = job.getSalary().replaceAll("[^0-9,-]", "");
                String[] parts = salaryStr.split("-");
                
                int jobMinSalary = 0;
                int jobMaxSalary = 0;
                
                if (parts.length >= 1) {
                    jobMinSalary = Integer.parseInt(parts[0].replace(",", "").trim());
                }
                if (parts.length >= 2) {
                    jobMaxSalary = Integer.parseInt(parts[1].replace(",", "").trim());
                } else {
                    jobMaxSalary = jobMinSalary;
                }
                
                // Compare with filter range
                switch (salaryRange) {
                    case "0-50000":
                        return jobMaxSalary <= 50000;
                    case "50000-75000":
                        return jobMinSalary >= 50000 && jobMaxSalary <= 75000;
                    case "75000-100000":
                        return jobMinSalary >= 75000 && jobMaxSalary <= 100000;
                    case "100000-150000":
                        return jobMinSalary >= 100000 && jobMaxSalary <= 150000;
                    case "150000+":
                        return jobMinSalary >= 150000;
                    default:
                        return true;
                }
            } catch (NumberFormatException e) {
                return true; // Include jobs with unparseable salaries
            }
        }).collect(Collectors.toList());
    }
    
    private List<JobPosting> applySorting(List<JobPosting> jobs, String sortBy) {
        if (sortBy == null || sortBy.isEmpty()) {
            sortBy = "newest";
        }
        
        Comparator<JobPosting> comparator;
        
        switch (sortBy.toLowerCase()) {
            case "oldest":
                comparator = Comparator.comparing(JobPosting::getPostedDate, 
                    Comparator.nullsLast(Comparator.naturalOrder()));
                break;
            case "company":
                comparator = Comparator.comparing(JobPosting::getCompany,
                    Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));
                break;
            case "title":
                comparator = Comparator.comparing(JobPosting::getTitle,
                    Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));
                break;
            case "salary":
                comparator = (j1, j2) -> {
                    Integer sal1 = extractMaxSalary(j1.getSalary());
                    Integer sal2 = extractMaxSalary(j2.getSalary());
                    return sal2.compareTo(sal1); // Descending order (high to low)
                };
                break;
            case "newest":
            default:
                comparator = Comparator.comparing(JobPosting::getPostedDate,
                    Comparator.nullsLast(Comparator.reverseOrder()));
                break;
        }
        
        return jobs.stream()
                   .sorted(comparator)
                   .collect(Collectors.toList());
    }
    
    private Integer extractMaxSalary(String salaryStr) {
        if (salaryStr == null || salaryStr.isEmpty()) {
            return 0;
        }
        
        try {
            // Extract numeric values from salary string
            String cleanSalary = salaryStr.replaceAll("[^0-9,-]", "");
            String[] parts = cleanSalary.split("-");
            
            if (parts.length >= 2) {
                return Integer.parseInt(parts[1].replace(",", "").trim());
            } else if (parts.length == 1) {
                return Integer.parseInt(parts[0].replace(",", "").trim());
            }
        } catch (NumberFormatException e) {
            // If parsing fails, return 0
        }
        
        return 0;
    }

    // Admin stats method
    public Map<String, Object> getJobStats() {
        Map<String, Object> stats = new HashMap<>();
        long totalJobs = jobPostingRepository.count();
        
        stats.put("totalJobs", totalJobs);
        stats.put("companiesHiring", jobPostingRepository.countDistinctCompanies());
        stats.put("applicationsToday", 0); // This would come from applications table
        
        return stats;
    }
}