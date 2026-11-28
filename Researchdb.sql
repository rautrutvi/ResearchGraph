-- ==================================================
-- RESEARCHGRAPH DATABASE
-- PERSON 3: DATABASE AND DEMO DATA
-- MYSQL WORKBENCH
-- ==================================================

-- STEP 1: CREATE DATABASE
CREATE DATABASE Researchdb;

USE Researchdb;

-- ==================================================
-- STEP 2: WORKSPACES TABLE
-- ==================================================

CREATE TABLE workspaces (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

-- ==================================================
-- STEP 3: GROUPS TABLE
-- Renamed to research_groups for MySQL compatibility
-- ==================================================

CREATE TABLE  research_groups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(50),

    FOREIGN KEY (workspace_id)
    REFERENCES workspaces(id)
    ON DELETE CASCADE
);

-- ==================================================
-- STEP 4: NODES TABLE
-- ==================================================

CREATE TABLE  nodes (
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

    FOREIGN KEY (workspace_id)
    REFERENCES workspaces(id)
    ON DELETE CASCADE,

    FOREIGN KEY (group_id)
    REFERENCES research_groups(id)
    ON DELETE SET NULL
);

-- ==================================================
-- STEP 5: EDGES TABLE
-- ==================================================

CREATE TABLE edges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    from_node INT NOT NULL,
    to_node INT NOT NULL,
    kind VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'suggested',
    created_by VARCHAR(100) DEFAULT 'user',
    created_why TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (workspace_id)
    REFERENCES workspaces(id)
    ON DELETE CASCADE,

    FOREIGN KEY (from_node)
    REFERENCES nodes(id)
    ON DELETE CASCADE,

    FOREIGN KEY (to_node)
    REFERENCES nodes(id)
    ON DELETE CASCADE
);

-- ==================================================
-- STEP 6: TAGS TABLE
-- ==================================================

CREATE TABLE  tags (
    node_id INT NOT NULL,
    tag VARCHAR(255) NOT NULL,

    PRIMARY KEY (node_id, tag),

    FOREIGN KEY (node_id)
    REFERENCES nodes(id)
    ON DELETE CASCADE
);

-- ==================================================
-- STEP 7: NOTES TABLE
-- ==================================================

CREATE TABLE  notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    node_id INT NOT NULL,
    kind VARCHAR(50) NOT NULL DEFAULT 'note',
    text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (node_id)
    REFERENCES nodes(id)
    ON DELETE CASCADE
);

-- ==================================================
-- STEP 8: AGENT_RUNS TABLE
-- ==================================================

CREATE TABLE agent_runs (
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

    FOREIGN KEY (workspace_id)
    REFERENCES workspaces(id)
    ON DELETE CASCADE
);

-- ==================================================
-- STEP 9: AGENT_SCORES TABLE
-- ==================================================

CREATE TABLE IF NOT EXISTS agent_scores (
    agent_name VARCHAR(255) NOT NULL,
    task_type VARCHAR(255) NOT NULL,
    score DOUBLE NOT NULL DEFAULT 0.5,
    runs_count INT NOT NULL DEFAULT 0,

    PRIMARY KEY (agent_name, task_type)
);

-- ==================================================
-- STEP 10: SCORE_HISTORY TABLE
-- ==================================================

CREATE TABLE IF NOT EXISTS score_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    agent_name VARCHAR(255) NOT NULL,
    task_type VARCHAR(255) NOT NULL,
    old_score DOUBLE,
    new_score DOUBLE,
    why TEXT,
    at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==================================================
-- STEP 11: MEMORY TABLE
-- ==================================================

CREATE TABLE IF NOT EXISTS memory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    experiment_node_id INT,
    outcome VARCHAR(50) NOT NULL,
    summary TEXT NOT NULL,
    agent_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (workspace_id)
    REFERENCES workspaces(id)
    ON DELETE CASCADE,

    FOREIGN KEY (experiment_node_id)
    REFERENCES nodes(id)
    ON DELETE SET NULL
);

-- ==================================================
-- STEP 12: EVENTS TABLE
-- ==================================================

CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    kind VARCHAR(100) NOT NULL,
    payload LONGTEXT,
    at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (workspace_id)
    REFERENCES workspaces(id)
    ON DELETE CASCADE
);

