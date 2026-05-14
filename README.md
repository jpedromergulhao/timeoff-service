# Time-Off Microservice

## Overview

This project implements a **Time-Off Microservice** responsible for handling employee time-off requests while maintaining consistency with an external **HCM (Human Capital Management)** system, which acts as the **source of truth**.

The service acts as an intermediary layer between client applications and the HCM, ensuring:

* Reliable request processing
* Accurate balance validation
* Resilience against external system failures

---

## Documentation

- [Technical Requirement Document (TRD)](./TRD.md)

---

## Problem Context

Managing time-off balances across systems is challenging because:

* The HCM can update balances independently (e.g., work anniversaries)
* External APIs may fail, timeout, or return inconsistent data
* Multiple systems may interact with the same employee balance

The goal is to ensure **data integrity and fault tolerance** while providing a responsive experience.

---

## Solution

The microservice is designed as a **stateless backend service** that:

* Delegates balance validation to the HCM
* Sends time-off requests for final approval to the HCM
* Persists requests locally for auditability (SQLite)
* Implements resilience strategies for external failures

---

## Architecture

### Layers

* **Controller Layer**

  * Handles HTTP requests and validation

* **Service Layer**

  * Contains business logic
  * Integrates with the HCM API
  * Applies resilience patterns

* **HCM (Mocked External Service)**

  * Simulates real-world behavior:

    * latency
    * intermittent failures
    * inconsistent responses

---

### Request Flow

1. Client sends a time-off request
2. Service forwards request to HCM
3. HCM validates balance and responds
4. Service returns normalized response to client
5. Request is persisted locally (SQLite)

---

## Tech Stack

* Node.js
* TypeScript
* NestJS
* SQLite (via TypeORM)
* Jest

---

## Features

* Request time off
* Retrieve employee balance
* External HCM integration
* Request persistence (audit trail)
* Resilience mechanisms

---

## Resilience & Reliability

The service implements defensive patterns to handle unreliable external systems:

### Retry Strategy

Retries transient failures before failing the request.

### Timeout Control

Prevents long waits on slow HCM responses.

### Circuit Breaker

Stops calling HCM after repeated failures to avoid cascading issues.

### Defensive Validation

Ensures HCM responses are valid before processing.

### Graceful Degradation

Returns controlled errors when HCM is unavailable.

---

## API Endpoints

### Get Balance

```http
GET /timeoff/balance?employeeId=123&locationId=BR
```

### Request Time Off

```http
POST /timeoff
```

```json
{
  "employeeId": "123",
  "locationId": "BR",
  "days": 2
}
```

---

## Data Persistence

SQLite is used to store time-off requests for:

* Auditability
* Traceability
* Debugging

The HCM remains the **single source of truth** for balances.

---

## Testing Strategy

The test suite focuses on **resilience and edge cases**:

* External API failures
* Timeouts
* Retry behavior
* Circuit breaker activation
* Invalid responses

### Test Types

* Unit tests for business logic
* Mocked HCM responses
* Coverage reporting

Run tests:

```bash
npm run test
npm run test:cov
```

---

## Running the Project

```bash
npm install
npm run start:dev
```

---

## Design Decisions

### HCM as Source of Truth

Balances are not stored locally to avoid inconsistencies.

### Stateless Service

Improves scalability and simplifies architecture.

### Persistence for Requests Only

Stores requests, not balances.

### Encapsulation

Resilience logic is implemented in private methods to keep public APIs clean.

---

## Trade-offs

* No caching → ensures consistency but increases latency
* Simple circuit breaker → not distributed
* Mocked HCM → simulates real-world scenarios but not production-ready

---

## Limitations

* Circuit breaker is in-memory and does not handle distributed environments
* Does not prevent concurrent failure spikes
* No horizontal scaling strategy implemented

### Production Considerations

* Use Redis or shared state for circuit breaker
* Add queue (Kafka/SQS) for async processing
* Implement idempotency keys
* Add observability (logs, metrics, tracing)

---

## Final Notes

This project focuses on **resilience, correctness, and clean architecture** rather than feature completeness.

The goal is to demonstrate solid backend engineering practices when dealing with **external systems and data consistency challenges**.