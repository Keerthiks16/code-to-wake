// ============================================================
// CODE TO WAKE — System Design Question Bank
// ============================================================
import { SystemDesignQuestion } from '../types';

export const systemDesignQuestions: SystemDesignQuestion[] = [
  // =================== EASY ===================
  {
    id: 'sd-e-001',
    type: 'system_design',
    difficulty: 'easy',
    category: 'Web Systems',
    question: 'How would you design a URL Shortener like bit.ly?',
    scenario: 'You need to design a service that takes long URLs and creates short, unique aliases. When users visit the short URL, they get redirected to the original long URL. Think about how you would store the mappings and generate short codes.',
    requiredConcepts: ['database', 'hash', 'redirect', 'unique', 'base62', 'mapping', 'key-value', 'id'],
    sampleAnswer: 'Use a database to store mappings between short codes and long URLs. Generate short codes using Base62 encoding of an auto-incrementing ID or a hash of the URL. When a short URL is accessed, look up the mapping and issue a 301/302 redirect. Use caching (Redis) for frequently accessed URLs.',
    tags: ['url-shortener', 'hashing'],
  },
  {
    id: 'sd-e-002',
    type: 'system_design',
    difficulty: 'easy',
    category: 'Storage',
    question: 'How would you design a file storage service like Google Drive?',
    scenario: 'Users need to upload, download, and share files. Files should be organized in folders. Think about how you would handle file storage, metadata, and user access control.',
    requiredConcepts: ['storage', 'metadata', 'upload', 'download', 'permission', 'folder', 'database', 'cloud', 'access control'],
    sampleAnswer: 'Store file metadata (name, size, owner, permissions) in a database. Store actual files in cloud object storage (like S3). Use a hierarchical folder structure in the database. Implement access control lists (ACLs) for sharing. Support chunked uploads for large files.',
    tags: ['file-storage', 'cloud'],
  },
  {
    id: 'sd-e-003',
    type: 'system_design',
    difficulty: 'easy',
    category: 'Social',
    question: 'How would you design a simple to-do list application?',
    scenario: 'Users can create, read, update, and delete tasks. Tasks can be marked as complete. Users should be able to organize tasks into lists. Think about the data model and API design.',
    requiredConcepts: ['crud', 'database', 'api', 'user', 'task', 'status', 'list', 'create', 'update', 'delete'],
    sampleAnswer: 'Use a REST API with endpoints for CRUD operations on tasks and lists. Data model: Users, Lists, Tasks with foreign keys. Each task has: id, title, description, status (todo/done), priority, due_date, list_id. Use a relational database for structured queries.',
    tags: ['todo', 'crud', 'rest-api'],
  },

  // =================== MEDIUM ===================
  {
    id: 'sd-m-001',
    type: 'system_design',
    difficulty: 'medium',
    category: 'Messaging',
    question: 'How would you design a real-time chat application like WhatsApp?',
    scenario: 'The app needs to support one-on-one and group chats. Messages should be delivered in real-time. Consider message storage, delivery guarantees, and what happens when a user is offline.',
    requiredConcepts: ['websocket', 'message', 'queue', 'database', 'real-time', 'offline', 'push notification', 'group', 'delivery', 'acknowledgment'],
    sampleAnswer: 'Use WebSockets for real-time bidirectional communication. Store messages in a database (NoSQL for scale). Implement message queues for offline delivery. Use push notifications for background alerts. Group chats use a fan-out mechanism. Message states: sent, delivered, read. Use message acknowledgments.',
    tags: ['chat', 'real-time', 'websocket'],
  },
  {
    id: 'sd-m-002',
    type: 'system_design',
    difficulty: 'medium',
    category: 'Social Media',
    question: 'How would you design a News Feed system like Instagram/Twitter?',
    scenario: 'Users follow other users and see their posts in a chronological or ranked feed. Consider how posts are stored, how the feed is generated, and how to handle users with millions of followers.',
    requiredConcepts: ['feed', 'follow', 'cache', 'database', 'fan-out', 'timeline', 'ranking', 'pagination', 'push', 'pull'],
    sampleAnswer: 'Two approaches: Fan-out on write (push model) — when a user posts, write to all followers\' feeds. Fan-out on read (pull model) — when a user opens their feed, fetch posts from all followed users. Hybrid: push for normal users, pull for celebrities. Use Redis for feed caching. Implement pagination.',
    tags: ['news-feed', 'fan-out', 'social'],
  },
  {
    id: 'sd-m-003',
    type: 'system_design',
    difficulty: 'medium',
    category: 'E-commerce',
    question: 'How would you design a rate limiter?',
    scenario: 'You need to limit the number of API requests a user can make within a time window (e.g., 100 requests per minute). Think about different algorithms and where to implement this.',
    requiredConcepts: ['rate limit', 'token bucket', 'sliding window', 'counter', 'redis', 'middleware', 'api', 'throttle', 'window'],
    sampleAnswer: 'Common algorithms: Token Bucket (tokens refill at a fixed rate), Sliding Window Counter (count requests in a rolling time window), Fixed Window Counter. Implement as middleware. Use Redis for distributed counting. Return 429 (Too Many Requests) when limit is exceeded. Include rate limit headers in responses.',
    tags: ['rate-limiter', 'api-design'],
  },

  // =================== HARD ===================
  {
    id: 'sd-h-001',
    type: 'system_design',
    difficulty: 'hard',
    category: 'Search',
    question: 'How would you design a search engine like Google?',
    scenario: 'You need to crawl the web, index pages, and return relevant results for user queries in milliseconds. Consider crawling strategy, indexing (inverted index), ranking (PageRank), and serving results at scale.',
    requiredConcepts: ['crawler', 'index', 'inverted index', 'pagerank', 'ranking', 'distributed', 'cache', 'query', 'relevance', 'shard'],
    sampleAnswer: 'Web Crawler: BFS/DFS crawl with politeness policies. Indexer: Build an inverted index (word → list of documents). Ranker: Use PageRank (link analysis) + TF-IDF for relevance scoring. Serving: Shard the index across many servers. Use caching for popular queries. Handle typos with spell correction. Support autocomplete with a trie.',
    tags: ['search-engine', 'distributed-systems', 'indexing'],
  },
  {
    id: 'sd-h-002',
    type: 'system_design',
    difficulty: 'hard',
    category: 'Distributed Systems',
    question: 'How would you design a distributed cache like Redis?',
    scenario: 'You need a fast, in-memory key-value store that works across multiple servers. Consider data partitioning, replication, eviction policies, and consistency.',
    requiredConcepts: ['hash', 'consistent hashing', 'replication', 'eviction', 'lru', 'partition', 'shard', 'memory', 'cluster', 'failover'],
    sampleAnswer: 'Use consistent hashing to distribute keys across cache nodes. Replication: master-slave for read scaling and fault tolerance. Eviction policies: LRU (Least Recently Used), LFU (Least Frequently Used), TTL-based. Handle cache misses with a cache-aside pattern. Monitor hit rates. Use gossip protocol for cluster membership.',
    tags: ['cache', 'distributed-systems', 'consistent-hashing'],
  },
];
