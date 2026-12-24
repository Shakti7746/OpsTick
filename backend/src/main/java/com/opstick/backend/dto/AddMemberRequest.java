package com.opstick.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AddMemberRequest(
    @NotBlank @Email String email,
    @NotBlank String role // ADMIN, PROJECT_MANAGER, MEMBER
) {}