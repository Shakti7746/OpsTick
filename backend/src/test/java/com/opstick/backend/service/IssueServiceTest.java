package com.opstick.backend.service;

import com.opstick.backend.dto.UpdateIssueRequest;
import com.opstick.backend.entity.*;
import com.opstick.backend.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IssueServiceTest {

    @Mock private IssueRepository issueRepository;
    @Mock private ProjectRepository projectRepository;
    @Mock private WorkspaceMemberRepository memberRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private IssueService issueService;

    @Test
    void updateIssue_VersionMismatch_Throws() {
        Workspace ws = Workspace.builder().id(1L).build();
        Project project = Project.builder().id(1L).workspace(ws).build();
        User user = User.builder().id(1L).build();
        Issue issue = Issue.builder().id(10L).project(project).reporter(user).version(2).build();

        when(issueRepository.findById(10L)).thenReturn(Optional.of(issue));
        when(memberRepository.existsByWorkspaceIdAndUserId(1L, 1L)).thenReturn(true);

        UpdateIssueRequest staleReq = new UpdateIssueRequest(null, null, "DONE", null, null, 1);

        assertThrows(IllegalArgumentException.class, () -> issueService.updateIssue(10L, staleReq, user));
        verify(issueRepository, never()).save(any());
    }

    @Test
    void updateIssue_NonMember_ThrowsForbidden() {
        Workspace ws = Workspace.builder().id(1L).build();
        Project project = Project.builder().id(1L).workspace(ws).build();
        User outsider = User.builder().id(99L).build();
        Issue issue = Issue.builder().id(10L).project(project).version(0).build();

        when(issueRepository.findById(10L)).thenReturn(Optional.of(issue));
        when(memberRepository.existsByWorkspaceIdAndUserId(1L, 99L)).thenReturn(false);

        UpdateIssueRequest req = new UpdateIssueRequest(null, null, "IN_PROGRESS", null, null, 0);

        assertThrows(SecurityException.class, () -> issueService.updateIssue(10L, req, outsider));
    }
}