package com.jobportal.service;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

@Service
public class WebScrapingService {

    private static final Logger logger = LoggerFactory.getLogger(WebScrapingService.class);

    public Map<String, String> scrapeJobDetails(String jobUrl) {
        try {
            logger.info("Starting web scraping for URL: {}", jobUrl);
            
            // Validate URL
            if (jobUrl == null || jobUrl.trim().isEmpty()) {
                throw new RuntimeException("Job URL cannot be empty");
            }
            
            // Try to create URL object to validate format
            try {
                new URL(jobUrl);
            } catch (Exception e) {
                throw new RuntimeException("Invalid URL format: " + jobUrl);
            }
            
            Document doc = Jsoup.connect(jobUrl)
                .userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
                .timeout(15000)
                .followRedirects(true)
                .get();

            logger.info("Successfully fetched content from URL: {}", jobUrl);

            Map<String, String> jobData = new HashMap<>();
            
            // Extract company name from URL or page
            String companyName = extractCompanyName(jobUrl, doc);
            jobData.put("companyName", companyName);
            logger.info("Extracted company name: {}", companyName);
            
            // Extract job title
            String jobTitle = extractJobTitle(doc);
            jobData.put("title", jobTitle);
            logger.info("Extracted job title: {}", jobTitle);
            
            // Extract location
            String location = extractLocation(doc);
            jobData.put("location", location);
            logger.info("Extracted location: {}", location);
            
            // Extract full content
            String content = extractFullContent(doc);
            jobData.put("content", content);
            logger.info("Extracted content length: {}", content.length());
            
            // Extract salary if available
            String salary = extractSalary(doc);
            jobData.put("salary", salary);
            logger.info("Extracted salary: {}", salary);
            
            // Validate that we have sufficient content
            if (content.length() < 100) {
                logger.warn("Very short content extracted: {}", content);
                if (content.toLowerCase().contains("job not found") || content.toLowerCase().contains("not found") || content.toLowerCase().contains("taken down")) {
                    throw new RuntimeException("Job posting not found. This job may have been removed or the URL is incorrect. Please verify the job URL and try again.");
                }
                throw new RuntimeException("Insufficient job content found on the page. The URL may not contain a valid job posting. Content length: " + content.length());
            }
            
            return jobData;
            
        } catch (IOException e) {
            logger.error("Failed to scrape job details from URL: {}. Error: {}", jobUrl, e.getMessage());
            throw new RuntimeException("Failed to access the job URL. Please check if the URL is valid and accessible: " + e.getMessage());
        } catch (Exception e) {
            logger.error("Unexpected error while scraping URL: {}. Error: {}", jobUrl, e.getMessage(), e);
            throw new RuntimeException("Error scraping job details: " + e.getMessage());
        }
    }

    private String extractCompanyName(String jobUrl, Document doc) {
        try {
            // Try to extract from URL domain
            URL url = new URL(jobUrl);
            String domain = url.getHost();
            
            if (domain.contains("linkedin.com")) {
                // For LinkedIn, try to extract from page content
                Elements companyElements = doc.select(".jobs-unified-top-card__company-name, .job-details-jobs-unified-top-card__company-name");
                if (!companyElements.isEmpty()) {
                    return companyElements.first().text().trim();
                }
            } else if (domain.contains("indeed.com")) {
                // For Indeed
                Elements companyElements = doc.select("[data-testid='inlineHeader-companyName'], .icl-u-lg-mr--sm");
                if (!companyElements.isEmpty()) {
                    return companyElements.first().text().trim();
                }
            } else {
                // For company career pages, try common selectors
                Elements companyElements = doc.select(".company-name, .employer-name, .job-company, .company-title");
                if (!companyElements.isEmpty()) {
                    return companyElements.first().text().trim();
                }
                
                // Extract from domain
                return domain.replace("www.", "").replace(".com", "").replace(".org", "").replace(".net", "");
            }
            
            // Fallback: extract from page title or meta tags
            String title = doc.title();
            if (title.contains(" - ")) {
                String[] parts = title.split(" - ");
                return parts[parts.length - 1].trim();
            }
            
            return domain.replace("www.", "");
            
        } catch (Exception e) {
            return "Unknown Company";
        }
    }

