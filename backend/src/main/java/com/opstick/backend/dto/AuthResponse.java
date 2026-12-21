package com.opstick.backend.dto;

public record AuthResponse(String accessToken, String tokenType, UserResponse user) {}