package com.rms.dto;

import com.rms.enums.JobType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Set;

@Data
public class CreateJobRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    private String location;

    @NotNull(message = "Job type is required")
    private JobType type;

    private BigDecimal salaryMin;
    private BigDecimal salaryMax;

    @NotNull(message = "Company ID is required")
    private Long companyId;

    private Set<Long> skillIds;
    private Set<String> skills;
}
