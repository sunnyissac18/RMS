package com.rms.dto;

import com.rms.enums.JobStatus;
import com.rms.enums.JobType;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Set;

@Data
@Builder
public class JobResponse {

    private Long id;
    private String title;
    private String description;
    private String location;
    private JobType type;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private Long companyId;
    private String companyName;
    private String companyLogoUrl;
    private String postedBy;
    private JobStatus status;
    private Set<String> skills;
    private int applicationCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
