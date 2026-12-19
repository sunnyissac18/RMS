package com.rms.service;

import com.rms.dto.ProfileResponse;
import com.rms.dto.UpdateProfileRequest;
import com.rms.entity.UserProfile;
import com.rms.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;

    /**
     * Get or auto-create a profile for the current user.
     * On first login the profile is seeded from the JWT claims.
     */
    @Transactional
    public ProfileResponse getOrCreateProfile(Jwt jwt) {
        String keycloakId = jwt.getSubject();
        UserProfile profile = userProfileRepository.findByKeycloakId(keycloakId)
                .orElseGet(() -> {
                    UserProfile newProfile = UserProfile.builder()
                            .keycloakId(keycloakId)
                            .fullName(jwt.getClaimAsString("name"))
                            .email(jwt.getClaimAsString("email"))
                            .role(extractRole(jwt))
                            .build();
                    return userProfileRepository.save(newProfile);
                });

        return toResponse(profile);
    }

    @Transactional
    public ProfileResponse updateProfile(String keycloakId, UpdateProfileRequest request) {
        UserProfile profile = userProfileRepository.findByKeycloakId(keycloakId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        if (request.getFullName() != null) profile.setFullName(request.getFullName());
        if (request.getPhone() != null) profile.setPhone(request.getPhone());
        if (request.getResumeUrl() != null) profile.setResumeUrl(request.getResumeUrl());
        if (request.getHeadline() != null) profile.setHeadline(request.getHeadline());
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getSkills() != null) {
            if (request.getSkills() instanceof List) {
                profile.setSkills(String.join(", ", (List<String>) request.getSkills()));
            } else {
                profile.setSkills(request.getSkills().toString());
            }
        }

        return toResponse(userProfileRepository.save(profile));
    }

    @Transactional(readOnly = true)
    public List<ProfileResponse> getAllProfiles() {
        return userProfileRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long getUserCount() {
        return userProfileRepository.count();
    }

    private String extractRole(Jwt jwt) {
        var realmAccess = jwt.getClaimAsMap("realm_access");
        if (realmAccess != null) {
            @SuppressWarnings("unchecked")
            var roles = (List<String>) realmAccess.get("roles");
            if (roles != null) {
                if (roles.contains("admin")) return "admin";
                if (roles.contains("recruiter")) return "recruiter";
                if (roles.contains("candidate")) return "candidate";
            }
        }
        return "candidate";
    }

    private ProfileResponse toResponse(UserProfile profile) {
        List<String> skillList = java.util.Collections.emptyList();
        if (profile.getSkills() != null && !profile.getSkills().isBlank()) {
            skillList = java.util.Arrays.stream(profile.getSkills().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
        }

        return ProfileResponse.builder()
                .id(profile.getId())
                .keycloakId(profile.getKeycloakId())
                .fullName(profile.getFullName())
                .email(profile.getEmail())
                .phone(profile.getPhone())
                .resumeUrl(profile.getResumeUrl())
                .role(profile.getRole())
                .headline(profile.getHeadline())
                .bio(profile.getBio())
                .skills(skillList)
                .createdAt(profile.getCreatedAt())
                .build();
    }
}
