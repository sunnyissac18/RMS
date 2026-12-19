package com.rms.service;

import com.rms.dto.CompanyResponse;
import com.rms.dto.CreateCompanyRequest;
import com.rms.entity.Company;
import com.rms.exception.ResourceNotFoundException;
import com.rms.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;

    @Transactional(readOnly = true)
    public List<CompanyResponse> getAllCompanies() {
        return companyRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CompanyResponse getCompanyById(Long id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", id));
        return toResponse(company);
    }

    @Transactional(readOnly = true)
    public List<CompanyResponse> getMyCompanies(String keycloakId) {
        return companyRepository.findByCreatedBy(keycloakId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CompanyResponse createCompany(CreateCompanyRequest request, String recruiterId) {
        if (companyRepository.existsByCreatedBy(recruiterId)) {
            throw new IllegalStateException("You already have a registered company. A recruiter can only belong to one company.");
        }

        Company company = Company.builder()
                .name(request.getName())
                .description(request.getDescription())
                .website(request.getWebsite())
                .logoUrl(request.getLogoUrl())
                .createdBy(recruiterId)
                .build();

        return toResponse(companyRepository.save(company));
    }

    @Transactional
    public CompanyResponse updateCompany(Long id, CreateCompanyRequest request, String recruiterId) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", id));

        if (!company.getCreatedBy().equals(recruiterId)) {
            throw new IllegalStateException("You can only edit your own company");
        }

        if (request.getName() != null) company.setName(request.getName());
        if (request.getDescription() != null) company.setDescription(request.getDescription());
        if (request.getWebsite() != null) company.setWebsite(request.getWebsite());
        if (request.getLogoUrl() != null) company.setLogoUrl(request.getLogoUrl());

        return toResponse(companyRepository.save(company));
    }

    @Transactional
    public void deleteCompany(Long id, String recruiterId) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company", "id", id));

        if (!company.getCreatedBy().equals(recruiterId)) {
            throw new IllegalStateException("You can only delete your own company");
        }

        companyRepository.delete(company);
    }

    private CompanyResponse toResponse(Company company) {
        return CompanyResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .description(company.getDescription())
                .website(company.getWebsite())
                .logoUrl(company.getLogoUrl())
                .createdBy(company.getCreatedBy())
                .jobCount(company.getJobs() != null ? company.getJobs().size() : 0)
                .createdAt(company.getCreatedAt())
                .build();
    }
}
