package com.jobportal.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Mock AI Job Processing Service for demo purposes
 * This simulates the AI processing without calling OpenAI API
 */
@Component
public class MockAIJobProcessingService {

    private static final Logger logger = LoggerFactory.getLogger(MockAIJobProcessingService.class);

    public Map<String, String> generateMockJobContent(String originalContent, String companyName, String jobUrl) {
        logger.info("Generating mock AI-processed job content for demo purposes");
        
        // Simulate AI processing delay
        try {
            Thread.sleep(2000); // 2 second delay to simulate AI processing
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        Map<String, String> result = new HashMap<>();

        // Extract company name or use extracted one
        String processedCompany = extractCompanyFromUrl(companyName, jobUrl);
        
        // Generate mock rewritten content based on the original
        String mockTitle = generateMockTitle(originalContent);
        String mockDescription = generateMockDescription(originalContent);
        String mockRequirements = generateMockRequirements(originalContent);
        String mockLocation = extractMockLocation(originalContent);
        String mockSalary = extractMockSalary(originalContent);
        String mockJobType = determineMockJobType(originalContent);

        result.put("title", mockTitle);
        result.put("description", mockDescription);
        result.put("requirements", mockRequirements);
        result.put("company", processedCompany);
        result.put("location", mockLocation);
        result.put("salary", mockSalary);
        result.put("jobType", mockJobType);

        logger.info("Mock AI processing completed for {}", jobUrl);
        return result;
    }

    private String extractCompanyFromUrl(String companyName, String jobUrl) {
        if (jobUrl.contains("adobe")) return "Adobe";
        if (jobUrl.contains("google")) return "Google";
        if (jobUrl.contains("microsoft")) return "Microsoft";
        if (jobUrl.contains("amazon")) return "Amazon";
        if (jobUrl.contains("netflix")) return "Netflix";
        
        // Extract from company name or use a default
        if (companyName != null && !companyName.isEmpty() && !companyName.contains(".")) {
            return capitalizeFirstLetter(companyName);
        }
        
        return "TechCorp"; // Default company name
    }

    private String generateMockTitle(String content) {
        if (content.toLowerCase().contains("software development engineer") || content.toLowerCase().contains("sde")) {
            return "Software Development Engineer";
        }
        if (content.toLowerCase().contains("data scientist")) {
            return "Data Scientist";
        }
        if (content.toLowerCase().contains("product manager")) {
            return "Product Manager";
        }
        if (content.toLowerCase().contains("frontend") || content.toLowerCase().contains("react")) {
            return "Frontend Software Engineer";
        }
        if (content.toLowerCase().contains("backend") || content.toLowerCase().contains("java")) {
            return "Backend Software Engineer";
        }
        if (content.toLowerCase().contains("fullstack") || content.toLowerCase().contains("full stack")) {
            return "Full Stack Developer";
        }
        if (content.toLowerCase().contains("devops") || content.toLowerCase().contains("infrastructure")) {
            return "DevOps Engineer";
        }
        
        return "Software Engineer"; // Default title
    }

    private String generateMockDescription(String content) {
        StringBuilder description = new StringBuilder();
        
        description.append("We are seeking a talented and motivated professional to join our dynamic team. ");
        description.append("This role offers an exciting opportunity to work on cutting-edge projects and contribute to innovative solutions that impact millions of users worldwide.\n\n");
        
        description.append("**Key Responsibilities:**\n");
        description.append("• Design, develop, and maintain high-quality software solutions\n");
        description.append("• Collaborate with cross-functional teams to deliver exceptional products\n");
        description.append("• Participate in code reviews and maintain coding best practices\n");
        description.append("• Contribute to system architecture and technical decision-making\n");
        description.append("• Stay updated with the latest technology trends and industry standards\n\n");
        
        description.append("**What We Offer:**\n");
        description.append("• Competitive compensation package\n");
        description.append("• Comprehensive health and wellness benefits\n");
        description.append("• Professional development opportunities\n");
        description.append("• Flexible work arrangements\n");
        description.append("• Collaborative and inclusive work environment\n");
        
        return description.toString();
    }

    private String generateMockRequirements(String content) {
        StringBuilder requirements = new StringBuilder();
        
        requirements.append("**Essential Requirements:**\n");
        requirements.append("• Bachelor's degree in Computer Science, Engineering, or related field\n");
        requirements.append("• 3+ years of professional software development experience\n");
        requirements.append("• Strong programming skills in modern languages (Java, Python, JavaScript, etc.)\n");
        requirements.append("• Experience with software development lifecycle and agile methodologies\n");
        requirements.append("• Excellent problem-solving and analytical thinking abilities\n");
        requirements.append("• Strong communication and collaboration skills\n\n");
        
        requirements.append("**Preferred Qualifications:**\n");
        requirements.append("• Experience with cloud platforms (AWS, Azure, GCP)\n");
        requirements.append("• Knowledge of modern frameworks and technologies\n");
        requirements.append("• Understanding of database systems and data modeling\n");
        requirements.append("• Experience with CI/CD pipelines and DevOps practices\n");
        requirements.append("• Master's degree in relevant field\n");
        
        return requirements.toString();
    }

    private String extractMockLocation(String content) {
        if (content.toLowerCase().contains("seattle")) return "Seattle, WA";
        if (content.toLowerCase().contains("san francisco") || content.toLowerCase().contains("sf")) return "San Francisco, CA";
        if (content.toLowerCase().contains("new york") || content.toLowerCase().contains("nyc")) return "New York, NY";
        if (content.toLowerCase().contains("austin")) return "Austin, TX";
        if (content.toLowerCase().contains("boston")) return "Boston, MA";
        if (content.toLowerCase().contains("chicago")) return "Chicago, IL";
        if (content.toLowerCase().contains("remote")) return "Remote";
        
        return "San Francisco, CA"; // Default location
    }

    private String extractMockSalary(String content) {
        if (content.toLowerCase().contains("senior") || content.toLowerCase().contains("lead")) {
            return "$140,000 - $180,000";
        }
        if (content.toLowerCase().contains("junior") || content.toLowerCase().contains("entry")) {
            return "$80,000 - $110,000";
        }
        
        return "$100,000 - $140,000"; // Default mid-level range
    }

    private String determineMockJobType(String content) {
        if (content.toLowerCase().contains("contractor") || content.toLowerCase().contains("contract")) {
            return "CONTRACT";
        }
        if (content.toLowerCase().contains("part time") || content.toLowerCase().contains("part-time")) {
            return "PART_TIME";
        }
        if (content.toLowerCase().contains("intern")) {
            return "INTERN";
        }
        
        return "FULL_TIME"; // Default
    }

    private String capitalizeFirstLetter(String str) {
        if (str == null || str.isEmpty()) {
            return str;
        }
        return str.substring(0, 1).toUpperCase() + str.substring(1).toLowerCase();
    }
}
