package com.opstick.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateCommentRequest(
        @NotBlank(message = "Comment body cannot be empty") String body) {
}
