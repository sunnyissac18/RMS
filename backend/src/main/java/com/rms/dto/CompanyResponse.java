package com.rms.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class CompanyResponse {

    private Long id;
    private String name;
    private String description;
    private String website;
    private String logoUrl;
    private String createdBy;
    private int jobCount;
    private LocalDateTime createdAt;
}
