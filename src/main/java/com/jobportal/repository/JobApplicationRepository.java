package com.jobportal.repository;

import com.jobportal.model.JobApplication;
import com.jobportal.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUserOrderByAppliedAtDesc(User user);
    List<JobApplication> findByUserIdOrderByAppliedAtDesc(Long userId);
    long countByUserId(Long userId);
}
