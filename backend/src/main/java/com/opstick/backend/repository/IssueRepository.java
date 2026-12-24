package com.opstick.backend.repository;

import com.opstick.backend.entity.Issue;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface IssueRepository extends JpaRepository<Issue, Long> {

    @Query("""
        SELECT i FROM Issue i
        WHERE i.project.id = :projectId
          AND (:status IS NULL OR i.status = :status)
          AND (:priority IS NULL OR i.priority = :priority)
          AND (:assigneeId IS NULL OR i.assignee.id = :assigneeId)
    """)
    Page<Issue> findFiltered(
            @Param("projectId") Long projectId,
            @Param("status") String status,
            @Param("priority") String priority,
            @Param("assigneeId") Long assigneeId,
            Pageable pageable
    );
}