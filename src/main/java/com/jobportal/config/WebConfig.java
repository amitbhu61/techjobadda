
package com.jobportal.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Web Configuration for SPA (Single Page Application) routing
 * Forwards all non-API, non-static requests to React's index.html
 * This allows React Router to handle client-side routing
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    /**
     * Configure view controllers to forward SPA routes to index.html
     * 
     * Matches all paths EXCEPT:
     * - API routes: /api/**
     * - Static resources: /static/**, /public/**
     * - Actuator endpoints: /actuator/**
     * - Files with extensions: **.js, **.css, **.png, etc.
     */
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // Handle root path
        registry.addViewController("/").setViewName("forward:/index.html");
        
        // Forward single-level SPA routes to index.html
        // Pattern: match any path segment that doesn't contain a dot (no file extensions)
        registry.addViewController("/{path:[^\\.]+}").setViewName("forward:/index.html");
        
        // Forward multi-level SPA routes to index.html
        registry.addViewController("/{path:[^\\.]+}/**").setViewName("forward:/index.html");
    }

    @Bean
    public WebClient.Builder webClientBuilder() {
        return WebClient.builder();
    }
    
    @Bean
    public WebClient webClient(WebClient.Builder webClientBuilder) {
        return webClientBuilder.build();
    }
}
