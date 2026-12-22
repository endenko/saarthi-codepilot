---
type: community
cohesion: 0.33
members: 11
---

# CRM Lead Sync Operations

**Cohesion:** 0.33 - loosely connected
**Members:** 11 nodes

## Members
- [[dot-createCRMLead()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-findCRMLeadByIdempotencyKey()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-listCRMLeads()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-mapCRMLead()]] - code - backend-api/src/db/repositories.ts
- [[dot-updateCRMLeadSync()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-updateCRMLeadSync()_1]] - code - backend-api/src/db/repositories.ts
- [[dot-updateCRMLeadSync()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-updateCRMLeadSync()_3]] - code - backend-api/src/db/repositories.ts
- [[CRMLeadRecord]] - code - backend-api/src/types/contracts.ts
- [[CRMSyncStatus]] - code - backend-api/src/types/contracts.ts
- [[SyncLeadResult]] - code - backend-api/src/services/crm/crmService.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/CRM_Lead_Sync_Operations
SORT file.name ASC
```

## Connections to other communities
- 8 edges to [[_COMMUNITY_Repositories & CRM Integration]]
- 5 edges to [[_COMMUNITY_Supabase Data Store Methods]]
- 4 edges to [[_COMMUNITY_In-Memory Store & Feedback]]
- 4 edges to [[_COMMUNITY_Firestore Data Store Methods]]
- 4 edges to [[_COMMUNITY_DataStore Interface Contract]]
- 3 edges to [[_COMMUNITY_Express App & Config]]

## Top bridge nodes
- [[CRMLeadRecord]] - degree 24, connects to 5 communities
- [[dot-updateCRMLeadSync()_1]] - degree 4, connects to 2 communities
- [[CRMSyncStatus]] - degree 7, connects to 1 community
- [[dot-mapCRMLead()]] - degree 6, connects to 1 community
- [[dot-createCRMLead()_2]] - degree 4, connects to 1 community