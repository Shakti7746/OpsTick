package com.opstick.backend.controller;

import com.opstick.backend.dto.*;
import com.opstick.backend.entity.User;
import com.opstick.backend.service.IssueService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class IssueController {

    private final IssueService issueService;

    @PostMapping("/projects/{projectId}/issues")
    public ResponseEntity<IssueResponse> create(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateIssueRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(issueService.createIssue(projectId, request, currentUser));
    }

    @GetMapping("/projects/{projectId}/issues")
    public ResponseEntity<Page<IssueResponse>> list(
            @PathVariable Long projectId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) Long assigneeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(issueService.getIssues(
                projectId, status, priority, assigneeId, PageRequest.of(page, size), currentUser));
    }

    @GetMapping("/issues/{issueId}")
    public ResponseEntity<IssueResponse> getOne(
            @PathVariable Long issueId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(issueService.getIssue(issueId, currentUser));
    }

    @PatchMapping("/issues/{issueId}")
    public ResponseEntity<IssueResponse> update(
            @PathVariable Long issueId,
            @Valid @RequestBody UpdateIssueRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(issueService.updateIssue(issueId, request, currentUser));
    }

    @DeleteMapping("/issues/{issueId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long issueId,
            @AuthenticationPrincipal User currentUser) {
        issueService.deleteIssue(issueId, currentUser);
        return ResponseEntity.noContent().build();
    }
}