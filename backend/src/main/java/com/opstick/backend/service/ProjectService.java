package com.opstick.backend.service;

import com.opstick.backend.dto.CreateProjectRequest;
import com.opstick.backend.dto.ProjectResponse;
import com.opstick.backend.entity.Project;
import com.opstick.backend.entity.User;
import com.opstick.backend.entity.WorkspaceMember;
import com.opstick.backend.repository.ProjectRepository;
import com.opstick.backend.repository.WorkspaceMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final WorkspaceMemberRepository memberRepository;

    @Transactional
    public ProjectResponse createProject(Long workspaceId, CreateProjectRequest request, User currentUser) {
        WorkspaceMember member = memberRepository.findByWorkspaceIdAndUserId(workspaceId, currentUser.getId())
                .orElseThrow(() -> new SecurityException("You are not a member of this workspace"));

        if (!"ADMIN".equals(member.getRole()) && !"PROJECT_MANAGER".equals(member.getRole())) {
            throw new SecurityException("Only ADMIN or PROJECT_MANAGER can create projects");
        }

        String key = request.projectKey().toUpperCase().trim();
        if (projectRepository.existsByWorkspaceIdAndProjectKey(workspaceId, key)) {
            throw new IllegalArgumentException("Project key already exists in this workspace: " + key);
        }

        Project saved = projectRepository.save(Project.builder()
                .workspace(member.getWorkspace())
                .name(request.name().trim())
                .projectKey(key)
                .description(request.description())
                .createdBy(currentUser)
                .build());

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getProjectsByWorkspace(Long workspaceId, User currentUser) {
        if (!memberRepository.existsByWorkspaceIdAndUserId(workspaceId, currentUser.getId())) {
            throw new SecurityException("You are not a member of this workspace");
        }
        return projectRepository.findByWorkspaceId(workspaceId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProject(Long projectId, User currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        if (!memberRepository.existsByWorkspaceIdAndUserId(project.getWorkspace().getId(), currentUser.getId())) {
            throw new SecurityException("You are not a member of this project's workspace");
        }
        return toResponse(project);
    }

    private ProjectResponse toResponse(Project p) {
        return new ProjectResponse(
                p.getId(), p.getWorkspace().getId(), p.getName(), p.getProjectKey(), p.getDescription(),
                p.getCreatedAt());
    }
}