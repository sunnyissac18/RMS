package com.rms.dto;

import com.rms.enums.JobType;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Set;

@Data
public class UpdateJobRequest {

    private String title;
    private String description;
    private String location;
    private JobType type;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private Set<Long> skillIds;
    private Set<String> skills;
    private String status;
}
