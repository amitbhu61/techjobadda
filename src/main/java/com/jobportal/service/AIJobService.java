package com.jobportal.service;

import com.jobportal.model.JobPosting;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AIJobService {

    @Autowired
    private WebScrapingService webScrapingService;

    @Autowired
    private AIJobProcessingService aiJobProcessingService;

    @Autowired
    private MockAIJobProcessingService mockAIJobProcessingService;

    @Autowired
    private JobPostingService jobPostingService;

    @Value("${app.demo-mode:true}")
    private boolean demoMode;

    public Map<String, Object> processJobFromUrl(String jobUrl) {
        try {
            // Step 1: Scrape job details from the URL
            Map<String, String> scrapedData = webScrapingService.scrapeJobDetails(jobUrl);
            
            // Step 2: Process with AI (real or mock based on demo mode)
            Map<String, String> aiProcessedData;
            String processingMode;
            
            if (demoMode) {
                aiProcessedData = mockAIJobProcessingService.generateMockJobContent(
                    scrapedData.get("content"),
                    scrapedData.get("companyName"),
                    jobUrl
                );
                processingMode = "Demo Mode (Mock AI Processing)";
            } else {
                aiProcessedData = aiJobProcessingService.rewriteJobContent(
                    scrapedData.get("content"),
                    scrapedData.get("companyName"),
                    jobUrl
                );
                processingMode = "Production Mode (OpenAI API)";
            }
            
            // Step 3: Create JobPosting object
            JobPosting jobPosting = createJobPostingFromAIData(aiProcessedData, scrapedData);
            
            // Step 4: Save the job posting
            JobPosting savedJob = jobPostingService.createJob(jobPosting);
            
            return Map.of(
                "success", true,
                "message", "Job processed and posted successfully using AI",
                "job", savedJob,
                "originalUrl", jobUrl,
                "processingMode", processingMode,
                "processingDetails", Map.of(
                    "scrapedCompany", scrapedData.get("companyName"),
                    "aiRewrittenTitle", aiProcessedData.get("title"),
                    "contentLength", aiProcessedData.get("description").length(),
                    "demoMode", demoMode
                )
            );
            
        } catch (Exception e) {
            return Map.of(
                "success", false,
                "message", "Error processing job from URL: " + e.getMessage(),
                "error", e.getClass().getSimpleName()
            );
        }
    }

    public Map<String, Object> previewJobFromUrl(String jobUrl) {
        try {
            // Step 1: Scrape job details from the URL
            Map<String, String> scrapedData = webScrapingService.scrapeJobDetails(jobUrl);
            
            // Step 2: Process with AI (real or mock based on demo mode)
            Map<String, String> aiProcessedData;
            String processingMode;
            
            if (demoMode) {
                aiProcessedData = mockAIJobProcessingService.generateMockJobContent(
                    scrapedData.get("content"),
                    scrapedData.get("companyName"),
                    jobUrl
                );
                processingMode = "Demo Mode (Mock AI Processing)";
            } else {
                aiProcessedData = aiJobProcessingService.rewriteJobContent(
                    scrapedData.get("content"),
                    scrapedData.get("companyName"),
                    jobUrl
                );
                processingMode = "Production Mode (OpenAI API)";
            }
            
            return Map.of(
                "success", true,
                "message", "Job preview generated successfully",
                "preview", aiProcessedData,
                "originalData", scrapedData,
                "sourceUrl", jobUrl,
                "processingMode", processingMode,
                "demoMode", demoMode
            );
            
        } catch (Exception e) {
            return Map.of(
                "success", false,
                "message", "Error generating job preview: " + e.getMessage(),
                "error", e.getClass().getSimpleName()
            );
        }
    }

    private JobPosting createJobPostingFromAIData(Map<String, String> aiData, Map<String, String> originalData) {
        JobPosting jobPosting = new JobPosting();
        
        jobPosting.setTitle(aiData.get("title"));
        jobPosting.setCompany(aiData.get("company"));
        jobPosting.setLocation(aiData.get("location"));
        jobPosting.setDescription(aiData.get("description"));
        jobPosting.setRequirements(aiData.get("requirements"));
        
        // Set salary - use AI data first, fallback to scraped data
        String salary = aiData.get("salary");
        if (salary == null || salary.isEmpty()) {
            salary = originalData.get("salary");
        }
        jobPosting.setSalary(salary);
        
        // Set job type
        String jobType = aiData.get("jobType");
        if (jobType != null && !jobType.isEmpty()) {
            try {
                jobPosting.setJobType(JobPosting.JobType.valueOf(jobType.toUpperCase()));
            } catch (IllegalArgumentException e) {
                jobPosting.setJobType(JobPosting.JobType.FULL_TIME); // Default
            }
        } else {
            jobPosting.setJobType(JobPosting.JobType.FULL_TIME); // Default
        }
        
        return jobPosting;
    }
}
