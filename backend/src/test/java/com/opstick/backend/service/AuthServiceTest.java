package com.opstick.backend.service;

import com.opstick.backend.dto.AuthResponse;
import com.opstick.backend.dto.LoginRequest;
import com.opstick.backend.dto.RegisterRequest;
import com.opstick.backend.entity.User;
import com.opstick.backend.repository.UserRepository;
import com.opstick.backend.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;

    @InjectMocks private AuthService authService;

    @Test
    void register_Success() {
        RegisterRequest req = new RegisterRequest("Shakti", "shakti@opstick.com", "password123");
        User saved = User.builder().id(1L).fullName("Shakti").email("shakti@opstick.com").passwordHash("hashed").build();

        when(userRepository.existsByEmail("shakti@opstick.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenReturn(saved);
        when(jwtService.generateToken(1L, "shakti@opstick.com")).thenReturn("jwt-token");

        AuthResponse res = authService.register(req);

        assertEquals("jwt-token", res.accessToken());
        assertEquals("Bearer", res.tokenType());
        assertEquals("shakti@opstick.com", res.user().email());
    }

    @Test
    void register_DuplicateEmail_Throws() {
        RegisterRequest req = new RegisterRequest("Shakti", "dup@opstick.com", "password123");
        when(userRepository.existsByEmail("dup@opstick.com")).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any());
    }

    @Test
    void login_InvalidPassword_Throws() {
        User user = User.builder().id(1L).email("shakti@opstick.com").passwordHash("hashed").build();
        when(userRepository.findByEmail("shakti@opstick.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrongpass", "hashed")).thenReturn(false);

        assertThrows(IllegalArgumentException.class,
                () -> authService.login(new LoginRequest("shakti@opstick.com", "wrongpass")));
    }
}