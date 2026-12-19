package com.rms.controller;

import com.rms.dto.CompanyResponse;
import com.rms.dto.CreateCompanyRequest;
import com.rms.service.CompanyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;

    /** Public — list all companies. */
    @GetMapping
    public ResponseEntity<List<CompanyResponse>> getAllCompanies() {
        return ResponseEntity.ok(companyService.getAllCompanies());
    }

    /** Public — get company details. */
    @GetMapping("/{id}")
    public ResponseEntity<CompanyResponse> getCompanyById(@PathVariable Long id) {
        return ResponseEntity.ok(companyService.getCompanyById(id));
    }

    /** Recruiter — list own companies. */
    @GetMapping("/my")
    public ResponseEntity<List<CompanyResponse>> getMyCompanies(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(companyService.getMyCompanies(jwt.getSubject()));
    }

    /** Recruiter — create a new company. */
    @PostMapping
    public ResponseEntity<CompanyResponse> createCompany(
            @Valid @RequestBody CreateCompanyRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        CompanyResponse created = companyService.createCompany(request, jwt.getSubject());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /** Recruiter — update a company. */
    @PutMapping("/{id}")
    public ResponseEntity<CompanyResponse> updateCompany(
            @PathVariable Long id,
            @Valid @RequestBody CreateCompanyRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(companyService.updateCompany(id, request, jwt.getSubject()));
    }

    /** Recruiter — delete a company. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCompany(@PathVariable Long id,
                                               @AuthenticationPrincipal Jwt jwt) {
        companyService.deleteCompany(id, jwt.getSubject());
        return ResponseEntity.noContent().build();
    }
}
