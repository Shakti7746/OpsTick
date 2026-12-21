1. Entity Relationship (ER) Diagram


users ──┐
          ├──► workspace_members ◄── workspaces
          │                              │
          │                              ▼
          │                           projects
          │                              │
          ├──────────────────────────────▼
          │                           issues
          │                              │
          └──────────────────────────────▼
                                     comments


2. Flyway V1 SQL Migration Script
    When you set up your Spring Boot project in OpsTick #2, you will save this exact file at:
    backend/src/main/resources/db/migration/V1__init_schema.sql

-- 1. Users Table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Workspaces (Tenants / Organizations)
CREATE TABLE workspaces (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    created_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_workspaces_creator FOREIGN KEY (created_by) REFERENCES users(id)
);

-- 3. Workspace Members (Join Table with Role-Based Access)
CREATE TABLE workspace_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'MEMBER', -- ADMIN, PROJECT_MANAGER, MEMBER
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_workspace_user UNIQUE (workspace_id, user_id),
    CONSTRAINT fk_wm_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    CONSTRAINT fk_wm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Projects (Belong to a Workspace)
CREATE TABLE projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    project_key VARCHAR(10) NOT NULL, -- e.g., 'OPS', 'WEB'
    description TEXT,
    created_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_workspace_project_key UNIQUE (workspace_id, project_key),
    CONSTRAINT fk_projects_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    CONSTRAINT fk_projects_creator FOREIGN KEY (created_by) REFERENCES users(id)
);

-- 5. Issues / Tasks (Belong to a Project)
CREATE TABLE issues (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'TO_DO',     -- TO_DO, IN_PROGRESS, IN_REVIEW, DONE
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',  -- LOW, MEDIUM, HIGH
    reporter_id BIGINT NOT NULL,
    assignee_id BIGINT NULL,
    version INT NOT NULL DEFAULT 0,                  -- For JPA @Version optimistic locking
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_issues_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    CONSTRAINT fk_issues_reporter FOREIGN KEY (reporter_id) REFERENCES users(id),
    CONSTRAINT fk_issues_assignee FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. Comments (Belong to an Issue)
CREATE TABLE comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_comments_issue FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE,
    CONSTRAINT fk_comments_author FOREIGN KEY (author_id) REFERENCES users(id)
);

-- Helpful Indexes for Fast Filtering & Pagination
CREATE INDEX idx_issues_project_status ON issues(project_id, status);
CREATE INDEX idx_issues_assignee ON issues(assignee_id);
CREATE INDEX idx_comments_issue ON comments(issue_id);



Rest api contracted--
___________________________


All endpoints live under the base path /api/v1, and every protected endpoint expects the header:
Authorization: Bearer <your_jwt_token>


1. Auth (Public Endpoints)  
Method         Endpoint                     Purpose                             RequestBody(JSON)
POST           /auth/register               Create a new user account           { "fullName": "Shakti", "email": "                                                                            s@opstick.com", "password": "..." }

POST           /auth/login                  Authenticate & get JWT              { "email": "s@opstick.com", "password": "..." }


Sample Login Response (200 OK):--

{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": 1,
    "fullName": "Shakti",
    "email": "s@opstick.com"
  }
}


2. Workspaces (Multi-Tenancy)

Method  Endpoint                        	Purpose                                 	    Access / Role

POST	/workspaces	                        Create a workspace (creator becomes ADMIN)	    Any logged-in user
GET	    /workspaces                     	List workspaces the current user belongs to	    Any logged-in user
POST	/workspaces/{workspaceId}/members	Invite/add a user by email + role	            ADMIN only
GET	    /workspaces/{workspaceId}/members	List all members in a workspace	                Any workspace member



3. Projects

Method	Endpoint	                         Purpose	                                        Access / Role

POST	/workspaces/{workspaceId}/projects	Create a new project (name, projectKey, description) ADMIN or PROJECT_MANAGER
GET	    /workspaces/{workspaceId}/projects	List all projects inside a workspace	          Any workspace member
GET	    /projects/{projectId}	            Get details for one project	                Member of parent workspace



4. Issues (Kanban Board & Filtering)


Method	 Endpoint	                    Purpose	                                    Notes

POST	 /projects/{projectId}/issues	Create a new issue	|title, description, priority, assigneeId (optional)
GET	    /projects/{projectId}/issues	List issues with filtering & pagination	    ||Query params: ?status=TO_DO&priority=HIGH&assigneeId=2&page=0&size=20
GET	     /issues/{issueId}	            Get single issue details	            Returns version for optimistic locking
PATCH	/issues/{issueId}	            Update title, status, priority, or assignee 	||Include version to prevent overwrite conflicts
DELETE	/issues/{issueId}	            Delete an issue	                     ||ADMIN, PROJECT_MANAGER, or reporter


Sample Create Issue Request (POST /projects/1/issues):

{
  "title": "Set up Flyway V1 migration",
  "description": "Add initial MySQL tables for users, workspaces, and issues",
  "priority": "HIGH",
  "assigneeId": 1
}


5. Comments

Method	Endpoint	                Purpose	                                            Access / Role
POST	/issues/{issueId}/comments	Add a comment ({ "body": "..." })	        Any member of parent workspace
GET	     /issues/{issueId}/comments	List all comments on an issue	            Any member of parent workspace


Standard Error Response Format

Keep all errors consistent using a @RestControllerAdvice global exception handler later so React always knows what to display:

{
  "timestamp": "2026-12-21T23:02:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Email is already registered",
  "path": "/api/v1/auth/register"
}


