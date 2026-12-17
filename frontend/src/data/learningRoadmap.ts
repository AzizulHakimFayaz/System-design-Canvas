export interface RoadmapTopic {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  readMinutes: number;
  summary: string;
  explanation: string[];
  keyTakeaways: string[];
  tradeoffs: string;
  relatedTemplateId?: string;
  relatedTemplateLabel?: string;
}

export interface RoadmapTrack {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  accent: string;
  topics: RoadmapTopic[];
}

export const SYSTEM_DESIGN_ROADMAP: RoadmapTrack[] = [
  {
    id: 'core-16-essentials',
    order: 1,
    title: 'Start Here: 16 Core Building Blocks',
    subtitle: 'Step-by-step from 1 user to millions — plain English, zero jargon',
    accent: '#38BDF8',
    topics: [
      {
        id: 'client-api',
        title: '1. Client & API (GET / POST Requests)',
        level: 'Beginner',
        readMinutes: 2,
        summary: 'How a user’s phone or browser talks to a backend server using an API menu.',
        explanation: [
          'The client (like a phone app or web browser) sends HTTP requests over the internet to a server using an API — a clear menu of supported actions.',
          'For example, GET requests fetch existing data (like loading a poll or feed) and POST requests submit new data (such as casting a vote or creating an order).',
        ],
        keyTakeaways: [
          'Think of an API like a restaurant menu: the client picks an endpoint and method (GET, POST, PUT, DELETE).',
          'Clear API contracts let web, iOS, and Android clients evolve independently from backend code.',
        ],
        tradeoffs:
          'Chatty APIs that require many round trips slow down mobile users; coarse endpoints return extra unused data.',
        relatedTemplateId: 'url-shortener-scale',
        relatedTemplateLabel: '100k RPS URL Shortener',
      },
      {
        id: 'server-http-codes',
        title: '2. Server & HTTP Status Codes (200, 429, 503)',
        level: 'Beginner',
        readMinutes: 2,
        summary: 'How servers run application logic and signal success, overload, or throttling.',
        explanation: [
          'The server runs your application code for each incoming request and replies with both a response payload and a standardized HTTP status code.',
          'Common signals every engineer relies on: 200 OK when a request succeeds, 503 Service Unavailable when the server is overloaded, and 429 Too Many Requests when a client is rate-limited.',
        ],
        keyTakeaways: [
          '2xx = Success (200 OK, 201 Created, 202 Accepted for async jobs).',
          '4xx = Client error (400 Bad Request, 401/403 Auth, 429 Too Many Requests).',
          '5xx = Server error (500 Internal Error, 503 Service Unavailable — safe to retry with backoff).',
        ],
        tradeoffs:
          'Returning vague 500 errors for everything hides whether a client should fix its request or retry later.',
        relatedTemplateId: 'webhook-async-jobs',
        relatedTemplateLabel: 'Resilient Webhook Engine',
      },
      {
        id: 'database-persistence',
        title: '3. Database (Persistent Storage on Disk)',
        level: 'Beginner',
        readMinutes: 2,
        summary: 'Storing structured records safely on disk so data survives server restarts.',
        explanation: [
          'In-memory variables vanish the moment a server crashes or restarts. A database stores persistent data on disk so records — such as rows in a votes table containing user, group, round, and choice — survive restarts and can be queried reliably.',
          'Relational databases like PostgreSQL enforce schemas, constraints, and ACID transactions out of the box.',
        ],
        keyTakeaways: [
          'Memory (RAM) is fast but volatile; disk storage is durable across crashes and deployments.',
          'Design tables around your primary access patterns and uniqueness rules early.',
        ],
        tradeoffs:
          'Disk writes are slower than RAM, so heavy read/write traffic eventually needs indexes, caching, and replicas.',
        relatedTemplateId: 'ecommerce-microservices',
        relatedTemplateLabel: 'Microservices E-Commerce',
      },
      {
        id: 'scaling-up-vs-out',
        title: '4. Scaling Up vs. Scaling Out',
        level: 'Beginner',
        readMinutes: 3,
        summary: 'Vertical scaling (bigger machine) vs horizontal scaling (more servers).',
        explanation: [
          'Vertical scaling (scaling up) adds more CPU, RAM, and faster disks to a single machine. It is simple at first, but quickly hits cost walls, hardware ceilings, and leaves you with a single point of failure.',
          'Horizontal scaling (scaling out) adds multiple smaller servers to share incoming traffic, giving you both high capacity and fault tolerance.',
        ],
        keyTakeaways: [
          'Scale up early when simplicity matters most; scale out before you hit hardware limits or need high availability.',
          'Horizontal scaling unlocks zero-downtime rolling deployments.',
        ],
        tradeoffs:
          'Scaling out requires load balancing, stateless server design, and distributed monitoring.',
        relatedTemplateId: 'multi-region-saas',
        relatedTemplateLabel: 'Multi-Region HA SaaS',
      },
      {
        id: 'load-balancer-health',
        title: '5. Load Balancer, Health Checks & Failover',
        level: 'Beginner',
        readMinutes: 3,
        summary: 'Distributing traffic across servers and automatically routing around crashes.',
        explanation: [
          'A Load Balancer sits in front of multiple application servers and routes incoming requests across them using strategies like round-robin or least-connections.',
          'It runs periodic health checks to detect unresponsive servers, automatically removing unhealthy instances so traffic keeps flowing seamlessly (redundancy & failover).',
        ],
        keyTakeaways: [
          'Expose a lightweight /healthz or /readyz endpoint so the LB knows when a server is truly ready.',
          'Run load balancers in redundant pairs so the LB itself is never a single point of failure.',
        ],
        tradeoffs:
          'Adds a small network hop (~1ms) and requires careful connection draining during deployments.',
        relatedTemplateId: 'url-shortener-scale',
        relatedTemplateLabel: '100k RPS URL Shortener',
      },
      {
        id: 'stateless-shared-session',
        title: '6. Stateless Servers & Shared Session Store',
        level: 'Beginner',
        readMinutes: 3,
        summary: 'Why user sessions must live in a shared store instead of local server RAM.',
        explanation: [
          'If a server stores login sessions in its own local memory, the next request from that user will fail if the load balancer routes them to a different server.',
          'Stateless servers keep zero user session state in local memory between requests. Instead, session tickets live in a separate shared store (like Redis) or signed JWTs so any server can serve any user.',
        ],
        keyTakeaways: [
          'Stateless compute nodes can be added, restarted, or killed at any time without logging users out.',
          'Shared Redis session stores support instant logout/revocation across all servers.',
        ],
        tradeoffs:
          'Every authenticated request does a fast lookup in the shared store (or verifies a JWT signature).',
        relatedTemplateId: 'ecommerce-microservices',
        relatedTemplateLabel: 'Microservices E-Commerce',
      },
      {
        id: 'database-index-btree',
        title: '7. Database Index (B-Tree)',
        level: 'Beginner',
        readMinutes: 3,
        summary: 'Skipping straight to matching rows instead of scanning millions of records.',
        explanation: [
          'Without an index, finding a user’s votes forces the database to perform a slow full table scan, reading every single row on disk.',
          'A database index acts like a sorted lookup structure (a B-tree) on a column so the database jumps directly to matching rows in logarithmic O(log N) time.',
        ],
        keyTakeaways: [
          'Index columns frequently used in WHERE, JOIN, and ORDER BY clauses.',
          'Composite indexes follow the leftmost-prefix rule — column order matters.',
        ],
        tradeoffs:
          'Indexes speed up reads dramatically, but every INSERT/UPDATE/DELETE must also update the index, adding write overhead and extra disk space.',
        relatedTemplateId: 'ecommerce-microservices',
        relatedTemplateLabel: 'Microservices E-Commerce',
      },
      {
        id: 'cache-aside-ttl',
        title: '8. Cache (Redis, Cache-Aside & TTL)',
        level: 'Beginner',
        readMinutes: 3,
        summary: 'Serving hot repeated reads from RAM in <1ms while keeping data fresh.',
        explanation: [
          'A cache uses a fast in-memory store (such as Redis) in a cache-aside pattern: the app checks the cache first for a cache hit; on a cache miss, it fetches from the database and saves a copy in the cache.',
          'To avoid serving stale data forever, combine explicit cache invalidation on writes with a Time-to-Live (TTL) expiration.',
        ],
        keyTakeaways: [
          'Cache hits take <1ms in RAM vs 5–50ms on disk.',
          'Always set a TTL + LRU eviction policy so memory never fills up unbounded.',
        ],
        tradeoffs:
          'Cache invalidation is tricky — stale reads can happen briefly if writes update the DB before clearing the cache.',
        relatedTemplateId: 'url-shortener-scale',
        relatedTemplateLabel: '100k RPS URL Shortener',
      },
      {
        id: 'read-replicas-lag',
        title: '9. Read Replicas & Replication Lag',
        level: 'Intermediate',
        readMinutes: 3,
        summary: 'Scaling read-heavy traffic while managing eventual consistency.',
        explanation: [
          'Pairing a primary database (which handles all writes) with one or more read replicas lets you scale read capacity horizontally and provides a warm standby for failover.',
          'Because copying writes to replicas takes milliseconds to seconds (replication lag), replicas are eventually consistent. You can mitigate this with read-your-writes (routing a user’s immediate reads to the primary right after they write).',
        ],
        keyTakeaways: [
          'Ideal when 80–95% of your database queries are reads.',
          'Pin a user to the primary DB for 2–5 seconds after a mutation so they always see their own changes.',
        ],
        tradeoffs:
          'Read replicas do not scale write throughput — all writes still funnel through the single primary.',
        relatedTemplateId: 'multi-region-saas',
        relatedTemplateLabel: 'Multi-Region HA SaaS',
      },
      {
        id: 'sharding-consistent-hashing',
        title: '10. Sharding & Consistent Hashing',
        level: 'Intermediate',
        readMinutes: 4,
        summary: 'Splitting data across independent shards and avoiding hot keys.',
        explanation: [
          'When a single primary database hits its write or storage ceiling, sharding splits rows across independent database shards using a shard key (e.g., group_id or user_id).',
          'If one viral group creates a hot spot (hot key), you can salt or spread its writes across shards. Consistent hashing places shards on a virtual ring so adding or removing a shard moves only a tiny fraction of keys instead of reshuffling everything.',
        ],
        keyTakeaways: [
          'Choose a high-cardinality shard key that distributes writes evenly.',
          'Virtual nodes on a consistent hashing ring prevent uneven load balance across shards.',
        ],
        tradeoffs:
          'Cross-shard joins and distributed transactions become very hard; exhaust indexes, caching, and replicas first.',
        relatedTemplateId: 'multi-region-saas',
        relatedTemplateLabel: 'Multi-Region HA SaaS',
      },
      {
        id: 'object-storage-cdn',
        title: '11. Object Storage (S3) & CDN',
        level: 'Beginner',
        readMinutes: 3,
        summary: 'Keeping large media out of your database and caching files close to users.',
        explanation: [
          'Store large binary files like photos, videos, and PDFs in durable object storage (such as Amazon S3 or GCS), while saving only short metadata and URLs inside your database.',
          'Place a Content Delivery Network (CDN) in front of object storage so global edge servers near users cache identical static files directly from the origin.',
        ],
        keyTakeaways: [
          'Use pre-signed upload URLs (Valet Key pattern) so clients upload large files directly to S3 without choking your API.',
          'CDNs routinely offload 80%+ of read bandwidth from origin servers.',
        ],
        tradeoffs:
          'Updating an existing file at the same URL requires cache invalidation; prefer immutable versioned filenames.',
        relatedTemplateId: 'ecommerce-microservices',
        relatedTemplateLabel: 'Microservices E-Commerce',
      },
      {
        id: 'queue-workers-dlq',
        title: '12. Message Queue, Workers & Dead-Letter Queue',
        level: 'Intermediate',
        readMinutes: 3,
        summary: 'Offloading slow background work with retries and poison-pill isolation.',
        explanation: [
          'Slow tasks like sending emails, generating thumbnails, or calling third-party APIs should not block a user’s HTTP request. Producers enqueue jobs onto a Message Queue and return immediately, while background consumer workers process them asynchronously.',
          'Queues provide at-least-once delivery with retries, and route repeatedly failing "poison pill" jobs into a Dead-Letter Queue (DLQ) for inspection and safe replay.',
        ],
        keyTakeaways: [
          'Queues smooth out 50x traffic bursts (load leveling) so workers process at a steady, safe pace.',
          'Always set alerts on DLQ depth > 0 so silent async failures are caught immediately.',
        ],
        tradeoffs:
          'Workers can receive the same message twice during network hiccups — consumers must be idempotent.',
        relatedTemplateId: 'webhook-async-jobs',
        relatedTemplateLabel: 'Resilient Webhook Engine',
      },
      {
        id: 'idempotency-mechanisms',
        title: '13. Idempotency Mechanisms (PUT, Unique Constraints, Keys)',
        level: 'Intermediate',
        readMinutes: 4,
        summary: 'Guaranteeing that retried requests never cause duplicate votes or double charges.',
        explanation: [
          'Networks drop packets and clients/queues retry automatically. Idempotency guarantees that applying the exact same request multiple times produces the same final state as applying it once.',
          'Enforce idempotency at three layers: PUT/upsert API semantics, database UNIQUE constraints (e.g., unique(user_id, round_id)), and client-generated Idempotency-Key headers (standard in payment APIs like Stripe).',
        ],
        keyTakeaways: [
          'Never rely solely on frontend button disabling — enforce uniqueness in the database.',
          'Store the idempotency key + cached response so retries return the original result safely.',
        ],
        tradeoffs:
          'Requires storing idempotency keys with an expiration window (e.g., 24–72 hours) in Redis or PostgreSQL.',
        relatedTemplateId: 'webhook-async-jobs',
        relatedTemplateLabel: 'Resilient Webhook Engine',
      },
      {
        id: 'rate-limiter-token-bucket',
        title: '14. Rate Limiter (Token Bucket & 429)',
        level: 'Intermediate',
        readMinutes: 3,
        summary: 'Stopping bot floods and noisy neighbors before heavy backend work runs.',
        explanation: [
          'A Rate Limiter caps how fast a user, IP, or API key can send requests — rejecting excess traffic at the edge with HTTP 429 Too Many Requests before it reaches expensive databases or LLM endpoints.',
          'The popular Token Bucket algorithm gives each user a bucket of tokens that refills steadily over time, allowing legitimate short bursts up to bucket capacity while enforcing a smooth long-term limit.',
        ],
        keyTakeaways: [
          'Token Bucket = allows controlled bursts; Sliding Window = avoids fixed-window boundary spikes.',
          'Use atomic Redis Lua scripts to share accurate counters across distributed API gateways.',
        ],
        tradeoffs:
          'Overly strict limits frustrate legitimate users behind shared corporate NAT IPs; prefer per-user/API-key buckets.',
        relatedTemplateId: 'webhook-async-jobs',
        relatedTemplateLabel: 'Resilient Webhook Engine',
      },
      {
        id: 'microservices-circuit-breakers',
        title: '15. Microservices & Resilience (Circuit Breakers & Jitter)',
        level: 'Advanced',
        readMinutes: 4,
        summary: 'Preventing cascading failures and retry storms with timeouts, jitter, and circuit breakers.',
        explanation: [
          'Microservices split distinct features (Catalog, Orders, Payments) into independently deployable services, but network calls between them can fail or hang and cause cascading outages.',
          'Protect every service boundary with strict timeouts, exponential backoff with random jitter (preventing synchronized retry storms), and Circuit Breakers that transition between Closed → Open (fail fast) → Half-Open (probe recovery) for graceful degradation.',
        ],
        keyTakeaways: [
          'Closed = normal traffic; Open = fail immediately with fallback; Half-Open = test a few requests to see if the dependency recovered.',
          'Always add random jitter to retries so thousands of clients don’t hammer a recovering server at the exact same millisecond.',
        ],
        tradeoffs:
          'Microservices add network latency, deployment orchestration, and distributed debugging overhead — start modular before splitting.',
        relatedTemplateId: 'ecommerce-microservices',
        relatedTemplateLabel: 'Microservices E-Commerce',
      },
      {
        id: 'monitoring-golden-signals',
        title: '16. Monitoring & Observability (Four Golden Signals & P99)',
        level: 'Intermediate',
        readMinutes: 3,
        summary: 'Tracking Latency, Traffic, Errors, Saturation, structured logs, and distributed traces.',
        explanation: [
          'You cannot fix what you cannot see. Production observability combines metrics, structured logs, and distributed request traces (OpenTelemetry) across every hop.',
          'Monitor the Four Golden Signals: Latency (especially tail latency like P95 and P99, not just averages), Traffic (requests/sec), Errors (5xx rate), and Saturation (how full CPU, RAM, disk, or queues are).',
        ],
        keyTakeaways: [
          'Averages lie: if P50 is 40ms but P99 is 4,000ms, your heaviest power users are having a terrible experience.',
          'Propagate a correlation/trace ID from the API gateway through every microservice and queue worker.',
        ],
        tradeoffs:
          'High-cardinality metrics and 100% trace sampling get expensive at scale; use tail-based sampling to keep 100% of error and slow traces.',
        relatedTemplateId: 'realtime-streaming',
        relatedTemplateLabel: 'Real-Time Streaming & OLAP',
      },
    ],
  },
  {
    id: 'fundamentals',
    order: 2,
    title: 'Deep Dive: CAP, Consistency & SLAs',
    subtitle: 'CAP/PACELC theorem, availability math, and consistency guarantees',
    accent: '#2DD4BF',
    topics: [
      {
        id: 'perf-vs-scale',
        title: 'Performance vs Scalability & Latency vs Throughput',
        level: 'Beginner',
        readMinutes: 4,
        summary: 'Why a fast single-user app can still collapse under 10,000 concurrent users.',
        explanation: [
          'Performance measures how fast a system handles a single request (latency, e.g., p95 = 45ms). Scalability measures how gracefully the system maintains that latency as load grows by adding resources (vertical vs horizontal scaling).',
          'Throughput is the number of operations completed per second (RPS/QPS). Aim for maximal throughput with acceptable tail latency (p95 and p99, never just averages).',
        ],
        keyTakeaways: [
          'Vertical scaling (bigger machine) is simple but hits hardware ceilings and creates a single point of failure.',
          'Horizontal scaling (more stateless nodes) scales elastically but requires load balancing and externalized state.',
          'Always measure p95/p99 latency — averages hide catastrophic tail slowdowns.',
        ],
        tradeoffs:
          'Horizontal scaling adds network hops, distributed debugging complexity, and deployment coordination compared to a single vertical server.',
        relatedTemplateId: 'url-shortener-scale',
        relatedTemplateLabel: '100k RPS URL Shortener',
      },
      {
        id: 'cap-consistency',
        title: 'CAP Theorem & Consistency Models',
        level: 'Beginner',
        readMinutes: 5,
        summary: 'Choosing between Consistency (CP) and Availability (AP) during network partitions.',
        explanation: [
          'In any distributed data store, network partitions (P) are inevitable. When a partition occurs, you must choose between Consistency (C — every read sees the latest write or errors) and Availability (A — every non-failing node returns a response, possibly stale).',
          'Modern systems also apply PACELC: even when there is no partition (E), you trade off Latency (L) vs Consistency (C).',
        ],
        keyTakeaways: [
          'Strong Consistency (CP): Banking ledgers, inventory reservations, distributed locks.',
          'Eventual Consistency (AP): Social feeds, view counters, DNS, shopping catalog caches.',
          'Read-your-own-writes: Pin a user to the primary DB for a few seconds after they mutate data.',
        ],
        tradeoffs:
          'Strong consistency across regions incurs cross-ocean round-trip latency (~80–150ms); eventual consistency is fast but requires conflict resolution.',
        relatedTemplateId: 'multi-region-saas',
        relatedTemplateLabel: 'Multi-Region HA SaaS',
      },
      {
        id: 'availability-nines',
        title: 'Availability Patterns & The "Nines"',
        level: 'Beginner',
        readMinutes: 4,
        summary: 'Active-Active vs Active-Passive failover and how downtime budgets work.',
        explanation: [
          'Availability is expressed in "nines": 99.9% allows 8.76 hours of downtime/year; 99.99% allows only 52.6 minutes/year; 99.999% allows 5.26 minutes/year.',
          'Components in sequence multiply failure risk (A_total = A1 × A2). Components in parallel dramatically increase reliability (A_total = 1 − (1 − A1)(1 − A2)).',
        ],
        keyTakeaways: [
          'Active-Passive (Failover): Standby takes over on heartbeat failure; simpler writes, brief failover gap.',
          'Active-Active: All regions/nodes serve live traffic simultaneously; higher utilization, harder write sync.',
          'Eliminate single points of failure (SPOF) at DNS, load balancer, compute, and database tiers.',
        ],
        tradeoffs:
          'Each extra "nine" typically doubles infrastructure and operational complexity. Match SLA targets to actual business cost of downtime.',
        relatedTemplateId: 'multi-region-saas',
        relatedTemplateLabel: 'Multi-Region HA SaaS',
      },
    ],
  },
  {
    id: 'networking-edge',
    order: 3,
    title: 'DNS, CDN, Load Balancing & Edge',
    subtitle: 'Traffic routing, L4 vs L7 load balancers, reverse proxies, and rate limiting',
    accent: '#F59E0B',
    topics: [
      {
        id: 'dns-cdn',
        title: 'DNS & Content Delivery Networks (Push vs Pull)',
        level: 'Beginner',
        readMinutes: 4,
        summary: 'Serving users from edge PoPs milliseconds away instead of crossing continents.',
        explanation: [
          'DNS translates human domain names into IP addresses using hierarchical resolvers (Root → TLD → Authoritative) with TTL caching. Geo-routing DNS directs users to the closest healthy region.',
          'CDNs cache static assets (images, JS bundles, video chunks) at global edge Points of Presence (PoPs), offloading 70–90% of origin read traffic.',
        ],
        keyTakeaways: [
          'Pull CDN: Fetches from origin on first cache miss; zero upload effort, ideal for high-traffic sites.',
          'Push CDN: You explicitly upload assets to edge; best for low-traffic or rarely changing large files.',
          'Use versioned asset filenames (app.a8f3c.js) so you can cache aggressively without stale-cache bugs.',
        ],
        tradeoffs:
          'Aggressive CDN TTLs cut origin cost dramatically, but emergency cache invalidations can take seconds to minutes globally.',
        relatedTemplateId: 'ecommerce-microservices',
        relatedTemplateLabel: 'Microservices E-Commerce',
      },
      {
        id: 'lb-reverse-proxy',
        title: 'Load Balancers (L4 vs L7) & API Gateways',
        level: 'Intermediate',
        readMinutes: 5,
        summary: 'Distributing traffic, terminating TLS, and centralizing cross-cutting edge policies.',
        explanation: [
          'Layer 4 (Transport) load balancers route packets using IP + TCP/UDP port without inspecting HTTP payloads — ultra-fast and ideal for raw throughput. Layer 7 (Application) load balancers inspect HTTP headers, paths, and cookies for smart routing.',
          'An API Gateway extends L7 routing with authentication (JWT/OIDC), rate limiting, request transformation, and observability.',
        ],
        keyTakeaways: [
          'Algorithms: Round Robin, Least Connections (best for uneven request durations), Consistent Hashing (best for sticky caches).',
          'Terminate TLS at the edge/LB to offload CPU-heavy crypto from application servers.',
          'Always run load balancers in HA pairs with deep /readyz health checks.',
        ],
        tradeoffs:
          'Centralizing too much business logic inside an API Gateway turns it into a brittle monolith — keep it strictly for perimeter concerns.',
        relatedTemplateId: 'ecommerce-microservices',
        relatedTemplateLabel: 'Microservices E-Commerce',
      },
      {
        id: 'rate-limiting',
        title: 'Rate Limiting & Throttling Algorithms',
        level: 'Intermediate',
        readMinutes: 4,
        summary: 'Protecting origins from DDoS, noisy neighbors, and runaway retry storms.',
        explanation: [
          'Rate limiters cap request volume per IP, API key, or tenant and return HTTP 429 (Too Many Requests) with a Retry-After header before traffic saturates databases or LLM budgets.',
          'In distributed clusters, counters live in a centralized low-latency Redis store using atomic Lua scripts.',
        ],
        keyTakeaways: [
          'Token Bucket: Allows controlled short bursts while enforcing a steady refill rate (most popular).',
          'Sliding Window Log / Counter: Smooths out boundary spikes that plague Fixed Window counters.',
          'Leaky Bucket: Processes requests at a strict constant outflow rate.',
        ],
        tradeoffs:
          'Strict global rate limiting adds a Redis hop per request; local in-memory limiters are faster but approximate across many replicas.',
        relatedTemplateId: 'webhook-async-jobs',
        relatedTemplateLabel: 'Resilient Webhook Engine',
      },
    ],
  },
  {
    id: 'databases-storage',
    order: 4,
    title: 'Databases, Sharding & Storage',
    subtitle: 'SQL vs NoSQL, replication, sharding, indexing, and data lakehouses',
    accent: '#34D399',
    topics: [
      {
        id: 'sql-vs-nosql',
        title: 'SQL (RDBMS) vs NoSQL (KV, Document, Wide-Column, Graph)',
        level: 'Beginner',
        readMinutes: 5,
        summary: 'Choosing the right storage engine for your access patterns and consistency needs.',
        explanation: [
          'Relational databases (PostgreSQL, MySQL) provide ACID transactions, strict schemas, and rich SQL joins — the safest default for financial ledgers, orders, and structured domain data.',
          'NoSQL stores trade relational joins for horizontal scale or specialized access: Key-Value (DynamoDB/Redis), Document (MongoDB), Wide-Column (Cassandra), Graph (Neo4j), and Columnar OLAP (ClickHouse).',
        ],
        keyTakeaways: [
          'Start with PostgreSQL unless you have a concrete scale or access-pattern reason not to.',
          'Use Key-Value / Wide-Column stores for massive write throughput or simple partition-key lookups.',
          'Use Columnar OLAP (ClickHouse/BigQuery) for analytics — never run heavy BI aggregations on your OLTP primary.',
        ],
        tradeoffs:
          'NoSQL scales horizontally more easily, but pushes data modeling, denormalization, and referential integrity onto application code.',
        relatedTemplateId: 'url-shortener-scale',
        relatedTemplateLabel: '100k RPS URL Shortener',
      },
      {
        id: 'replication-sharding',
        title: 'Replication, Partitioning & Sharding',
        level: 'Intermediate',
        readMinutes: 6,
        summary: 'Scaling reads with replicas and scaling writes by splitting data across shards.',
        explanation: [
          'Primary-Replica replication copies writes to read replicas, scaling read-heavy workloads (90%+ reads) effortlessly. Multi-primary allows writes in multiple regions but introduces write-conflict resolution.',
          'Sharding horizontally partitions rows across independent database instances using a shard key (e.g., tenant_id or user_id) when a single primary hits write/storage limits.',
        ],
        keyTakeaways: [
          'Pick a high-cardinality shard key to avoid "hot partitions" (celebrity problem).',
          'Cross-shard joins and distributed transactions are slow — co-locate related entities on the same shard.',
          'Use Consistent Hashing to minimize data movement when adding or removing shards.',
        ],
        tradeoffs:
          'Sharding dramatically increases operational complexity (resharding, schema migrations, backups). Exhaust indexing, caching, and read replicas first.',
        relatedTemplateId: 'multi-region-saas',
        relatedTemplateLabel: 'Multi-Region HA SaaS',
      },
    ],
  },
  {
    id: 'caching-async',
    order: 5,
    title: 'Caching & Asynchronous Messaging',
    subtitle: 'Cache strategies, eviction, message queues, Kafka streams, and backpressure',
    accent: '#F472B6',
    topics: [
      {
        id: 'caching-strategies',
        title: 'Caching Strategies (Cache-Aside, Write-Through, Write-Back)',
        level: 'Beginner',
        readMinutes: 5,
        summary: 'Serving hot data from RAM in <1ms while avoiding stale reads and stampedes.',
        explanation: [
          'Caching stores frequently accessed data in fast in-memory stores (Redis, Memcached) to slash database load and latency. Most real-world traffic follows a power-law (80/20) distribution.',
          'Cache-Aside (Lazy Loading) is the most common pattern: app checks cache first; on miss, reads DB and populates cache with a TTL.',
        ],
        keyTakeaways: [
          'Write-Through: Writes go to cache and DB synchronously — strong cache freshness, slightly slower writes.',
          'Write-Back (Write-Behind): Writes hit cache first and flush async to DB — ultra-fast writes, risk of data loss on crash.',
          'Prevent Cache Stampede (Thundering Herd) with request coalescing (singleflight) and jittered TTLs.',
        ],
        tradeoffs:
          'Caching introduces cache invalidation bugs and memory cost. Never cache unbounded unique queries without an LRU/LFU eviction policy.',
        relatedTemplateId: 'url-shortener-scale',
        relatedTemplateLabel: '100k RPS URL Shortener',
      },
      {
        id: 'queues-streams-dlq',
        title: 'Message Queues vs Event Streams, Backpressure & DLQ',
        level: 'Intermediate',
        readMinutes: 5,
        summary: 'Decoupling bursty producers from slower consumers for resilient async processing.',
        explanation: [
          'Message Queues (SQS, RabbitMQ) act as work buffers: each task is delivered to one worker and deleted after ACK. Event Streams (Kafka, Redpanda) are durable, replayable append-only logs where multiple independent consumer groups read at their own pace.',
          'Always pair queues with exponential backoff retries, idempotent consumers, and a Dead-Letter Queue (DLQ) for poison-pill messages.',
        ],
        keyTakeaways: [
          'Queue-Based Load Leveling absorbs 50x traffic spikes without crashing downstream databases.',
          'Idempotency keys guarantee that at-least-once retries never double-charge a user.',
          'Transactional Outbox + CDC (Debezium) eliminates dual-write inconsistency between DB and Kafka.',
        ],
        tradeoffs:
          'Async pipelines improve resilience and fast 202 ACKs, but clients cannot receive immediate synchronous processing results.',
        relatedTemplateId: 'realtime-streaming',
        relatedTemplateLabel: 'Real-Time Streaming & OLAP',
      },
    ],
  },
  {
    id: 'patterns-resiliency',
    order: 6,
    title: 'Cloud Architecture & Resiliency Patterns',
    subtitle: 'CQRS, Saga, Circuit Breakers, Bulkheads, BFF, and Strangler Fig',
    accent: '#818CF8',
    topics: [
      {
        id: 'cqrs-saga',
        title: 'CQRS, Saga Pattern & Outbox',
        level: 'Advanced',
        readMinutes: 5,
        summary: 'Separating read/write models and coordinating multi-service transactions without 2PC.',
        explanation: [
          'CQRS (Command Query Responsibility Segregation) separates write models (normalized OLTP) from read models (denormalized Elasticsearch/Redis views) so each scales independently.',
          'In microservices, distributed 2-Phase Commit locks don\'t scale. The Saga pattern breaks a workflow (e.g., Checkout) into local transactions with compensating rollback actions if a downstream step fails.',
        ],
        keyTakeaways: [
          'Choreography Saga: Services react to Kafka domain events (loose coupling, harder to trace).',
          'Orchestration Saga: A central workflow engine (Temporal) directs steps (clear state, easy retries).',
          'BFF (Backend for Frontend) tailors API aggregation specifically for Web vs Mobile clients.',
        ],
        tradeoffs:
          'CQRS and Sagas introduce eventual consistency and extra moving parts — only adopt them when monolith ACID transactions genuinely bottleneck.',
        relatedTemplateId: 'ecommerce-microservices',
        relatedTemplateLabel: 'Microservices E-Commerce',
      },
      {
        id: 'circuit-breaker-bulkhead',
        title: 'Circuit Breakers, Bulkheads & Strangler Fig',
        level: 'Intermediate',
        readMinutes: 4,
        summary: 'Stopping cascading failures and safely migrating legacy monoliths.',
        explanation: [
          'A Circuit Breaker monitors downstream error rates; when a dependency fails repeatedly, it trips "Open" and fails fast immediately so calling services don\'t exhaust thread pools waiting on timeouts.',
          'Bulkheads isolate connection pools/workers per tenant or feature so one noisy dependency cannot sink the entire ship. Strangler Fig incrementally routes endpoints from a legacy monolith to new services.',
        ],
        keyTakeaways: [
          'Always set aggressive timeouts + jittered exponential backoff on every outbound network call.',
          'Gatekeeper & Valet Key patterns: Issue short-lived signed S3 upload URLs so large files bypass your API servers.',
          'Sidecar / Service Mesh (Istio) handles mTLS, retries, and circuit breaking transparently.',
        ],
        tradeoffs:
          'Misconfigured retry storms without circuit breakers can amplify an outage by 10x ("self-inflicted DDoS").',
        relatedTemplateId: 'webhook-async-jobs',
        relatedTemplateLabel: 'Resilient Webhook Engine',
      },
    ],
  },
  {
    id: 'ai-system-design',
    order: 7,
    title: 'AI, RAG & Agentic System Design',
    subtitle: 'Hybrid RAG, Multi-Agent MCP, Semantic Caching, Guardrails, and LLMOps',
    accent: '#C084FC',
    topics: [
      {
        id: 'rag-architecture',
        title: 'Production RAG & Hybrid Retrieval',
        level: 'Intermediate',
        readMinutes: 5,
        summary: 'Grounding LLMs in private enterprise knowledge with strict ACLs and low hallucination.',
        explanation: [
          'Retrieval-Augmented Generation (RAG) decouples reasoning (LLM) from private knowledge (Vector DB). Production RAG combines dense semantic embeddings + BM25 keyword search (Hybrid Retrieval) followed by a cross-encoder reranker.',
          'Document ingestion runs asynchronously via an Object Store → Queue → Chunk & Embed Worker pipeline so large PDFs never block online queries.',
        ],
        keyTakeaways: [
          'Enforce tenant_id and RBAC document ACLs as pre-filters in the Vector DB — never trust prompts for security.',
          'Semantic caching in Redis cuts repetitive LLM token cost by 30–45%.',
          'Track retrieval Recall@K separately from generation Groundedness in your eval suite.',
        ],
        tradeoffs:
          'Smaller chunks improve retrieval precision but can lose surrounding context; parent-document retrieval or contextual chunking balances both.',
        relatedTemplateId: 'rag-ai-agent',
        relatedTemplateLabel: 'RAG & AI Agent Platform',
      },
      {
        id: 'agents-mcp-guardrails',
        title: 'Multi-Agent Workflows, MCP Tools & Guardrails',
        level: 'Advanced',
        readMinutes: 5,
        summary: 'Building reliable, auditable AI agents with human-in-the-loop safety boundaries.',
        explanation: [
          'Autonomous agents loop through Plan → Tool Call → Observe. Using explicit state graphs (Supervisor/Specialist) and standardized MCP (Model Context Protocol) tool servers makes agent execution inspectable and resumable.',
          'Production agents wrap every LLM and tool boundary with policy guardrails (PII redaction, prompt-injection detection, step budgets) and Human-in-the-Loop (HITL) approval for destructive actions.',
        ],
        keyTakeaways: [
          'Cap max tool iterations and token spend per task to prevent infinite reasoning loops.',
          'Trace every prompt, tool payload, and latency span with OpenTelemetry.',
          'Start with a deterministic rules baseline + evals before adding autonomous multi-agent loops.',
        ],
        tradeoffs:
          'Multi-agent loops unlock complex multi-step reasoning, but multiply latency, token cost, and non-deterministic failure modes.',
        relatedTemplateId: 'multi-agent-mcp',
        relatedTemplateLabel: 'Multi-Agent Workflow & MCP Hub',
      },
      {
        id: 'llmops-voice-serving',
        title: 'AI Gateways, GPU Serving (vLLM) & Low-Latency Voice',
        level: 'Advanced',
        readMinutes: 5,
        summary: 'Routing across models, optimizing TTFT, and serving real-time multimodal voice.',
        explanation: [
          'An Enterprise AI Gateway centralizes SSO token budgets, PII scrubbing, semantic caching, and multi-provider failover (Cloud Frontier LLMs + private VPC vLLM GPUs).',
          'Real-time voice assistants target <450ms voice-to-voice latency using WebRTC UDP media edges, streaming ASR partial transcripts, and chunked TTS with instant barge-in cancellation.',
        ],
        keyTakeaways: [
          'vLLM PagedAttention + continuous batching increases GPU serving throughput 3–5x.',
          'Route simple classification/extraction to fast Flash models and reserve Frontier models for hard reasoning.',
          'Gate every fine-tuned model promotion on automated golden-dataset evals + canary rollouts.',
        ],
        tradeoffs:
          'Self-hosting GPUs ensures zero data egress and predictable cost at high steady volume, while cloud APIs win on elasticity and frontier quality.',
        relatedTemplateId: 'enterprise-ai-gateway',
        relatedTemplateLabel: 'Enterprise AI Gateway (LLMOps)',
      },
    ],
  },
];
