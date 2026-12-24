package com.opstick.backend.dto;

import java.time.Instant;

public record WorkspaceMemberResponse(Long userId, String fullName, String email, String role, Instant joinedAt) {
}