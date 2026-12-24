package com.opstick.backend.dto;

import java.time.Instant;

public record IssueResponse(
        Long id,
        Long projectId,
        String title,
        String description,
        String status,
        String priority,
        Long reporterId,
        Long assigneeId,
        Integer version,
        Instant createdAt,
        Instant updatedAt) {
}