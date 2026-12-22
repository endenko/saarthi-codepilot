---
type: community
cohesion: 0.18
members: 11
---

# DataStore Interface Contract

**Cohesion:** 0.18 - loosely connected
**Members:** 11 nodes

## Members
- [[dot-createCRMLead()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-createCodeLog()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-createUser()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-findCRMLeadByIdempotencyKey()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-findUserByEmail()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-findUserById()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-getDashboardStats()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-listCRMLeads()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-listCodeLogsByUser()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-listRecentCodeLogs()_2]] - code - backend-api/src/db/repositories.ts
- [[DataStore]] - code - backend-api/src/db/repositories.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/DataStore_Interface_Contract
SORT file.name ASC
```

## Connections to other communities
- 8 edges to [[_COMMUNITY_Express App & Config]]
- 7 edges to [[_COMMUNITY_Auth, Rate Limit & Security]]
- 5 edges to [[_COMMUNITY_In-Memory Store & Feedback]]
- 4 edges to [[_COMMUNITY_CRM Lead Sync Operations]]
- 3 edges to [[_COMMUNITY_User Account Repository Queries]]
- 3 edges to [[_COMMUNITY_Repositories & CRM Integration]]
- 1 edge to [[_COMMUNITY_Supabase Data Store Methods]]
- 1 edge to [[_COMMUNITY_Firestore Data Store Methods]]

## Top bridge nodes
- [[DataStore]] - degree 33, connects to 7 communities
- [[dot-createCRMLead()_3]] - degree 3, connects to 2 communities
- [[dot-createCodeLog()_2]] - degree 2, connects to 1 community
- [[dot-createUser()_1]] - degree 2, connects to 1 community
- [[dot-findCRMLeadByIdempotencyKey()_3]] - degree 2, connects to 1 community