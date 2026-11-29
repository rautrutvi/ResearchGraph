-- ==================================================
-- RESEARCHGRAPH DATABASE
-- MYSQL WORKBENCH SCHEMA AND DEMO DATA
-- ==================================================

CREATE DATABASE IF NOT EXISTS Researchdb;
USE Researchdb;

CREATE TABLE IF NOT EXISTS workspaces (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS research_groups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(50),
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nodes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(500) NOT NULL,
    link TEXT,
    preview TEXT,
    metadata LONGTEXT,
    category VARCHAR(255),
    group_id INT,
    x DOUBLE DEFAULT 0,
    y DOUBLE DEFAULT 0,
    created_by VARCHAR(100) NOT NULL DEFAULT 'user',
    created_why TEXT,
    run_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES research_groups(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS edges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    from_node INT NOT NULL,
    to_node INT NOT NULL,
    kind VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'suggested',
    created_by VARCHAR(100) DEFAULT 'user',
    created_why TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (from_node) REFERENCES nodes(id) ON DELETE CASCADE,
    FOREIGN KEY (to_node) REFERENCES nodes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tags (
    node_id INT NOT NULL,
    tag VARCHAR(255) NOT NULL,
    PRIMARY KEY (node_id, tag),
    FOREIGN KEY (node_id) REFERENCES nodes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    node_id INT NOT NULL,
    kind VARCHAR(50) NOT NULL DEFAULT 'note',
    text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (node_id) REFERENCES nodes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS agent_runs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    agent_name VARCHAR(255) NOT NULL,
    task_type VARCHAR(255) NOT NULL,
    action TEXT NOT NULL,
    reason TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'waiting_approval',
    result TEXT,
    retries INT DEFAULT 0,
    rating INT,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    finished_at TIMESTAMP NULL,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS agent_scores (
    agent_name VARCHAR(255) NOT NULL,
    task_type VARCHAR(255) NOT NULL,
    score DOUBLE NOT NULL DEFAULT 0.5,
    runs_count INT NOT NULL DEFAULT 0,
    PRIMARY KEY (agent_name, task_type)
);

CREATE TABLE IF NOT EXISTS score_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    agent_name VARCHAR(255) NOT NULL,
    task_type VARCHAR(255) NOT NULL,
    old_score DOUBLE,
    new_score DOUBLE,
    why TEXT,
    at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS memory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    experiment_node_id INT,
    outcome VARCHAR(50) NOT NULL,
    summary TEXT NOT NULL,
    agent_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    FOREIGN KEY (experiment_node_id) REFERENCES nodes(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    kind VARCHAR(100) NOT NULL,
    payload LONGTEXT,
    at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS node_search (
    node_id INT PRIMARY KEY,
    workspace_id INT NOT NULL,
    title TEXT,
    preview TEXT,
    notes_text TEXT,
    tags_text TEXT,
    FULLTEXT INDEX idx_fulltext_search (title, preview, notes_text, tags_text),
    FOREIGN KEY (node_id) REFERENCES nodes(id) ON DELETE CASCADE,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
);

CREATE INDEX idx_nodes_ws ON nodes(workspace_id);
CREATE INDEX idx_edges_ws ON edges(workspace_id);
CREATE INDEX idx_events_ws ON events(workspace_id, id);
CREATE INDEX idx_runs_ws ON agent_runs(workspace_id);
