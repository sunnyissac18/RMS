package com.rms.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {

    private String fullName;
    private String phone;
    private String resumeUrl;
    private String headline;
    private String bio;
    private Object skills;
}
