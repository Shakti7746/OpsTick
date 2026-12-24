package com.opstick.backend.controller;

import com.opstick.backend.dto.CreateProjectRequest;
import com.opstick.backend.dto.ProjectResponse;
import com.opstick.backend.entity.User;
import com.opstick.backend.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping("/workspaces/{workspaceId}/projects")
    public ResponseEntity<ProjectResponse> create(
            @PathVariable Long workspaceId,
            @Valid @RequestBody CreateProjectRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(projectService.createProject(workspaceId, request, currentUser));
    }

    @GetMapping("/workspaces/{workspaceId}/projects")
    public ResponseEntity<List<ProjectResponse>> listByWorkspace(
            @PathVariable Long workspaceId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(projectService.getProjectsByWorkspace(workspaceId, currentUser));
    }

    @GetMapping("/projects/{projectId}")
    public ResponseEntity<ProjectResponse> getOne(
            @PathVariable Long projectId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(projectService.getProject(projectId, currentUser));
    }
}