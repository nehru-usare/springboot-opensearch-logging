# Spring Boot + OpenSearch + Fluent Bit Logging Demo

A complete, production-ready local setup for centralized logging using the **ELK/EFK Stack** (Elasticsearch/OpenSearch, Fluent Bit, Kibana/OpenSearch Dashboards).

## 🚀 Overview

This project demonstrates how to build an enterprise-grade logging pipeline:
1.  **Spring Boot Backend**: Generates structured JSON logs with Correlation IDs (`traceId`, `spanId`).
2.  **Fluent Bit**: A lightweight sidecar that tails log files, parses JSON, and ships them to OpenSearch.
3.  **OpenSearch**: Stores and indexes logs.
4.  **OpenSearch Dashboards**: Visualizes logs and allows searching by Trace ID.
5.  **Professional Log Viewer**: A custom React component integrated into the app for high-performance real-time monitoring with **Incremental Polling**.


### 📐 Log Flow Architecture

```mermaid
graph TD
    User((User))
    subgraph "Docker Network"
        Frontend[React Frontend]
        Backend[Spring Boot Backend]
        LogFile[/Log File (shared vol)/]
        FluentBit[Fluent Bit]
        OpenSearch[(OpenSearch)]
        Dashboards[OpenSearch Dashboards]
    end

    User -- "1. Triggers Action" --> Frontend
    Frontend -- "2. HTTP Request" --> Backend
    Backend -- "3. Writes JSON Log" --> LogFile
    FluentBit -- "4. Tails & Parses" --> LogFile
    FluentBit -- "5. Ships Logs" --> OpenSearch
    User -- "6. Views Logs" --> Dashboards
    Dashboards -- "7. Queries" --> OpenSearch

    classDef container fill:#e1f5fe,stroke:#01579b,stroke-width:2px;
    class Frontend,Backend,FluentBit,Dashboards container;
    classDef storage fill:#fff3e0,stroke:#e65100,stroke-width:2px;
    class OpenSearch,LogFile storage;
```

---

## 🛠️ Prerequisites

*   **Docker Desktop** (or Docker Engine + Compose)
*   **Git** (optional, to clone)
*   4GB+ RAM available for Docker (OpenSearch is heavy)

---

## 🏃‍♂️ Installation & Running

### 1. Clone/Open the Project
Navigate to the project folder:
```bash
cd d:\helper\mw\springboot-opensearch-logging
```

### 2. Start the Stack
Run the following command to build and start all services:
```bash
docker-compose up -d --build
```
*   `--build`: Forces a rebuild of images (important if you changed code).
*   `-d`: Runs in detached mode (background).

### 3. Wait for Initialization
OpenSearch takes about **1-2 minutes** to become healthy.
You can check the status with:
```bash
docker-compose ps
```
Or follow the logs:
```bash
docker-compose logs -f
```

---

## 🔍 Verification & Usage

### 1. Generate Logs (Frontend)
Open the React App at:  
👉 **[http://localhost:5173](http://localhost:5173)**

*   Click **"Success Log"**: Triggers a standard API call.
*   Click **"Error Log"**: Simulates a 500 Server Error.
*   Click **"Slow Log"**: Simulates latency (>1s).

**Note:** Copy the **Trace ID** shown on the screen!

### 2. View Logs (OpenSearch Dashboards)
Open the Dashboards at:  
👉 **[http://localhost:5601](http://localhost:5601)**

1.  Go to the **Discover** tab (Hamburger Menu -> Discover).
2.  Also ensure the index pattern `logs-springboot-*` is selected (created automatically).
3.  **Search by Trace ID**:
    Paste your Trace ID in the search bar:
    ```text
    traceId: "YOUR_COPIED_ID"
    ```
4.  **Filter by Errors**:
    Find all error logs:
    ```text
    level: "ERROR"
    ```

---

## 🧪 Architecture Details

### Backend (Spring Boot)
*   **Logback Config**: `backend/src/main/resources/logback-spring.xml`
    *   Writes logs to `/app/logs/application.log`
    *   Uses `LogstashEncoder` to output JSON.
*   **Filter**: `LoggingFilter.java` generates `traceId` and puts it into MDC.

### Pipeline (Fluent Bit)
*   **Config**: `config/fluent-bit/fluent-bit.conf`
*   **Input**: Tails `/var/log/apps/*.log`.
*   **Parser**: Decodes the JSON string into actual fields.
*   **Output**: Sends to OpenSearch on port 9200.

---

## 🛑 Cleanup

To stop all services and remove containers:
```bash
docker-compose down
```

To stop AND verify everything is clean (removes volumes/data):
```bash
docker-compose down -v
```

---

## ❓ Troubleshooting

*   **Frontend 500 Error**: Ensure you didn't introduce syntax errors. Check logs: `docker logs frontend-ui`.
*   **No Logs in Dashboard**:
    *   Wait a bit longer (Fluent Bit flushes every 5s).
    *   Check Fluent Bit logs: `docker logs fluent-bit`.
    *   Ensure the Date filter in Dashboards is set to "Last 15 minutes" (or appropriate range).
