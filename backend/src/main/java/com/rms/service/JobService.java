package com.rms.service;

import com.rms.dto.CreateJobRequest;
import com.rms.dto.JobResponse;
import com.rms.dto.UpdateJobRequest;
import com.rms.entity.Company;
import com.rms.entity.Job;
import com.rms.entity.Skill;
import com.rms.enums.JobStatus;
import com.rms.exception.ResourceNotFoundException;
import com.rms.repository.CompanyRepository;
import com.rms.repository.JobRepository;
import com.rms.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final SkillRepository skillRepository;

    @Transactional(readOnly = true)
    public Page<JobResponse> getAllOpenJobs(Pageable pageable) {
        return jobRepository.findByStatus(JobStatus.OPEN, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<JobResponse> searchJobs(String keyword, Pageable pageable) {
        return jobRepository.searchJobs(keyword, JobStatus.OPEN, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));
        return toResponse(job);
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getJobsByRecruiter(String keycloakId) {
        return jobRepository.findByPostedBy(keycloakId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public JobResponse createJob(CreateJobRequest request, String recruiterId) {
        Company company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", request.getCompanyId()));

        // Verify the recruiter owns this company
        if (!company.getCreatedBy().equals(recruiterId)) {
            throw new IllegalStateException("You can only post jobs under your own company");
        }

        Set<Skill> skills = new HashSet<>();
        if (request.getSkillIds() != null && !request.getSkillIds().isEmpty()) {
            skills.addAll(skillRepository.findByIdIn(request.getSkillIds()));
        }
        if (request.getSkills() != null && !request.getSkills().isEmpty()) {
            for (String sName : request.getSkills()) {
                if (sName != null && !sName.isBlank()) {
                    Skill s = skillRepository.findByName(sName.trim())
                            .orElseGet(() -> skillRepository.save(Skill.builder().name(sName.trim()).build()));
                    skills.add(s);
                }
            }
        }

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .type(request.getType())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .company(company)
                .postedBy(recruiterId)
                .status(JobStatus.OPEN)
                .skills(skills)
                .build();

        return toResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse updateJob(Long id, UpdateJobRequest request, String recruiterId) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));

        if (!job.getPostedBy().equals(recruiterId)) {
            throw new IllegalStateException("You can only edit your own job postings");
        }

        if (request.getTitle() != null) job.setTitle(request.getTitle());
        if (request.getDescription() != null) job.setDescription(request.getDescription());
        if (request.getLocation() != null) job.setLocation(request.getLocation());
        if (request.getType() != null) job.setType(request.getType());
        if (request.getSalaryMin() != null) job.setSalaryMin(request.getSalaryMin());
        if (request.getSalaryMax() != null) job.setSalaryMax(request.getSalaryMax());
        if (request.getStatus() != null) job.setStatus(JobStatus.valueOf(request.getStatus()));

        if (request.getSkillIds() != null || request.getSkills() != null) {
            Set<Skill> skills = new HashSet<>();
            if (request.getSkillIds() != null && !request.getSkillIds().isEmpty()) {
                skills.addAll(skillRepository.findByIdIn(request.getSkillIds()));
            }
            if (request.getSkills() != null && !request.getSkills().isEmpty()) {
                for (String sName : request.getSkills()) {
                    if (sName != null && !sName.isBlank()) {
                        Skill s = skillRepository.findByName(sName.trim())
                                .orElseGet(() -> skillRepository.save(Skill.builder().name(sName.trim()).build()));
                        skills.add(s);
                    }
                }
            }
            job.setSkills(skills);
        }

        return toResponse(jobRepository.save(job));
    }

    @Transactional
    public void deleteJob(Long id, String recruiterId) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));

        if (!job.getPostedBy().equals(recruiterId)) {
            throw new IllegalStateException("You can only delete your own job postings");
        }

        jobRepository.delete(job);
    }

    private JobResponse toResponse(Job job) {
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .type(job.getType())
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .companyId(job.getCompany().getId())
                .companyName(job.getCompany().getName())
                .companyLogoUrl(job.getCompany().getLogoUrl())
                .postedBy(job.getPostedBy())
                .status(job.getStatus())
                .skills(job.getSkills().stream().map(Skill::getName).collect(Collectors.toSet()))
                .applicationCount(job.getApplications() != null ? job.getApplications().size() : 0)
                .createdAt(job.getCreatedAt())
                .updatedAt(job.getUpdatedAt())
                .build();
    }
}
