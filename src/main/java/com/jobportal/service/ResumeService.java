//import necessary packages
package com.jobportal.service;
import com.jobportal.model.Resume;
import com.jobportal.model.User;
import com.jobportal.repository.ResumeRepository;
import com.jobportal.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
// === SERVICES ===
@Service
public class ResumeService {
    @Autowired private ResumeRepository resumeRepository;
    @Autowired private UserRepository userRepository;

    // New authenticated methods
    public Resume saveResume(Resume resume, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        resume.setCandidateId(user.getId());
        resume.setUploadDate(java.time.LocalDate.now());
        return resumeRepository.save(resume);
    }

    public List<Resume> getUserResumes(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        return resumeRepository.findByCandidateId(user.getId()).stream().toList();
    }

    public Resume getResumeById(Long id, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Resume resume = resumeRepository.findById(id).orElseThrow();
        
        // Check if user owns this resume
        if (!resume.getCandidateId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }
        
        return resume;
    }

    public void deleteResume(Long id, String username) {
        Resume resume = getResumeById(id, username); // This checks ownership
        resumeRepository.delete(resume);
    }

    // Legacy methods for backward compatibility
    public Resume saveOrUpdateStructuredResume(Resume resume) {
        resume.setUploadDate(java.time.LocalDate.now());
        return resumeRepository.save(resume);
    }

    public Resume getStructuredResume(Long candidateId) {
        return resumeRepository.findByCandidateId(candidateId).orElseThrow();
    }

    public void deleteResume(Long candidateId) {
        resumeRepository.findByCandidateId(candidateId)
            .ifPresent(resumeRepository::delete);
    }

    public List<Resume> getAllResumes() {
        return resumeRepository.findAll();
    }
}
