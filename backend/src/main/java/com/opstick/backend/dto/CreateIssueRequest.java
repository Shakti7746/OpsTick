package com.opstick.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateIssueRequest(
        @NotBlank @Size(max = 200) String title,
        String description,
        String priority, // LOW, MEDIUM, HIGH (defaults to MEDIUM)
        Long assigneeId) {
}