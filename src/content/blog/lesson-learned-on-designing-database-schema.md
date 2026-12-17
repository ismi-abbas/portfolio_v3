---
title: "What I Learned About Database Design from Modelling Statuses"
publishedAt: 2026-07-26T12:53:40.394Z
updatedAt: 2026-12-16T14:12:54Z
draft: false
categories:
  - "Database"
  - "Backend"
---

When I first started designing status fields, I wanted everything to be centralised.

Instead of storing values such as `pending`, `processing`, or `completed` directly on each record, I created a shared status table:

```sql
CREATE TABLE status_master (
  id SMALLINT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT NOT NULL
);
```

Other tables referenced it through a foreign key:

```sql
CREATE TABLE orders (
  id BIGINT PRIMARY KEY,
  status_id SMALLINT REFERENCES status_master(id)
);
```
