package com.jobportal.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.FileInputStream;
import java.io.IOException;

/**
 * Firebase Configuration - Authentication Only
 * Used to verify Firebase ID tokens from the frontend
 */
@Configuration
public class FirebaseConfig {

    private static final Logger logger = LoggerFactory.getLogger(FirebaseConfig.class);

    @Value("${firebase.service-account-key:}")
    private String serviceAccountKeyPath;

    @Value("${firebase.project-id:jobportal-5a0b2}")
    private String projectId;

    @PostConstruct
    public void initialize() {
        try {
            if (FirebaseApp.getApps().isEmpty()) {
                FirebaseOptions options;
                
                if (serviceAccountKeyPath != null && !serviceAccountKeyPath.isEmpty()) {
                    // Use service account key file
                    FileInputStream serviceAccount = new FileInputStream(serviceAccountKeyPath);
                    options = FirebaseOptions.builder()
                            .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                            .setProjectId(projectId)
                            .build();
                    logger.info("✅ Firebase initialized with service account key");
                } else {
                    // Use default credentials (for Cloud environments)
                    options = FirebaseOptions.builder()
                            .setCredentials(GoogleCredentials.getApplicationDefault())
                            .setProjectId(projectId)
                            .build();
                    logger.info("✅ Firebase initialized with default credentials");
                }
                
                FirebaseApp.initializeApp(options);
                logger.info("✅ Firebase Admin SDK initialized for project: {}", projectId);
            }
        } catch (IOException e) {
            logger.warn("⚠️ Firebase not initialized: {}. Using PostgreSQL auth only.", e.getMessage());
        }
    }

    @Bean
    public FirebaseAuth firebaseAuth() {
        try {
            return FirebaseAuth.getInstance();
        } catch (Exception e) {
            logger.warn("⚠️ FirebaseAuth not available, using PostgreSQL auth");
            return null;
        }
    }
}
