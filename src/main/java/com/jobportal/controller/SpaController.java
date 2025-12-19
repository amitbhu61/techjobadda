package com.jobportal.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * SPA Controller to forward all non-API routes to React's index.html
 * This ensures React Router works properly for client-side routing
 */
@Controller
public class SpaController {

    /**
     * Forward all non-API, non-static requests to index.html
     * This allows React Router to handle client-side routing
     */
    @GetMapping(value = {
        "/",
        "/home",
        "/jobs",
        "/jobs/**",
        "/login",
        "/register",
        "/resume-builder",
        "/resume-builder/**",
        "/about",
        "/contact",
        "/admin",
        "/admin/**",
        "/profile",
        "/profile/**"
    })
    public String forwardToReact() {
        return "forward:/index.html";
    }
}
