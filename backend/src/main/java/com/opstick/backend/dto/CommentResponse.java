package com.opstick.backend.dto;

import java.time.Instant;

public record CommentResponse(
        Long id,
        Long issueId,
        Long authorId,
        String authorName,
        String body,
        Instant createdAt,
        Instant updatedAt) {
}