package com.jobportal.repository;

import com.jobportal.model.JobPosting;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface JobPostingRepository extends JpaRepository<JobPosting, Long> {
    
    // Search by title, description, or company
    @Query("SELECT j FROM JobPosting j WHERE " +
           "LOWER(j.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(j.description) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(j.company) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(j.requirements) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<JobPosting> findBySearchTerm(@Param("search") String search);
    
    // Search by location
    List<JobPosting> findByLocationContainingIgnoreCase(String location);
    
    // Search by company
    List<JobPosting> findByCompanyContainingIgnoreCase(String company);
    
    // Search by job type
    List<JobPosting> findByJobType(JobPosting.JobType jobType);
    
    // Complex search with multiple filters
    @Query("SELECT j FROM JobPosting j WHERE " +
           "(:search IS NULL OR :search = '' OR " +
           " LOWER(j.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(j.description) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(j.company) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(j.requirements) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:location IS NULL OR :location = '' OR " +
           " LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
           "(:company IS NULL OR :company = '' OR " +
           " LOWER(j.company) LIKE LOWER(CONCAT('%', :company, '%'))) AND " +
           "(:jobType IS NULL OR j.jobType = :jobType)")
    List<JobPosting> findJobsWithFilters(
        @Param("search") String search,
        @Param("location") String location, 
        @Param("company") String company,
        @Param("jobType") JobPosting.JobType jobType
    );
    
    // Paginated version of complex search
    @Query("SELECT j FROM JobPosting j WHERE " +
           "(:search IS NULL OR :search = '' OR " +
           " LOWER(j.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(j.description) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(j.company) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(j.requirements) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:location IS NULL OR :location = '' OR " +
           " LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
           "(:company IS NULL OR :company = '' OR " +
           " LOWER(j.company) LIKE LOWER(CONCAT('%', :company, '%'))) AND " +
           "(:jobType IS NULL OR j.jobType = :jobType)")
    Page<JobPosting> findJobsWithFiltersPageable(
        @Param("search") String search,
        @Param("location") String location, 
        @Param("company") String company,
        @Param("jobType") JobPosting.JobType jobType,
        Pageable pageable
    );
    
    // Get all jobs ordered by different criteria
    List<JobPosting> findAllByOrderByPostedDateDesc(); // Newest first
    List<JobPosting> findAllByOrderByPostedDateAsc(); // Oldest first
    List<JobPosting> findAllByOrderByCompanyAsc(); // Company A-Z
    List<JobPosting> findAllByOrderByTitleAsc(); // Title A-Z
    
    // Referral jobs queries
    List<JobPosting> findByIsReferralJobTrue();
    List<JobPosting> findByIsReferralJobTrueOrderByPostedDateDesc();
    
    // Admin stats query
    @Query("SELECT COUNT(DISTINCT j.company) FROM JobPosting j")
    long countDistinctCompanies();
}