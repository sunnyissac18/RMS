package com.rms.controller;

import com.rms.dto.CreateJobRequest;
import com.rms.dto.JobResponse;
import com.rms.dto.UpdateJobRequest;
import com.rms.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    /** Public — browse all open jobs with optional keyword search. */
    @GetMapping
    public ResponseEntity<Page<JobResponse>> getJobs(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 12) Pageable pageable) {

        Page<JobResponse> jobs = (search != null && !search.isBlank())
                ? jobService.searchJobs(search, pageable)
                : jobService.getAllOpenJobs(pageable);

        return ResponseEntity.ok(jobs);
    }

    /** Public — view a single job posting. */
    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }

    /** Recruiter — get all jobs posted by the logged-in recruiter. */
    @GetMapping("/my")
    public ResponseEntity<List<JobResponse>> getMyJobs(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(jobService.getJobsByRecruiter(jwt.getSubject()));
    }

    /** Recruiter — create a new job posting. */
    @PostMapping
    public ResponseEntity<JobResponse> createJob(@Valid @RequestBody CreateJobRequest request,
                                                  @AuthenticationPrincipal Jwt jwt) {
        JobResponse created = jobService.createJob(request, jwt.getSubject());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /** Recruiter — update an existing job posting. */
    @PutMapping("/{id}")
    public ResponseEntity<JobResponse> updateJob(@PathVariable Long id,
                                                  @Valid @RequestBody UpdateJobRequest request,
                                                  @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(jobService.updateJob(id, request, jwt.getSubject()));
    }

    /** Recruiter — delete a job posting. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id,
                                           @AuthenticationPrincipal Jwt jwt) {
        jobService.deleteJob(id, jwt.getSubject());
        return ResponseEntity.noContent().build();
    }
}
