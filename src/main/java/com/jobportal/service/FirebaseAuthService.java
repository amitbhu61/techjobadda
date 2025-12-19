package com.jobportal.service;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.google.firebase.auth.UserRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class FirebaseAuthService {

    private static final Logger logger = LoggerFactory.getLogger(FirebaseAuthService.class);

    @Autowired(required = false)
    private FirebaseAuth firebaseAuth;

    /**
     * Verify Firebase ID token from frontend
     */
    public FirebaseToken verifyIdToken(String idToken) {
        if (firebaseAuth == null) {
            logger.warn("Firebase Auth not initialized");
            return null;
        }
        
        try {
            FirebaseToken decodedToken = firebaseAuth.verifyIdToken(idToken);
            logger.debug("Token verified for user: {}", decodedToken.getUid());
            return decodedToken;
        } catch (FirebaseAuthException e) {
            logger.error("Error verifying token: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Get user by UID
     */
    public UserRecord getUserByUid(String uid) {
        if (firebaseAuth == null) {
            return null;
        }
        
        try {
            return firebaseAuth.getUser(uid);
        } catch (FirebaseAuthException e) {
            logger.error("Error getting user: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Get user by email
     */
    public UserRecord getUserByEmail(String email) {
        if (firebaseAuth == null) {
            return null;
        }
        
        try {
            return firebaseAuth.getUserByEmail(email);
        } catch (FirebaseAuthException e) {
            logger.error("Error getting user by email: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Create custom token for user (for backend-initiated auth)
     */
    public String createCustomToken(String uid) {
        if (firebaseAuth == null) {
            return null;
        }
        
        try {
            return firebaseAuth.createCustomToken(uid);
        } catch (FirebaseAuthException e) {
            logger.error("Error creating custom token: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Create custom token with additional claims
     */
    public String createCustomTokenWithClaims(String uid, Map<String, Object> claims) {
        if (firebaseAuth == null) {
            return null;
        }
        
        try {
            return firebaseAuth.createCustomToken(uid, claims);
        } catch (FirebaseAuthException e) {
            logger.error("Error creating custom token with claims: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Set custom user claims (roles, permissions)
     */
    public boolean setUserClaims(String uid, String role) {
        if (firebaseAuth == null) {
            return false;
        }
        
        try {
            Map<String, Object> claims = new HashMap<>();
            claims.put("role", role);
            claims.put("admin", "ADMIN".equals(role));
            
            firebaseAuth.setCustomUserClaims(uid, claims);
            logger.info("Custom claims set for user: {} with role: {}", uid, role);
            return true;
        } catch (FirebaseAuthException e) {
            logger.error("Error setting custom claims: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Delete user from Firebase
     */
    public boolean deleteUser(String uid) {
        if (firebaseAuth == null) {
            return false;
        }
        
        try {
            firebaseAuth.deleteUser(uid);
            logger.info("User deleted from Firebase: {}", uid);
            return true;
        } catch (FirebaseAuthException e) {
            logger.error("Error deleting user: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Check if Firebase is available
     */
    public boolean isFirebaseAvailable() {
        return firebaseAuth != null;
    }
}
