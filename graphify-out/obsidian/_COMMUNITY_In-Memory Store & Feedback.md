---
type: community
cohesion: 0.16
members: 16
---

# In-Memory Store & Feedback

**Cohesion:** 0.16 - loosely connected
**Members:** 16 nodes

## Members
- [[dot-createCRMLead()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-createCodeLog()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-createFeedback()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-createFeedback()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-createFeedback()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-findCRMLeadByIdempotencyKey()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-getDashboardStats()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-listCRMLeads()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-listCodeLogsByUser()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-listRecentCodeLogs()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-listRecentFeedback()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-listRecentFeedback()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-listRecentFeedback()_2]] - code - backend-api/src/db/repositories.ts
- [[CodeLogRecord]] - code - backend-api/src/types/contracts.ts
- [[FeedbackRecord]] - code - backend-api/src/types/contracts.ts
- [[InMemoryDataStore]] - code - backend-api/src/db/repositories.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/In-Memory_Store__Feedback
SORT file.name ASC
```

## Connections to other communities
- 9 edges to [[_COMMUNITY_Repositories & CRM Integration]]
- 6 edges to [[_COMMUNITY_Supabase Data Store Methods]]
- 5 edges to [[_COMMUNITY_DataStore Interface Contract]]
- 5 edges to [[_COMMUNITY_Firestore Data Store Methods]]
- 4 edges to [[_COMMUNITY_CRM Lead Sync Operations]]
- 3 edges to [[_COMMUNITY_Express App & Config]]
- 3 edges to [[_COMMUNITY_User Account Repository Queries]]

## Top bridge nodes
- [[InMemoryDataStore]] - degree 21, connects to 5 communities
- [[CodeLogRecord]] - degree 14, connects to 4 communities
- [[FeedbackRecord]] - degree 13, connects to 2 communities
- [[dot-createFeedback()]] - degree 3, connects to 2 communities
- [[dot-listRecentFeedback()]] - degree 2, connects to 1 community