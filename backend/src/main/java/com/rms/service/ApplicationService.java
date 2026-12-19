package com.rms.service;

import com.rms.dto.ApplicationResponse;
import com.rms.dto.CreateApplicationRequest;
import com.rms.dto.UpdateApplicationStatusRequest;
import com.rms.entity.Job;
import com.rms.entity.JobApplication;
import com.rms.entity.UserProfile;
import com.rms.enums.ApplicationStatus;
import com.rms.enums.JobStatus;
import com.rms.exception.ResourceNotFoundException;
import com.rms.repository.ApplicationRepository;
import com.rms.repository.JobRepository;
import com.rms.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserProfileRepository userProfileRepository;

    /**
     * Candidate applies for a job.
     * The applicantId comes from the JWT, never from the request body.
     */
    @Transactional
    public ApplicationResponse apply(CreateApplicationRequest request, String applicantId) {
        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", request.getJobId()));

        if (job.getStatus() != JobStatus.OPEN) {
            throw new IllegalStateException("This job is no longer accepting applications");
        }

        if (applicationRepository.existsByJobIdAndApplicantId(request.getJobId(), applicantId)) {
            throw new IllegalStateException("You have already applied for this job");
        }

        JobApplication application = JobApplication.builder()
                .job(job)
                .applicantId(applicantId)
                .coverLetter(request.getCoverLetter())
                .resumeUrl(request.getResumeUrl())
                .status(ApplicationStatus.PENDING)
                .build();

        return toResponse(applicationRepository.save(application));
    }

    /** Candidate views their own applications. */
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications(String applicantId) {
        return applicationRepository.findByApplicantId(applicantId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    /** Recruiter views applications for a specific job. */
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplicationsForJob(Long jobId, String recruiterId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", jobId));

        if (!job.getPostedBy().equals(recruiterId)) {
            throw new IllegalStateException("You can only view applications for your own job postings");
        }

        return applicationRepository.findByJobId(jobId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    /** Recruiter updates application status (shortlist, reject, accept, etc.). */
    @Transactional
    public ApplicationResponse updateStatus(Long applicationId,
                                            UpdateApplicationStatusRequest request,
                                            String recruiterId) {
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("com.rms.Application", "id", applicationId));

        Job job = application.getJob();
        if (!job.getPostedBy().equals(recruiterId)) {
            throw new IllegalStateException("You can only update applications for your own job postings");
        }

        application.setStatus(request.getStatus());
        return toResponse(applicationRepository.save(application));
    }

    private ApplicationResponse toResponse(JobApplication app) {
        // Try to get applicant profile info
        String applicantName = null;
        String applicantEmail = null;
        UserProfile profile = userProfileRepository.findByKeycloakId(app.getApplicantId()).orElse(null);
        if (profile != null) {
            applicantName = profile.getFullName();
            applicantEmail = profile.getEmail();
        }

        return ApplicationResponse.builder()
                .id(app.getId())
                .jobId(app.getJob().getId())
                .jobTitle(app.getJob().getTitle())
                .companyName(app.getJob().getCompany().getName())
                .applicantId(app.getApplicantId())
                .applicantName(applicantName)
                .applicantEmail(applicantEmail)
                .coverLetter(app.getCoverLetter())
                .resumeUrl(app.getResumeUrl())
                .status(app.getStatus())
                .appliedAt(app.getAppliedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }
}