-- ==================================================
-- STEP 13: NODE_SEARCH TABLE
-- MySQL alternative to SQLite FTS5
-- ==================================================

CREATE TABLE IF NOT EXISTS node_search (
    node_id INT PRIMARY KEY,
    workspace_id INT NOT NULL,
    title TEXT,
    preview TEXT,
    notes_text TEXT,
    tags_text TEXT,

    FULLTEXT INDEX idx_fulltext_search
    (title, preview, notes_text, tags_text),

    FOREIGN KEY (node_id)
    REFERENCES nodes(id)
    ON DELETE CASCADE,

    FOREIGN KEY (workspace_id)
    REFERENCES workspaces(id)
    ON DELETE CASCADE
);

-- ==================================================
-- STEP 14: CREATE INDEXES
-- ==================================================

CREATE INDEX idx_nodes_ws
ON nodes(workspace_id);

CREATE INDEX idx_edges_ws
ON edges(workspace_id);

CREATE INDEX idx_events_ws
ON events(workspace_id, id);

CREATE INDEX idx_runs_ws
ON agent_runs(workspace_id);

-- ==================================================
-- STEP 15: INSERT DEMO WORKSPACE
-- ==================================================

INSERT INTO workspaces (name)
VALUES ('AI Research Project');

SET @ws = LAST_INSERT_ID();

-- ==================================================
-- STEP 16: INSERT DEMO GROUPS
-- ==================================================

INSERT INTO research_groups
(workspace_id, name, color)
VALUES
(@ws, 'Machine Learning', 'blue'),
(@ws, 'Computer Vision', 'orange'),
(@ws, 'Deep Learning', 'green');

SET @g1 = LAST_INSERT_ID();

SET @g2 = @g1 + 1;
SET @g3 = @g1 + 2;

-- ==================================================
-- STEP 17: INSERT DEMO NODES
-- ==================================================

INSERT INTO nodes
(workspace_id, type, title, preview,
 metadata, category, group_id, x, y,
 created_by, created_why)
VALUES
(@ws, 'paper', 'AI Research Paper',
 'Research on artificial intelligence',
 '{"authors":"Demo Author","year":2025}',
 'Machine Learning', @g1, 100, 150,
 'Reader', 'Sample research paper'),

(@ws, 'dataset', 'Image Dataset',
 'Dataset containing image information',
 '{"format":"CSV"}',
 'Computer Vision', @g2, 300, 150,
 'user', 'Sample dataset'),

(@ws, 'note', 'Research Notes',
 'Important research observations',
 '{}',
 'Deep Learning', @g3, 500, 150,
 'user', 'Sample research note'),

(@ws, 'question', 'Research Question',
 'How can AI improve image recognition?',
 '{}',
 'Machine Learning', @g1, 200, 300,
 'user', 'Sample research question'),

(@ws, 'code', 'Experiment Code',
 'Sample code for an AI experiment',
 '{}',
 'Deep Learning', @g3, 400, 300,
 'Experiment Runner', 'Demo code'),

(@ws, 'result', 'Experiment Result',
 'Sample experiment result for demonstration',
 '{}',
 'Deep Learning', @g3, 600, 300,
 'Experiment Runner', 'Demo result');

-- ==================================================
-- STEP 18: INSERT DEMO EDGES
-- ==================================================

INSERT INTO edges
(workspace_id, from_node, to_node, kind,
 status, created_by, created_why)
VALUES
(@ws, 1, 2, 'related',
 'accepted', 'Linker', 'Related research material'),

(@ws, 1, 3, 'related',
 'accepted', 'Linker', 'Related research notes'),

(@ws, 1, 4, 'question_answer',
 'suggested', 'Linker', 'Research question connection'),

(@ws, 5, 6, 'experiment_result',
 'accepted', 'Experiment Runner', 'Experiment produced result');

-- ==================================================
-- STEP 19: INSERT DEMO TAGS
-- ==================================================

INSERT INTO tags (node_id, tag)
VALUES
(1, 'AI'),
(1, 'Research'),
(1, 'Machine Learning'),
(2, 'Images'),
(2, 'Dataset'),
(3, 'Deep Learning'),
(4, 'Question'),
(5, 'Experiment');

-- ==================================================
-- STEP 20: INSERT DEMO NOTES
-- ==================================================

INSERT INTO notes (node_id, kind, text)
VALUES
(1, 'note', 'This paper is related to AI research.'),

