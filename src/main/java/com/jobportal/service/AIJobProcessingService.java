package com.jobportal.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobportal.model.JobPosting.JobType;
import io.netty.resolver.DefaultAddressResolverGroup;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import reactor.core.publisher.Mono;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AIJobProcessingService {

    private static final Logger logger = LoggerFactory.getLogger(AIJobProcessingService.class);

    @Value("${groq.api.key}")
    private String groqApiKey;

    @Value("${groq.api.url:https://api.groq.com/openai/v1/chat/completions}")
    private String groqApiUrl;

    @Value("${groq.model:llama-3.3-70b-versatile}")
    private String groqModel;

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    // Rate limiting (Groq allows 30 req/min)
    private long lastRequestTime = 0;
    private static final long MIN_REQUEST_INTERVAL = 2000;

    public AIJobProcessingService(WebClient.Builder builder, ObjectMapper objectMapper) {

        HttpClient httpClient = HttpClient.create()
                .resolver(DefaultAddressResolverGroup.INSTANCE) // 🔥 FORCE IPV4
                .responseTimeout(Duration.ofSeconds(60));

        this.webClient = builder
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();

        this.objectMapper = objectMapper;
    }

    /* ========================================================= */

    public Map<String, String> rewriteJobContent(
            String originalContent,
            String companyName,
            String jobUrl
    ) {

        if (groqApiKey == null || groqApiKey.isBlank()) {
            throw new RuntimeException("Groq API key not configured");
        }

        if (originalContent == null || originalContent.length() < 50) {
            throw new RuntimeException("Insufficient job content extracted");
        }

        try {
            logger.info("Starting AI rewrite for {} using Groq ({})", jobUrl, groqModel);

            String prompt = createRewritePrompt(originalContent, companyName, jobUrl);
            logger.info("Prompt length: {}", prompt.length());

            String aiText = callGroqAI(prompt);
            return parseAIResponse(aiText);

        } catch (Exception e) {
            logger.error("AI processing failed for {}", jobUrl, e);
            throw new RuntimeException("AI job rewrite failed: " + e.getMessage(), e);
        }
    }

    /* ========================================================= */

    private String callGroqAI(String prompt) throws Exception {

        // Trim prompt (safety)
        if (prompt.length() > 30_000) {
            prompt = prompt.substring(0, 30_000);
            logger.warn("Prompt truncated to 30000 chars");
        }

        rateLimit();

        // Groq uses OpenAI-compatible API format
        Map<String, Object> requestBody = Map.of(
                "model", groqModel,
                "messages", List.of(
                        Map.of(
                                "role", "user",
                                "content", prompt
                        )
                ),
                "temperature", 0.7,
                "max_tokens", 4096
        );

        String responseBody = webClient.post()
                .uri(groqApiUrl)
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + groqApiKey)
                .bodyValue(requestBody)
                .exchangeToMono(response -> {
                    if (response.statusCode().value() == 429) {
                        return response.bodyToMono(String.class)
                                .flatMap(body -> Mono.error(
                                        new RuntimeException("GROQ_RATE_LIMIT: " + body)));
                    }
                    if (!response.statusCode().is2xxSuccessful()) {
                        return response.bodyToMono(String.class)
                                .flatMap(body -> Mono.error(
                                        new RuntimeException("GROQ_ERROR: " + body)));
                    }
                    return response.bodyToMono(String.class);
                })
                .block();

        logger.debug("Groq response: {}", responseBody);

        JsonNode json = objectMapper.readTree(responseBody);

        if (json.has("error")) {
            throw new RuntimeException(json.get("error").get("message").asText());
        }

        // Groq uses OpenAI response format
        return json
                .get("choices").get(0)
                .get("message").get("content").asText();
    }

    /* ========================================================= */

    private void rateLimit() throws InterruptedException {
        long now = System.currentTimeMillis();
        long diff = now - lastRequestTime;
        if (diff < MIN_REQUEST_INTERVAL) {
            Thread.sleep(MIN_REQUEST_INTERVAL - diff);
        }
        lastRequestTime = System.currentTimeMillis();
    }

    /* ========================================================= */

    private Map<String, String> parseAIResponse(String aiText) {

        try {
            int start = aiText.indexOf('{');
            int end = aiText.lastIndexOf('}');
            if (start == -1 || end == -1) {
                throw new RuntimeException("No JSON found in AI response");
            }

            String jsonText = aiText.substring(start, end + 1);
            JsonNode node = objectMapper.readTree(jsonText);

            Map<String, String> result = new HashMap<>();
            result.put("title", safeGetText(node, "title", "Untitled Position"));
            result.put("company", safeGetText(node, "company", "Company Not Specified"));
            result.put("location", safeGetText(node, "location", "Location Not Specified"));
            result.put("description", safeGetText(node, "description", "No description available."));
            result.put("requirements", safeGetText(node, "requirements", "Requirements not specified."));
            result.put("salary", safeGetText(node, "salary", ""));
            result.put("jobType", normalizeJobType(safeGetText(node, "jobType", "")));

            return result;

        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI JSON response", e);
        }
    }

    /* ========================================================= */

    /**
     * Safely extract text from JSON node with fallback
     */
    private String safeGetText(JsonNode node, String field, String defaultValue) {
        if (node == null || !node.has(field)) {
            return defaultValue;
        }
        JsonNode fieldNode = node.get(field);
        if (fieldNode == null || fieldNode.isNull() || fieldNode.asText().isBlank()) {
            return defaultValue;
        }
        return fieldNode.asText().trim();
    }

    /* ========================================================= */

    /**
     * Dynamically normalize job type from AI response to valid enum values
     * Reads valid values directly from JobType enum
     */
    private String normalizeJobType(String jobType) {
        // Default fallback
        final String DEFAULT_JOB_TYPE = JobType.FULL_TIME.name();
        
        if (jobType == null || jobType.isBlank()) {
            return DEFAULT_JOB_TYPE;
        }
        
        // Normalize input: "Full-time" -> "FULL_TIME"
        String normalized = jobType.toUpperCase()
                .replace("-", "_")
                .replace(" ", "_")
                .replaceAll("[^A-Z_]", "")
                .trim();
        
        // Get all valid enum values dynamically
        List<String> validTypes = Arrays.stream(JobType.values())
                .map(Enum::name)
                .collect(Collectors.toList());
        
        // Direct match
        if (validTypes.contains(normalized)) {
            return normalized;
        }
        
        // Fuzzy matching for common variations
        for (String validType : validTypes) {
            // Check if normalized contains the valid type or vice versa
            if (normalized.contains(validType) || validType.contains(normalized)) {
                logger.debug("Mapped '{}' to '{}'", jobType, validType);
                return validType;
            }
            // Check without underscores
            if (normalized.replace("_", "").equals(validType.replace("_", ""))) {
                logger.debug("Mapped '{}' to '{}'", jobType, validType);
                return validType;
            }
        }
        
        // Special mappings for common terms
        if (normalized.contains("FREELANCE") || normalized.contains("CONTRACTOR")) {
            return JobType.CONTRACT.name();
        }
        if (normalized.contains("INTERNSHIP")) {
            return JobType.INTERN.name();
        }
        
        logger.warn("Unknown job type '{}', defaulting to '{}'", jobType, DEFAULT_JOB_TYPE);
        return DEFAULT_JOB_TYPE;
    }

    /* ========================================================= */

    private String createRewritePrompt(String original, String company, String url) {
        return """
        Rewrite the following job description into a completely original,
        SEO-friendly job post (900+ words) avoiding copyright issues.

        ORIGINAL CONTENT:
        %s

        COMPANY: %s
        SOURCE URL: %s

        Return JSON only with fields:
        {
          "title": "",
          "company": "",
          "location": "",
          "description": "",
          "requirements": "",
          "salary": "",
          "jobType": "FULL_TIME"
        }
        
        IMPORTANT: jobType must be exactly one of: FULL_TIME, PART_TIME, CONTRACT, INTERN, REFERRAL
        """.formatted(original, company, url);
    }
}
