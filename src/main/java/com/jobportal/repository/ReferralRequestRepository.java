package com.jobportal.repository;

import com.jobportal.model.ReferralRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReferralRequestRepository extends JpaRepository<ReferralRequest, Long> {
    List<ReferralRequest> findByJobId(Long jobId);
    List<ReferralRequest> findByCandidateId(Long candidateId);
    List<ReferralRequest> findByStatus(ReferralRequest.ReferralStatus status);
    Optional<ReferralRequest> findByJobIdAndCandidateId(Long jobId, Long candidateId);
    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);
    List<ReferralRequest> findAllByOrderByCreatedAtDesc();
}
