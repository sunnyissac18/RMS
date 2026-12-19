package com.rms.controller;

import com.rms.dto.ApplicationResponse;
import com.rms.dto.CreateApplicationRequest;
import com.rms.dto.UpdateApplicationStatusRequest;
import com.rms.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    /** Candidate — submit a job application. Applicant ID from JWT, not body. */
    @PostMapping
    public ResponseEntity<ApplicationResponse> apply(
            @Valid @RequestBody CreateApplicationRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        ApplicationResponse response = applicationService.apply(request, jwt.getSubject());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /** Candidate — view own applications. */
    @GetMapping("/my")
    public ResponseEntity<List<ApplicationResponse>> getMyApplications(
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(applicationService.getMyApplications(jwt.getSubject()));
    }

    /** Recruiter — view all applications for a specific job. */
    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<ApplicationResponse>> getApplicationsForJob(
            @PathVariable Long jobId,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(applicationService.getApplicationsForJob(jobId, jwt.getSubject()));
    }

    /** Recruiter — update the status of an application (shortlist, reject, accept). */
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApplicationResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateApplicationStatusRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(applicationService.updateStatus(id, request, jwt.getSubject()));
    }
}
