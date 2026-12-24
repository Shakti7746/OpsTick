package com.opstick.backend.dto;

import java.time.Instant;

public record WorkspaceResponse(Long id, String name, String slug, String role, Instant createdAt) {}