(1, 'highlight', 'Important research topic.'),

(2, 'comment', 'Dataset used for image recognition.'),

(3, 'note', 'Important research observations.');

-- ==================================================
-- STEP 21: INSERT AGENT RUNS
-- ==================================================

INSERT INTO agent_runs
(workspace_id, agent_name, task_type,
 action, reason, status, result, retries, rating)
VALUES
(@ws, 'Reader', 'paper_analysis',
 'Analyze research paper',
 'Research paper analysis',
 'done', 'Sample analysis completed', 1, 4),

(@ws, 'Experiment Runner', 'run_experiment',
 'Run AI experiment',
 'Researcher approved the plan',
 'done', 'Sample result recorded', 0, 5);

-- ==================================================
-- STEP 22: INSERT AGENT SCORES
-- ==================================================

INSERT INTO agent_scores
(agent_name, task_type, score, runs_count)
VALUES
('Reader', 'paper_analysis', 0.70, 1),

('Experiment Runner', 'run_experiment', 0.85, 1),

('Debugger', 'debugging', 0.50, 0);

-- ==================================================
-- STEP 23: INSERT SCORE HISTORY
-- ==================================================

INSERT INTO score_history
(agent_name, task_type, old_score, new_score, why)
VALUES
('Reader', 'paper_analysis', 0.50, 0.70,
 'Sample score improvement'),

('Experiment Runner', 'run_experiment', 0.60, 0.85,
 'Successful sample experiment');

-- ==================================================
-- STEP 24: INSERT MEMORY
-- ==================================================

INSERT INTO memory
(workspace_id, experiment_node_id,
 outcome, summary, agent_name)
VALUES
(@ws, 5, 'failure',
 'Sample experiment failed due to missing package.',
 'Experiment Runner'),

(@ws, 5, 'fix',
 'Installing the required package fixed the issue.',
 'Debugger');

-- ==================================================
-- STEP 25: INSERT EVENTS
-- ==================================================

INSERT INTO events
(workspace_id, kind, payload)
VALUES
(@ws, 'workspace_created',
 '{"message":"Research workspace created"}'),

(@ws, 'node_added',
 '{"message":"Research paper added"}'),

(@ws, 'agent_action',
 '{"agent":"Reader","status":"done"}');

-- ==================================================
-- STEP 26: INSERT SEARCH INDEX DATA
-- ==================================================

INSERT INTO node_search
(node_id, workspace_id, title, preview,
 notes_text, tags_text)
SELECT
n.id,
n.workspace_id,
n.title,
n.preview,
COALESCE(
    (SELECT GROUP_CONCAT(nt.text SEPARATOR ' ')
     FROM notes nt WHERE nt.node_id = n.id), ''
),
COALESCE(
    (SELECT GROUP_CONCAT(t.tag SEPARATOR ' ')
     FROM tags t WHERE t.node_id = n.id), ''
)
FROM nodes n
WHERE n.workspace_id = @ws;

-- ==================================================
-- STEP 27: CHECK DATABASE TABLES
-- ==================================================

SHOW TABLES;

-- ==================================================
-- STEP 28: CHECK ALL DEMO DATA
-- ==================================================

SELECT * FROM workspaces;

SELECT * FROM research_groups;

SELECT * FROM nodes;

SELECT * FROM edges;

SELECT * FROM tags;

SELECT * FROM notes;

SELECT * FROM agent_runs;

SELECT * FROM agent_scores;

SELECT * FROM score_history;

SELECT * FROM memory;

SELECT * FROM events;

SELECT * FROM node_search;

-- ==================================================
-- STEP 29: CHECK DATABASE RELATIONSHIPS
-- ==================================================

SELECT
    n.id,
    n.title,
    n.type,
    r.name AS group_name,
    w.name AS workspace_name
FROM nodes n
JOIN workspaces w
ON n.workspace_id = w.id
LEFT JOIN research_groups r
ON n.group_id = r.id;

-- ==================================================
-- STEP 30: TEST FULL TEXT SEARCH
-- ==================================================

SELECT
    node_id,
    title
FROM node_search
WHERE MATCH(title, preview, notes_text, tags_text)
AGAINST ('research' IN NATURAL LANGUAGE MODE);

-- ==================================================
-- DATABASE CREATION COMPLETED
-- ==================================================