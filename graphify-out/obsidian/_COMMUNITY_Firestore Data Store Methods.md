---
type: community
cohesion: 0.14
members: 16
---

# Firestore Data Store Methods

**Cohesion:** 0.14 - loosely connected
**Members:** 16 nodes

## Members
- [[dot-constructor()_10]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-createCRMLead()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-createCodeLog()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-createUser()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-findCRMLeadByIdempotencyKey()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-findUserByEmail()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-findUserById()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-getDashboardStats()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-listCRMLeads()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-listCodeLogsByUser()]] - code - backend-api/src/db/firestoreRepository.ts
- [[dot-listRecentCodeLogs()]] - code - backend-api/src/db/firestoreRepository.ts
- [[CreateCRMLeadInput]] - code - backend-api/src/db/repositories.ts
- [[DashboardStats]] - code - backend-api/src/db/repositories.ts
- [[FirestoreDataStore]] - code - backend-api/src/db/firestoreRepository.ts
- [[PaginatedCodeLogs]] - code - backend-api/src/db/repositories.ts
- [[hashDocKey()]] - code - backend-api/src/db/firestoreRepository.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Firestore_Data_Store_Methods
SORT file.name ASC
```

## Connections to other communities
- 11 edges to [[_COMMUNITY_Repositories & CRM Integration]]
- 5 edges to [[_COMMUNITY_In-Memory Store & Feedback]]
- 4 edges to [[_COMMUNITY_CRM Lead Sync Operations]]
- 4 edges to [[_COMMUNITY_User Account Repository Queries]]
- 2 edges to [[_COMMUNITY_Express App & Config]]
- 1 edge to [[_COMMUNITY_DataStore Interface Contract]]
- 1 edge to [[_COMMUNITY_AI Orchestrator & Analyzer]]

## Top bridge nodes
- [[FirestoreDataStore]] - degree 20, connects to 5 communities
- [[dot-createUser()]] - degree 5, connects to 2 communities
- [[PaginatedCodeLogs]] - degree 4, connects to 2 communities
- [[dot-createCodeLog()]] - degree 3, connects to 2 communities
- [[dot-createCRMLead()]] - degree 4, connects to 1 community