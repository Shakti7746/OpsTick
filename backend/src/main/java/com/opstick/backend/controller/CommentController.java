package com.opstick.backend.controller;

import com.opstick.backend.dto.CommentResponse;
import com.opstick.backend.dto.CreateCommentRequest;
import com.opstick.backend.entity.User;
import com.opstick.backend.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/issues/{issueId}/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @PostMapping
    public ResponseEntity<CommentResponse> add(
            @PathVariable Long issueId,
            @Valid @RequestBody CreateCommentRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(commentService.addComment(issueId, request, currentUser));
    }

    @GetMapping
    public ResponseEntity<List<CommentResponse>> list(
            @PathVariable Long issueId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(commentService.getComments(issueId, currentUser));
    }
}