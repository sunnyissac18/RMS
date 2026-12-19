package com.rms.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ProfileResponse {

    private Long id;
    private String keycloakId;
    private String fullName;
    private String email;
    private String phone;
    private String resumeUrl;
    private String role;
    private String headline;
    private String bio;
    private java.util.List<String> skills;
    private LocalDateTime createdAt;
}
