package com.opstick.backend.dto;

import java.time.Instant;

public record ProjectResponse(
    Long id,
    Long workspaceId,
    String name,
    String projectKey,
    String description,
    Instant createdAt
) {}