package com.opstick.backend.service;

import com.opstick.backend.dto.*;
import com.opstick.backend.entity.User;
import com.opstick.backend.entity.Workspace;
import com.opstick.backend.entity.WorkspaceMember;
import com.opstick.backend.repository.UserRepository;
import com.opstick.backend.repository.WorkspaceMemberRepository;
import com.opstick.backend.repository.WorkspaceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class WorkspaceService {

    private static final Set<String> VALID_ROLES = Set.of("ADMIN", "PROJECT_MANAGER", "MEMBER");

    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;

    @Transactional
    public WorkspaceResponse createWorkspace(CreateWorkspaceRequest request, User currentUser) {
        String normalizedSlug = request.slug().toLowerCase().trim();
        if (workspaceRepository.existsBySlug(normalizedSlug)) {
            throw new IllegalArgumentException("Workspace slug is already taken");
        }

        Workspace workspace = workspaceRepository.save(Workspace.builder()
                .name(request.name().trim())
                .slug(normalizedSlug)
                .createdBy(currentUser)
                .build());

        memberRepository.save(WorkspaceMember.builder()
                .workspace(workspace)
                .user(currentUser)
                .role("ADMIN")
                .build());

        return new WorkspaceResponse(workspace.getId(), workspace.getName(), workspace.getSlug(), "ADMIN", workspace.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<WorkspaceResponse> getMyWorkspaces(User currentUser) {
        return memberRepository.findByUserId(currentUser.getId()).stream()
                .map(m -> new WorkspaceResponse(
                        m.getWorkspace().getId(),
                        m.getWorkspace().getName(),
                        m.getWorkspace().getSlug(),
                        m.getRole(),
                        m.getWorkspace().getCreatedAt()))
                .toList();
    }

    @Transactional
    public WorkspaceMemberResponse addMember(Long workspaceId, AddMemberRequest request, User currentUser) {
        WorkspaceMember requester = memberRepository.findByWorkspaceIdAndUserId(workspaceId, currentUser.getId())
                .orElseThrow(() -> new SecurityException("You are not a member of this workspace"));

        if (!"ADMIN".equals(requester.getRole())) {
            throw new SecurityException("Only workspace ADMIN can add members");
        }

        String role = request.role().toUpperCase();
        if (!VALID_ROLES.contains(role)) {
            throw new IllegalArgumentException("Invalid role. Must be ADMIN, PROJECT_MANAGER, or MEMBER");
        }

        User targetUser = userRepository.findByEmail(request.email().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("No user found with email: " + request.email()));

        if (memberRepository.existsByWorkspaceIdAndUserId(workspaceId, targetUser.getId())) {
            throw new IllegalArgumentException("User is already a member of this workspace");
        }

        WorkspaceMember saved = memberRepository.save(WorkspaceMember.builder()
                .workspace(requester.getWorkspace())
                .user(targetUser)
                .role(role)
                .build());

        return new WorkspaceMemberResponse(targetUser.getId(), targetUser.getFullName(), targetUser.getEmail(), saved.getRole(), saved.getJoinedAt());
    }

    @Transactional(readOnly = true)
    public List<WorkspaceMemberResponse> getMembers(Long workspaceId, User currentUser) {
        if (!memberRepository.existsByWorkspaceIdAndUserId(workspaceId, currentUser.getId())) {
            throw new SecurityException("You are not a member of this workspace");
        }

        return memberRepository.findByWorkspaceId(workspaceId).stream()
                .map(m -> new WorkspaceMemberResponse(
                        m.getUser().getId(),
                        m.getUser().getFullName(),
                        m.getUser().getEmail(),
                        m.getRole(),
                        m.getJoinedAt()))
                .toList();
    }
}