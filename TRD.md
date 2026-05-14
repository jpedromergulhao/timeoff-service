# Technical Requirement Document (TRD)

## Time-Off Microservice

---

## 1. Objective

Design and implement a **Time-Off Microservice** responsible for managing employee time-off requests while ensuring **data consistency** with an external HCM system.

The system must be resilient to failures, maintain integrity, and provide reliable responses to clients.

---

## 2. Context

The HCM system is the **source of truth** for employee balances.

Challenges include:

* External updates to balances (e.g., work anniversary)
* Intermittent failures from HCM
* Latency and timeouts
* Inconsistent or invalid responses

The microservice must handle these scenarios gracefully.

---

## 3. Functional Requirements

### 3.1 Request Time Off

* Accept employeeId, locationId, and days
* Forward request to HCM
* Return approval or rejection
* Persist request for audit

### 3.2 Get Balance

* Retrieve balance from HCM
* Return normalized response

---

## 4. Non-Functional Requirements

* High reliability under failure conditions
* Resilience to external service instability
* Clear and predictable API behavior
* Maintainability and clean architecture

---

## 5. Architecture Overview

### Components

* **Timeoff Service**

  * Core business logic
  * Handles integration with HCM

* **HCM (Mocked External Service)**

  * Simulates real-world system behavior

* **Database (SQLite)**

  * Stores time-off requests only

---

### Data Flow

1. Client → Timeoff API
2. Timeoff → HCM API
3. HCM → Timeoff
4. Timeoff → Client
5. Timeoff → SQLite (persist request)

---

## 6. Design Decisions

### 6.1 HCM as Source of Truth

Balances are never stored locally to avoid inconsistencies.

---

### 6.2 Persistence Strategy

Only time-off requests are stored for:

* auditing
* traceability

---

### 6.3 Stateless Service

The service does not maintain session state, improving scalability.

---

### 6.4 Separation of Concerns

* Controllers: request handling
* Services: business logic
* External API: HCM

---

## 7. Resilience Strategy

### 7.1 Retry Mechanism

Handles transient failures by retrying failed requests.

---

### 7.2 Timeout Control

Prevents long waits on slow external services.

---

### 7.3 Circuit Breaker

Stops requests to HCM after repeated failures.

* Prevents cascading failures
* Automatically resets after cooldown

---

### 7.4 Defensive Programming

Validates all HCM responses before processing.

---

### 7.5 Graceful Degradation

Returns controlled errors when HCM is unavailable.

---

## 8. Error Handling

Handled scenarios:

* Network failures
* Timeouts
* Invalid responses
* HCM internal errors
* Circuit breaker open

---

## 9. Testing Strategy

Focus on **resilience and correctness**.

### Covered scenarios:

* Successful requests
* HCM failures
* Timeouts
* Retry behavior
* Circuit breaker activation
* Invalid responses

### Approach:

* Unit tests for business logic
* Mocked HCM API
* Coverage reporting

---

## 10. Trade-offs

### No Local Balance Cache

* ✅ Strong consistency
* ❌ Higher latency

---

### Simple Circuit Breaker

* ✅ Easy to implement
* ❌ Not distributed

---

### Mocked HCM

* ✅ Controlled testing
* ❌ Not production-grade

---

## 11. Limitations

* Circuit breaker is in-memory
* Does not handle concurrent failures across instances
* No distributed coordination

---

## 12. Future Improvements

* Distributed circuit breaker (Redis)
* Async processing with queues (Kafka/SQS)
* Idempotency keys
* Observability (metrics, logs, tracing)
* Batch sync endpoint from HCM
* Caching layer with TTL

---

## 13. Alternative Approaches Considered

### Local Balance Management

Rejected due to risk of inconsistency.

---

### Event-Driven Architecture

Not implemented due to scope, but suitable for scaling.

---

### Caching HCM Responses

Rejected to prioritize correctness over performance.

---

## 14. Conclusion

This system prioritizes:

* correctness
* resilience
* simplicity

while demonstrating best practices for integrating with unreliable external systems.