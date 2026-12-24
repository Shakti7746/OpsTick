package com.opstick.backend.service;

import com.opstick.backend.dto.*;
import com.opstick.backend.entity.*;
import com.opstick.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class IssueService {

    private static final Set<String> VALID_STATUSES = Set.of("TO_DO", "IN_PROGRESS", "IN_REVIEW", "DONE");
    private static final Set<String> VALID_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH");

    private final IssueRepository issueRepository;
    private final ProjectRepository projectRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;

    @Transactional
    public IssueResponse createIssue(Long projectId, CreateIssueRequest request, User currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        if (!memberRepository.existsByWorkspaceIdAndUserId(project.getWorkspace().getId(), currentUser.getId())) {
            throw new SecurityException("You are not a member of this project's workspace");
        }

        String priority = request.priority() == null ? "MEDIUM" : request.priority().toUpperCase();
        if (!VALID_PRIORITIES.contains(priority)) {
            throw new IllegalArgumentException("Invalid priority. Must be LOW, MEDIUM, or HIGH");
        }

        User assignee = null;
        if (request.assigneeId() != null) {
            assignee = userRepository.findById(request.assigneeId())
                    .orElseThrow(() -> new IllegalArgumentException("Assignee user not found"));
        }

        Issue saved = issueRepository.save(Issue.builder()
                .project(project)
                .title(request.title().trim())
                .description(request.description())
                .status("TO_DO")
                .priority(priority)
                .reporter(currentUser)
                .assignee(assignee)
                .build());

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<IssueResponse> getIssues(
            Long projectId, String status, String priority, Long assigneeId, Pageable pageable, User currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        if (!memberRepository.existsByWorkspaceIdAndUserId(project.getWorkspace().getId(), currentUser.getId())) {
            throw new SecurityException("You are not a member of this project's workspace");
        }

        return issueRepository.findFiltered(
                projectId,
                status == null ? null : status.toUpperCase(),
                priority == null ? null : priority.toUpperCase(),
                assigneeId,
                pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public IssueResponse getIssue(Long issueId, User currentUser) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found"));

        if (!memberRepository.existsByWorkspaceIdAndUserId(issue.getProject().getWorkspace().getId(),
                currentUser.getId())) {
            throw new SecurityException("You are not a member of this workspace");
        }
        return toResponse(issue);
    }

    @Transactional
    public IssueResponse updateIssue(Long issueId, UpdateIssueRequest request, User currentUser) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found"));

        if (!memberRepository.existsByWorkspaceIdAndUserId(issue.getProject().getWorkspace().getId(),
                currentUser.getId())) {
            throw new SecurityException("You are not a member of this workspace");
        }

        if (!issue.getVersion().equals(request.version())) {
            throw new IllegalArgumentException("Issue was modified by another user. Please refresh and try again.");
        }

        if (request.title() != null)
            issue.setTitle(request.title().trim());
        if (request.description() != null)
            issue.setDescription(request.description());
        if (request.status() != null) {
            String s = request.status().toUpperCase();
            if (!VALID_STATUSES.contains(s))
                throw new IllegalArgumentException("Invalid status");
            issue.setStatus(s);
        }
        if (request.priority() != null) {
            String p = request.priority().toUpperCase();
            if (!VALID_PRIORITIES.contains(p))
                throw new IllegalArgumentException("Invalid priority");
            issue.setPriority(p);
        }
        if (request.assigneeId() != null) {
            User assignee = userRepository.findById(request.assigneeId())
                    .orElseThrow(() -> new IllegalArgumentException("Assignee user not found"));
            issue.setAssignee(assignee);
        }

        return toResponse(issueRepository.save(issue));
    }

    @Transactional
    public void deleteIssue(Long issueId, User currentUser) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found"));

        WorkspaceMember member = memberRepository
                .findByWorkspaceIdAndUserId(issue.getProject().getWorkspace().getId(), currentUser.getId())
                .orElseThrow(() -> new SecurityException("You are not a member of this workspace"));

        boolean isPrivileged = "ADMIN".equals(member.getRole()) || "PROJECT_MANAGER".equals(member.getRole());
        boolean isReporter = issue.getReporter().getId().equals(currentUser.getId());
        if (!isPrivileged && !isReporter) {
            throw new SecurityException("You do not have permission to delete this issue");
        }
        issueRepository.delete(issue);
    }

    private IssueResponse toResponse(Issue i) {
        return new IssueResponse(
                i.getId(),
                i.getProject().getId(),
                i.getTitle(),
                i.getDescription(),
                i.getStatus(),
                i.getPriority(),
                i.getReporter().getId(),
                i.getAssignee() == null ? null : i.getAssignee().getId(),
                i.getVersion(),
                i.getCreatedAt(),
                i.getUpdatedAt());
    }
}