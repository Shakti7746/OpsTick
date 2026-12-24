package com.opstick.backend.controller;

import com.opstick.backend.dto.*;
import com.opstick.backend.entity.User;
import com.opstick.backend.service.WorkspaceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/workspaces")
@RequiredArgsConstructor
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    @PostMapping
    public ResponseEntity<WorkspaceResponse> create(
            @Valid @RequestBody CreateWorkspaceRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED).body(workspaceService.createWorkspace(request, currentUser));
    }

    @GetMapping
    public ResponseEntity<List<WorkspaceResponse>> listMine(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(workspaceService.getMyWorkspaces(currentUser));
    }

    @PostMapping("/{workspaceId}/members")
    public ResponseEntity<WorkspaceMemberResponse> addMember(
            @PathVariable Long workspaceId,
            @Valid @RequestBody AddMemberRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(workspaceService.addMember(workspaceId, request, currentUser));
    }

    @GetMapping("/{workspaceId}/members")
    public ResponseEntity<List<WorkspaceMemberResponse>> listMembers(
            @PathVariable Long workspaceId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(workspaceService.getMembers(workspaceId, currentUser));
    }
}