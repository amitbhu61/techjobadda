package com.jobportal.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AIJobProcessingService {

    private static final Logger logger = LoggerFactory.getLogger(AIJobProcessingService.class);

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent}")
    private String geminiApiUrl;

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    // Rate limiting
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

        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            throw new RuntimeException("Gemini API key not configured");
        }

        if (originalContent == null || originalContent.length() < 50) {
            throw new RuntimeException("Insufficient job content extracted");
        }

        try {
            logger.info("Starting AI rewrite for {}", jobUrl);

            String prompt = createRewritePrompt(originalContent, companyName, jobUrl);
            logger.info("Prompt length: {}", prompt.length());

            String aiText = callGeminiAI(prompt);
            return parseAIResponse(aiText);

        } catch (Exception e) {
            logger.error("AI processing failed for {}", jobUrl, e);
            throw new RuntimeException("AI job rewrite failed: " + e.getMessage(), e);
        }
    }

    /* ========================================================= */

    private String callGeminiAI(String prompt) throws Exception {

        // Trim prompt (free tier safety)
        if (prompt.length() > 12_000) {
            prompt = prompt.substring(0, 12_000);
            logger.warn("Prompt truncated to 12000 chars");
        }

        rateLimit();

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                ),
                "generationConfig", Map.of(
                        "temperature", 0.7,
                        "maxOutputTokens", 4096
                )
        );

        String url = geminiApiUrl + "?key=" + geminiApiKey;

        String responseBody = webClient.post()
    .uri(url)
    .header("Content-Type", "application/json")
    .header("Accept", "application/json")
    .bodyValue(requestBody)
    .exchangeToMono(response -> {
        if (response.statusCode().value() == 429) {
            return response.bodyToMono(String.class)
                .flatMap(body -> Mono.error(
                    new RuntimeException("GEMINI_RATE_LIMIT")));
        }
        return response.bodyToMono(String.class);
    })
    .block();


        JsonNode json = objectMapper.readTree(responseBody);

        if (json.has("error")) {
            throw new RuntimeException(json.get("error").get("message").asText());
        }

        return json
                .get("candidates").get(0)
                .get("content").get("parts").get(0)
                .get("text").asText();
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
            result.put("title", node.path("title").asText());
            result.put("company", node.path("company").asText());
            result.put("location", node.path("location").asText());
            result.put("description", node.path("description").asText());
            result.put("requirements", node.path("requirements").asText());
            result.put("salary", node.path("salary").asText(""));
            result.put("jobType", node.path("jobType").asText("FULL_TIME"));

            return result;

        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI JSON response", e);
        }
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
          "jobType": ""
        }
        """.formatted(original, company, url);
    }
}
