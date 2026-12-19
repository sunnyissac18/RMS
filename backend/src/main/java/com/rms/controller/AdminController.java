package com.rms.controller;

import com.rms.dto.ProfileResponse;
import com.rms.repository.ApplicationRepository;
import com.rms.repository.CompanyRepository;
import com.rms.repository.JobRepository;
import com.rms.service.UserProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserProfileService userProfileService;
    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final ApplicationRepository applicationRepository;

    /** Admin — dashboard statistics. */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userProfileService.getUserCount());
        stats.put("totalJobs", jobRepository.count());
        stats.put("totalCompanies", companyRepository.count());
        stats.put("totalApplications", applicationRepository.count());
        return ResponseEntity.ok(stats);
    }

    /** Admin — list all user profiles. */
    @GetMapping("/users")
    public ResponseEntity<List<ProfileResponse>> getAllUsers() {
        return ResponseEntity.ok(userProfileService.getAllProfiles());
    }
}
