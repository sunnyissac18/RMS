package com.rms.repository;

import com.rms.entity.JobApplication;
import com.rms.enums.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByApplicantId(String keycloakId);

    List<JobApplication> findByJobId(Long jobId);

    Optional<JobApplication> findByJobIdAndApplicantId(Long jobId, String applicantId);

    boolean existsByJobIdAndApplicantId(Long jobId, String applicantId);

    long countByApplicantId(String keycloakId);

    long countByJobIdAndStatus(Long jobId, ApplicationStatus status);
}
