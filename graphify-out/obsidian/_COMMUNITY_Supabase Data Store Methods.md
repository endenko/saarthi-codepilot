---
type: community
cohesion: 0.31
members: 10
---

# Supabase Data Store Methods

**Cohesion:** 0.31 - loosely connected
**Members:** 10 nodes

## Members
- [[dot-constructor()_16]] - code - backend-api/src/db/repositories.ts
- [[dot-createCodeLog()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-createFeedback()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-getDashboardStats()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-listCodeLogsByUser()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-listRecentCodeLogs()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-listRecentFeedback()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-mapCodeLog()]] - code - backend-api/src/db/repositories.ts
- [[dot-mapFeedback()]] - code - backend-api/src/db/repositories.ts
- [[SupabaseDataStore]] - code - backend-api/src/db/repositories.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Supabase_Data_Store_Methods
SORT file.name ASC
```

## Connections to other communities
- 6 edges to [[_COMMUNITY_In-Memory Store & Feedback]]
- 5 edges to [[_COMMUNITY_CRM Lead Sync Operations]]
- 4 edges to [[_COMMUNITY_User Account Repository Queries]]
- 2 edges to [[_COMMUNITY_Express App & Config]]
- 1 edge to [[_COMMUNITY_DataStore Interface Contract]]
- 1 edge to [[_COMMUNITY_Repositories & CRM Integration]]

## Top bridge nodes
- [[SupabaseDataStore]] - degree 22, connects to 5 communities
- [[dot-mapCodeLog()]] - degree 5, connects to 1 community
- [[dot-mapFeedback()]] - degree 4, connects to 1 community
- [[dot-createCodeLog()_3]] - degree 3, connects to 1 community
- [[dot-createFeedback()_3]] - degree 3, connects to 1 community