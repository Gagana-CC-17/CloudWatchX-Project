"""
CloudWatchX Monitoring Agent (Future Production Collector Blueprint)
Collects host telemetry via psutil and ships heartbeats to the Spring Boot / REST API.
Requires: Python 3.10+, psutil, requests
"""

import os
import platform
import socket
import time
import psutil
import requests

API_BASE_URL = os.getenv("CLOUDWATCHX_API_URL", "http://localhost:8080/api")
HEARTBEAT_INTERVAL_SEC = int(os.getenv("CLOUDWATCHX_INTERVAL", "5"))


def collect_host_telemetry() -> dict:
    cpu_usage = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage("/")
    net_io = psutil.net_io_counters()

    return {
        "hostname": socket.gethostname(),
        "os": f"{platform.system()} {platform.release()}",
        "cpuUsage": round(cpu_usage, 2),
        "ramUsage": round(memory.percent, 2),
        "diskUsage": round(disk.percent, 2),
        "bytesSent": net_io.bytes_sent,
        "bytesRecv": net_io.bytes_recv,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }


def main():
    endpoint = f"{API_BASE_URL}/heartbeat"
    print(f"[CloudWatchX Agent] Starting telemetry stream to {endpoint}")
    while True:
        payload = collect_host_telemetry()
        try:
            response = requests.post(endpoint, json=payload, timeout=4)
            response.raise_for_status()
        except requests.RequestException as exc:
            print(f"[CloudWatchX Agent] Heartbeat delivery failed: {exc}")
        time.sleep(HEARTBEAT_INTERVAL_SEC)


if __name__ == "__main__":
    main()
