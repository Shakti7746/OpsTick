package com.opstick.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateIssueRequest(
    @Size(max = 200) String title,
    String description,
    String status,     // TO_DO, IN_PROGRESS, IN_REVIEW, DONE
    String priority,   // LOW, MEDIUM, HIGH
    Long assigneeId,
    @NotNull Integer version
) {}
