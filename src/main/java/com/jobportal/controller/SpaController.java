package com.jobportal.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * SPA Controller - Fallback for direct HTML file requests
 * 
 * Primary routing is handled by WebConfig (global solution)
 * This controller serves as a backup for edge cases
 */
@Controller
public class SpaController {

    /**
     * Fallback endpoint for any unmatched routes
     * Forwards to index.html to let React Router handle routing
     */
    @GetMapping("/**")
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}
