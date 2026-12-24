package com.opstick.backend.service;

import com.opstick.backend.dto.CommentResponse;
import com.opstick.backend.dto.CreateCommentRequest;
import com.opstick.backend.entity.Comment;
import com.opstick.backend.entity.Issue;
import com.opstick.backend.entity.User;
import com.opstick.backend.repository.CommentRepository;
import com.opstick.backend.repository.IssueRepository;
import com.opstick.backend.repository.WorkspaceMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final IssueRepository issueRepository;
    private final WorkspaceMemberRepository memberRepository;

    @Transactional
    public CommentResponse addComment(Long issueId, CreateCommentRequest request, User currentUser) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found"));

        if (!memberRepository.existsByWorkspaceIdAndUserId(issue.getProject().getWorkspace().getId(), currentUser.getId())) {
            throw new SecurityException("You are not a member of this workspace");
        }

        Comment saved = commentRepository.save(Comment.builder()
                .issue(issue)
                .author(currentUser)
                .body(request.body().trim())
                .build());

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(Long issueId, User currentUser) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found"));

        if (!memberRepository.existsByWorkspaceIdAndUserId(issue.getProject().getWorkspace().getId(), currentUser.getId())) {
            throw new SecurityException("You are not a member of this workspace");
        }

        return commentRepository.findByIssueIdOrderByCreatedAtAsc(issueId).stream()
                .map(this::toResponse)
                .toList();
    }

    private CommentResponse toResponse(Comment c) {
        return new CommentResponse(
                c.getId(),
                c.getIssue().getId(),
                c.getAuthor().getId(),
                c.getAuthor().getFullName(),
                c.getBody(),
                c.getCreatedAt(),
                c.getUpdatedAt()
        );
    }
}