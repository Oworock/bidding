# AuctioX Global - Enterprise Architecture & Operations Manual

This document details the production deployment, database sharding, AI fraud tracking, compliance audits, and scaling policies of **AuctioX Global**.

---

## 1. Data Store Partitioning & Indexing Strategy

To handle high volumes of global writes, AuctioX divides operations across three specialized database tiers:

### A. Transactional Database: PostgreSQL
PostgreSQL acts as the single source of truth for user balances, escrows, completed transactions, and auction configurations.
*   **Database Sharding**: PostgreSQL is sharded horizontally by `tenant_id` and region (e.g., `us-east`, `eu-west`, `ap-southeast`). Tenant routing is resolved at the API Gateway level based on request header metadata.
*   **Table Partitioning**: The `bids` and `transactions` tables are partitioned by range using the `createdAt` timestamp:
    ```sql
    CREATE TABLE bids (
        id UUID NOT NULL,
        auction_id UUID NOT NULL,
        bidder_id UUID NOT NULL,
        amount NUMERIC(12, 2) NOT NULL,
        createdAt TIMESTAMP NOT NULL DEFAULT NOW()
    ) PARTITION BY RANGE (createdAt);
    
    CREATE TABLE bids_y2026m05 PARTITION OF bids
        FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
    ```
*   **Indexing Strategy**:
    *   `auctions`: Composite index on `(status, endTime)` to optimize cron jobs resolving active versus completed listings.
    *   `bids`: Indexes on `(auction_id, amount DESC)` to quickly retrieve the leaderboards and historical listings.

### B. High-Frequency State: Redis Cluster
Redis manages live auction rooms, lock execution loops, and WebSocket connection metrics.
*   **Distributed Lua Locking**: By using Lua scripts (as implemented in `RedisService`), bid verification and room increments run in a single atomic transaction block in-memory, avoiding PostgreSQL table-locking issues.
*   **Pub/Sub Gateway**: Updates to active rooms are published to Redis Pub/Sub channels to sync state across autoscaled backend nodes.

### C. Analytics Ledger: ClickHouse
All bid attempts (including invalid and outbid bids), page views, clickstream records, and search telemetry are streamed to **ClickHouse** via Kafka.
*   ClickHouse utilizes the `ReplacingMergeTree` engine to efficiently aggregate and compute metrics for dashboards.
*   Supports lightning-fast analytics queries for administrative dashboards and fraud review queues.

---

## 2. Real-Time Bidding & Multi-Region Synchronization

Bids placed globally must resolve without cross-region race conditions:

1.  **Latency Routing**: Client connections are routed via AWS Route53 Geoproximity policies to the nearest region edge gateway.
2.  **State Mastership**: Active auctions are assigned a "home region" (the region where the seller listed the item). 
3.  **Cross-Region Writes**: Bids placed in a remote region (e.g., a buyer in Europe bidding on an auction hosted in EKS US-East) are forwarded via high-speed inter-region VPC peering links directly to the home region's Redis cluster.
4.  **Read Replicas**: High-speed Redis read replicas are continuously updated in all regions to display current prices locally with sub-30ms latency.

---

## 3. AI Systems Integration & Anomaly Detection

### A. Anomaly Detection (Fraud Guard)
AuctioX deploys an asynchronous machine learning classifier (packaged as a Python microservice with PyTorch/scikit-learn) that consumes bid logs from Kafka:
*   **Features evaluated**: Bid frequency (time delta from previous bid), bidder-to-seller account relationships, bid increments compared to starting bids, IP geo-velocity.
*   **Heuristics**: If a user places 5 bids within 1.5 seconds or shows bid-shill patterns (bidding up a companion account's listing), the bid is automatically flagged, logged to the ClickHouse fraud tables, and populated in the Super-Admin review panel.

### B. Vector Embeddings Catalog (Semantic Search)
*   listings descriptions and images are processed using OpenAI `text-embedding-3-small` and CLIP models.
*   Vectors are indexed in **Qdrant DB**.
*   Clients can execute semantic visual searches (e.g., "stainless luxury watch with blue face") and upload snapshot photos to retrieve matching listing records.

---

## 4. Compliance, Audits, & KYC/AML Workflows

### A. Know Your Customer (KYC)
*   **Buyers**: Guest users can view items. Placing bids exceeding $5,000 requires basic ID/mobile verification. Bidding on high-value categories (watches, exotic vehicles) requires KYC verification via **Stripe Identity**.
*   **Sellers**: Enterprise vendors must pass complete business verification (EIN checks, AML background lists screening) before configuring bank accounts (Stripe Connect).

### B. PCI-DSS Compliance & Ledger Locks
*   Card details are never processed or stored on AuctioX application servers. Payment gateways (Stripe, Apple Pay) return tokenized cards directly.
*   All balance adjustments (deposits, escrows, fee commissions) are logged to a double-entry ledger database (PostgreSQL + audit trail replica in MongoDB) using strict append-only transactional statements.

---

## 5. Revenue & Monetization Model

AuctioX operates on a multi-tier transaction fee structure:

| Revenue Channel | Billing Event | Pricing Structure |
| :--- | :--- | :--- |
| **Seller Commission** | Auction settlement | 5% flat fee on total winning price (deducted from escrow) |
| **Buyer Premium** | Auction settlement | 2% fee added to final invoice for buyer support/escrow guarantee |
| **Featured Listing** | Auction creation | $49 flat listing fee to pin item to home banner and top search rankings |
| **AI Optimizer Tool** | Subscription | $19.99/mo for sellers to access predictive pricing dashboard |

---

## 6. SEO & Web Core Vitals Strategy

AuctioX is optimized for search indexing and performance:
1.  **Server-Side Rendering (SSR)**: Next.js renders listing detail pages on the server. Robots scan fast pre-rendered HTML without executing complex JS bundles.
2.  **Structured JSON-LD Schema**: Active listings inject structural microdata to render rich search result cards on Google (pricing, countdown, availability):
    ```html
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Offer",
        "price": "12400.00",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
        "validThrough": "2026-05-24T02:42:00Z"
      }
    </script>
    ```
3.  **LCP Optimization**: Above-the-fold catalog thumbnails utilize the `fetchpriority="high"` attribute and specify explicit container aspect ratios to achieve a cumulative layout shift (CLS) score of 0.

---

## 7. DevOps & Disaster Recovery

*   **Continuous Deployment**: GitHub Actions runs automated race-condition simulations on all pull requests. Merges to `main` compile and release container images to ECR, triggering a rolling deployment update.
*   **Canary Deployments**: Ingress-nginx configures weight routing to push 10% of traffic to new backend pods to test WebSocket stability before updating the entire cluster.
*   **Database Backup Policy**:
    *   **PostgreSQL**: Continuous archiving (WAL-G) to secure AWS S3 buckets. Daily snapshots with 30-day retention policies.
    *   **Redis**: Append-only configuration (`appendonly yes`) synced to persistent EBS volumes.
