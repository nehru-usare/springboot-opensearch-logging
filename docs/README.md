# 📚 OpenSearch & Fluent Bit: Zero to Hero

Welcome to the comprehensive documentation for the Logging Stack. This guide is designed to take you from a **beginner** understanding of logs to an **advanced** understanding of internal architectures and production sizing.

## 📖 How to Read This Guide

This documentation is structured progressively.

### [01. Foundations](./01-foundations/1.1-observability-basics.md)
Start here if you are new to observability.
*   **What** are logs, metrics, and traces?
*   **Why** do we need a "Shipper" (Fluent Bit)?
*   **Concepts**: Push vs Pull, Sidecars.

### [02. Fluent Bit Deep Dive](./02-fluent-bit/2.1-architecture-internals.md)
Read this to understand the "magic" of the log shipper.
*   **Internals**: Input -> Parser -> Filter -> Buffer -> Output.
*   **Buffering**: How to avoid losing data when the network is down.
*   **Tags & Routing**: The core routing logic.

### [03. OpenSearch Deep Dive](./03-opensearch/3.1-cluster-architecture.md)
Read this to understand where data lives.
*   **Cluster**: Master vs Data nodes.
*   **Shards**: How specific data is distributed.
*   **Inverted Index**: Why Search is fast.

### [04. Advanced Architecture](./04-advanced/4.1-index-lifecycle-management.md)
Read this for production planning.
*   **Hot-Warm-Cold**: Saving money on storage.
*   **Real-Time Viewer**: [Architecture & Incremental Polling](./04-advanced/4.4-realtime-log-viewer.md).
*   **Backpressure**: Handling traffic spikes.


### [05. Real World Guide](./05-real-world/5.1-kubernetes-logging.md)
Practical application.
*   **Kubernetes**: DaemonSets and Node Logging.
*   **Debugging**: A playbook for when things break.

### [06. Interview Questions](./06-interview-questions/6.1-architecture-scenarios.md)
Prepare for your next DevOps interview.
*   **Architecture**: Designing for scale.
*   **Troubleshooting**: "The cluster is Red" and other horror stories.
*   **Performance**: Handling Black Friday traffic.
