package com.cloudwatchx.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class CloudWatchXController {

    private final MonitoringService monitoringService;

    public CloudWatchXController(MonitoringService monitoringService) {
        this.monitoringService = monitoringService;
    }

    @GetMapping("/dashboard/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        return ResponseEntity.ok(monitoringService.getDashboardOverview());
    }

    @GetMapping("/servers")
    public ResponseEntity<List<ServerNode>> getServers() {
        return ResponseEntity.ok(monitoringService.findAllServers());
    }

    @GetMapping("/servers/{id}")
    public ResponseEntity<ServerNode> getServerById(@PathVariable String id) {
        return monitoringService.findServerById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/servers")
    public ResponseEntity<ServerNode> registerServer(@RequestBody ServerNode payload) {
        return ResponseEntity.status(201).body(monitoringService.registerServer(payload));
    }

    @DeleteMapping("/servers/{id}")
    public ResponseEntity<Void> removeServer(@PathVariable String id) {
        monitoringService.deleteServer(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/metrics")
    public ResponseEntity<List<MetricSnapshot>> getAllMetrics() {
        return ResponseEntity.ok(monitoringService.getLatestMetrics());
    }

    @GetMapping("/metrics/{serverId}")
    public ResponseEntity<List<MetricSnapshot>> getServerMetrics(@PathVariable String serverId) {
        return ResponseEntity.ok(monitoringService.getServerMetricHistory(serverId));
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<AlertRecord>> getAlerts() {
        return ResponseEntity.ok(monitoringService.findAllAlerts());
    }

    @PostMapping("/alerts")
    public ResponseEntity<AlertRecord> createAlert(@RequestBody AlertRecord alert) {
        return ResponseEntity.status(201).body(monitoringService.createAlert(alert));
    }

    @PutMapping("/alerts/{id}/acknowledge")
    public ResponseEntity<AlertRecord> acknowledgeAlert(@PathVariable String id) {
        return ResponseEntity.ok(monitoringService.acknowledgeAlert(id));
    }

    @PutMapping("/alerts/{id}/resolve")
    public ResponseEntity<AlertRecord> resolveAlert(@PathVariable String id) {
        return ResponseEntity.ok(monitoringService.resolveAlert(id));
    }

    @PostMapping("/heartbeat")
    public ResponseEntity<Map<String, Object>> ingestHeartbeat(@RequestBody HeartbeatPayload payload) {
        monitoringService.processHeartbeat(payload);
        return ResponseEntity.ok(Map.of(
            "received", true,
            "hostname", payload.getHostname(),
            "timestamp", Instant.now().toString()
        ));
    }
}
