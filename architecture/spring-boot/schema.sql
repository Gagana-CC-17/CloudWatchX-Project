-- CloudWatchX PostgreSQL Schema Blueprint
-- Compatible with Spring Boot JPA / Hibernate

CREATE TABLE servers (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    hostname VARCHAR(255) NOT NULL UNIQUE,
    ip_address VARCHAR(45) NOT NULL,
    operating_system VARCHAR(120) NOT NULL,
    region VARCHAR(64) NOT NULL,
    role VARCHAR(120),
    cpu_cores INTEGER NOT NULL,
    total_ram_gb INTEGER NOT NULL,
    total_disk_gb INTEGER NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'Online',
    last_heartbeat TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE server_metrics (
    id BIGSERIAL PRIMARY KEY,
    server_id VARCHAR(64) NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    cpu_usage NUMERIC(5,2) NOT NULL,
    ram_usage NUMERIC(5,2) NOT NULL,
    disk_usage NUMERIC(5,2) NOT NULL,
    net_in_mbps NUMERIC(10,2) NOT NULL,
    net_out_mbps NUMERIC(10,2) NOT NULL,
    latency_ms NUMERIC(8,2) NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_metrics_server_time ON server_metrics (server_id, recorded_at DESC);

CREATE TABLE alerts (
    id VARCHAR(64) PRIMARY KEY,
    server_id VARCHAR(64) NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    severity VARCHAR(24) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'Active',
    metric_name VARCHAR(32) NOT NULL,
    metric_value NUMERIC(8,2) NOT NULL,
    threshold_value NUMERIC(8,2) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE
);