    private String extractJobTitle(Document doc) {
        // Common selectors for job titles
        String[] titleSelectors = {
            "h1", ".job-title", ".jobs-unified-top-card__job-title", 
            "[data-testid='jobsearch-JobInfoHeader-title']", 
            ".job-header-title", ".position-title"
        };
        
        for (String selector : titleSelectors) {
            Elements elements = doc.select(selector);
            if (!elements.isEmpty()) {
                String title = elements.first().text().trim();
                if (!title.isEmpty() && !title.toLowerCase().contains("career") && !title.toLowerCase().contains("jobs")) {
                    return title;
                }
            }
        }
        
        // Fallback to page title
        String pageTitle = doc.title();
        if (pageTitle.contains(" - ")) {
            return pageTitle.split(" - ")[0].trim();
        }
        
        return "Job Position";
    }

    private String extractLocation(Document doc) {
        String[] locationSelectors = {
            ".jobs-unified-top-card__bullet", ".job-location", 
            "[data-testid='job-location']", ".location", 
            ".job-details-location", ".workplace-type"
        };
        
        for (String selector : locationSelectors) {
            Elements elements = doc.select(selector);
            for (Element element : elements) {
                String text = element.text().trim();
                if (isLocationText(text)) {
                    return text;
                }
            }
        }
        
        return "Location not specified";
    }

    private boolean isLocationText(String text) {
        String lowerText = text.toLowerCase();
        return lowerText.contains("remote") || 
               lowerText.contains("hybrid") ||
               lowerText.contains("on-site") ||
               lowerText.contains("city") ||
               lowerText.contains("state") ||
               lowerText.contains("country") ||
               text.matches(".*\\b[A-Z][a-z]+,\\s*[A-Z]{2}\\b.*") || // City, ST format
               text.length() < 100; // Reasonable location length
    }

    private String extractFullContent(Document doc) {
        StringBuilder content = new StringBuilder();
        
        // Remove script, style, and other non-content elements
        doc.select("script, style, nav, footer, header, .ads, .advertisement, .sidebar, .comments, .related-jobs, .similar-jobs").remove();
        
        // Try to find job description sections
        String[] contentSelectors = {
            ".jobs-description", ".job-description", ".job-details",
            ".description", ".job-summary", ".job-content",
            ".posting-description", ".job-posting-description"
        };
        
        for (String selector : contentSelectors) {
            Elements elements = doc.select(selector);
            if (!elements.isEmpty()) {
                content.append(elements.text()).append("\n\n");
            }
        }
        
        // If no specific job description found, get main content
        if (content.length() < 100) {
            Elements mainContent = doc.select("main, .main-content, .content, article");
            if (!mainContent.isEmpty()) {
                content.append(mainContent.text());
            } else {
                // Fallback to body text, but filter out navigation and other noise
                content.append(doc.body().text());
            }
        }
        
        // Limit content to 8000 characters to avoid huge prompts to AI
        String result = content.toString().trim();
        if (result.length() > 8000) {
            logger.info("Content truncated from {} to 8000 characters", result.length());
            result = result.substring(0, 8000);
        }
        
        return result;
    }

    private String extractSalary(Document doc) {
        String[] salarySelectors = {
            ".salary", ".compensation", ".pay", ".wage",
            ".jobs-unified-top-card__job-insight", "[data-testid='job-salary']"
        };
        
        for (String selector : salarySelectors) {
            Elements elements = doc.select(selector);
            for (Element element : elements) {
                String text = element.text();
                if (containsSalaryIndicators(text)) {
                    return text.trim();
                }
            }
        }
        
        // Search in all text for salary patterns
        String fullText = doc.text();
        if (containsSalaryIndicators(fullText)) {
            // Extract salary using regex patterns
            String[] salaryPatterns = {
                "\\$[\\d,]+\\s*-\\s*\\$[\\d,]+",
                "\\$[\\d,]+[kK]?\\s*(?:per|/)?\\s*(?:year|annum|annually)?",
                "[\\d,]+[kK]?\\s*-\\s*[\\d,]+[kK]?\\s*(?:per|/)?\\s*(?:year|annum|annually)?"
            };
            
            for (String pattern : salaryPatterns) {
                java.util.regex.Pattern p = java.util.regex.Pattern.compile(pattern);
                java.util.regex.Matcher m = p.matcher(fullText);
                if (m.find()) {
                    return m.group().trim();
                }
            }
        }
        
        return "";
    }

    private boolean containsSalaryIndicators(String text) {
        String lowerText = text.toLowerCase();
        return lowerText.contains("salary") || 
               lowerText.contains("$") || 
               lowerText.contains("compensation") ||
               lowerText.contains("pay") ||
               (lowerText.contains("k") && text.matches(".*\\d+k.*"));
    }
}
