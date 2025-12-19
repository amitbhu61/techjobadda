package com.jobportal.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AIJobProcessingService {

    private static final Logger logger = LoggerFactory.getLogger(AIJobProcessingService.class);

    @Value("${openai.api.key:#{null}}")
    private String openaiApiKey;

    @Value("${openai.api.url:https://api.openai.com/v1/chat/completions}")
    private String openaiApiUrl;

    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    
    // Rate limiting: track last request time
    private long lastRequestTime = 0;
    private static final long MIN_REQUEST_INTERVAL = 2000; // 2 seconds between requests

    public AIJobProcessingService(WebClient.Builder webClientBuilder, ObjectMapper objectMapper) {
        this.webClient = webClientBuilder.build();
        this.objectMapper = objectMapper;
    }

    public Map<String, String> rewriteJobContent(String originalContent, String companyName, String jobUrl) {
        try {
            logger.info("Starting AI processing for URL: {}", jobUrl);
            
            if (openaiApiKey == null || openaiApiKey.trim().isEmpty() || openaiApiKey.equals("your-openai-api-key-here")) {
                throw new RuntimeException("OpenAI API key is not configured properly. Please check application.properties");
            }
            
            if (originalContent == null || originalContent.trim().length() < 50) {
                throw new RuntimeException("Insufficient content extracted from URL. Content length: " + (originalContent != null ? originalContent.length() : 0));
            }
            
            String prompt = createRewritePrompt(originalContent, companyName, jobUrl);
            logger.info("Calling OpenAI API with prompt length: {}", prompt.length());
            
            String aiResponse = callOpenAI(prompt);
            logger.info("Received AI response, parsing...");
            
            return parseAIResponse(aiResponse);
        } catch (Exception e) {
            logger.error("Error processing job content with AI for URL {}: {}", jobUrl, e.getMessage(), e);
            throw new RuntimeException("Error processing job content with AI: " + e.getMessage(), e);
        }
    }

    private String createRewritePrompt(String originalContent, String companyName, String jobUrl) {
        return String.format("""
            I'm providing you a job posting content and company information. Please rewrite this job posting to create unique, SEO-friendly content that avoids copyright issues.

            ORIGINAL CONTENT:
            %s

            COMPANY NAME: %s
            SOURCE URL: %s

            REQUIREMENTS:
            1. Create a completely rewritten job description with 900+ words
            2. Use the company name from the URL/content
            3. Make it SEO-friendly with relevant keywords
            4. Ensure unique content that doesn't violate copyright
            5. Maintain professional tone and structure
            6. Include all essential job information

            STRUCTURE TO FOLLOW:
            - Job Title (engaging and SEO-friendly)
            - Company Description (2-3 sentences)
            - Job Overview (2-3 paragraphs)
            - Key Responsibilities (bullet points)
            - Required Qualifications (bullet points)
            - Preferred Qualifications (bullet points)
            - Benefits & Perks (if mentioned)
            - Location & Work Type
            - How to Apply

            Please return the response in JSON format with these fields:
            {
                "title": "rewritten job title",
                "company": "company name",
                "location": "job location",
                "description": "full rewritten description (900+ words)",
                "requirements": "key requirements in bullet format",
                "salary": "salary range if mentioned",
                "jobType": "FULL_TIME/PART_TIME/CONTRACT/INTERN"
            }
            """, originalContent, companyName, jobUrl);
    }

    private String callOpenAI(String prompt) {
        if (openaiApiKey == null || openaiApiKey.isEmpty()) {
            throw new RuntimeException("OpenAI API key not configured. Please set openai.api.key in application.properties");
        }

        // Rate limiting - ensure minimum interval between requests
        long currentTime = System.currentTimeMillis();
        long timeSinceLastRequest = currentTime - lastRequestTime;
        if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
            try {
                long sleepTime = MIN_REQUEST_INTERVAL - timeSinceLastRequest;
                logger.info("Rate limiting: waiting {} ms before next request", sleepTime);
                Thread.sleep(sleepTime);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new RuntimeException("Request interrupted during rate limiting", e);
            }
        }

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-3.5-turbo");
        requestBody.put("messages", List.of(
            Map.of("role", "user", "content", prompt)
        ));
        requestBody.put("max_tokens", 2000);
        requestBody.put("temperature", 0.7);

        int maxRetries = 3;
        int retryDelay = 5000; // Start with 5 seconds
        
        for (int attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                lastRequestTime = System.currentTimeMillis();
                logger.info("Calling OpenAI API with prompt length: {} (attempt {}/{})", prompt.length(), attempt, maxRetries);
                
                Mono<String> response = webClient.post()
                    .uri(openaiApiUrl)
                    .header("Authorization", "Bearer " + openaiApiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class);

                String responseBody = response.block();
                JsonNode jsonResponse = objectMapper.readTree(responseBody);
                
                if (jsonResponse.has("error")) {
                    JsonNode error = jsonResponse.get("error");
                    String errorMessage = error.get("message").asText();
                    String errorType = error.has("type") ? error.get("type").asText() : "unknown";
                    
                    // Handle rate limiting specifically
                    if (errorType.contains("rate_limit") || errorMessage.contains("rate limit") || errorMessage.contains("Too Many Requests")) {
                        if (attempt < maxRetries) {
                            logger.warn("Rate limit hit on attempt {}/{}. Waiting {} ms before retry...", attempt, maxRetries, retryDelay);
                            Thread.sleep(retryDelay);
                            retryDelay *= 2; // Exponential backoff
                            continue;
                        } else {
                            throw new RuntimeException("Rate limit exceeded after " + maxRetries + " attempts. Please try again later.");
                        }
                    } else {
                        throw new RuntimeException("OpenAI API Error: " + errorMessage);
                    }
                }
                
                logger.info("Successfully received response from OpenAI API");
                return jsonResponse.get("choices").get(0).get("message").get("content").asText();
                
            } catch (Exception e) {
                if (e.getMessage().contains("429") || e.getMessage().contains("Too Many Requests")) {
                    if (attempt < maxRetries) {
                        logger.warn("Rate limit error on attempt {}/{}. Waiting {} ms before retry...", attempt, maxRetries, retryDelay);
                        try {
                            Thread.sleep(retryDelay);
                            retryDelay *= 2; // Exponential backoff
                        } catch (InterruptedException ie) {
                            Thread.currentThread().interrupt();
                            throw new RuntimeException("Request interrupted during retry delay", ie);
                        }
                        continue;
                    } else {
                        throw new RuntimeException("Rate limit exceeded after " + maxRetries + " attempts. Please try again in a few minutes.");
                    }
                } else {
                    logger.error("Error processing job content with AI for URL {}: {}", prompt.substring(0, Math.min(100, prompt.length())), e.getMessage());
                    throw new RuntimeException("Failed to call OpenAI API: " + e.getMessage());
                }
            }
        }
        
        throw new RuntimeException("Failed to call OpenAI API after " + maxRetries + " attempts");
    }

    private Map<String, String> parseAIResponse(String aiResponse) {
        try {
            // Try to extract JSON from the response
            String jsonContent = aiResponse;
            if (aiResponse.contains("```json")) {
                int start = aiResponse.indexOf("```json") + 7;
                int end = aiResponse.indexOf("```", start);
                jsonContent = aiResponse.substring(start, end).trim();
            } else if (aiResponse.contains("{")) {
                int start = aiResponse.indexOf("{");
                int end = aiResponse.lastIndexOf("}") + 1;
                jsonContent = aiResponse.substring(start, end);
            }

            JsonNode jsonResponse = objectMapper.readTree(jsonContent);
            
            Map<String, String> result = new HashMap<>();
            result.put("title", jsonResponse.get("title").asText());
            result.put("company", jsonResponse.get("company").asText());
            result.put("location", jsonResponse.get("location").asText());
            result.put("description", jsonResponse.get("description").asText());
            result.put("requirements", jsonResponse.get("requirements").asText());
            result.put("salary", jsonResponse.has("salary") ? jsonResponse.get("salary").asText() : "");
            result.put("jobType", jsonResponse.has("jobType") ? jsonResponse.get("jobType").asText() : "FULL_TIME");
            
            return result;
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI response: " + e.getMessage());
        }
    }
}
