---
type: community
cohesion: 0.25
members: 11
---

# User Account Repository Queries

**Cohesion:** 0.25 - loosely connected
**Members:** 11 nodes

## Members
- [[dot-constructor()_15]] - code - backend-api/src/utils/errors.ts
- [[dot-createUser()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-createUser()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-findUserByEmail()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-findUserByEmail()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-findUserById()_2]] - code - backend-api/src/db/repositories.ts
- [[dot-findUserById()_3]] - code - backend-api/src/db/repositories.ts
- [[dot-mapUser()]] - code - backend-api/src/db/repositories.ts
- [[dot-signAccessToken()]] - code - backend-api/src/services/auth/jwtService.ts
- [[ConflictError]] - code - backend-api/src/utils/errors.ts
- [[UserRecord]] - code - backend-api/src/types/contracts.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/User_Account_Repository_Queries
SORT file.name ASC
```

## Connections to other communities
- 6 edges to [[_COMMUNITY_Repositories & CRM Integration]]
- 4 edges to [[_COMMUNITY_Supabase Data Store Methods]]
- 4 edges to [[_COMMUNITY_Auth, Rate Limit & Security]]
- 4 edges to [[_COMMUNITY_Firestore Data Store Methods]]
- 3 edges to [[_COMMUNITY_In-Memory Store & Feedback]]
- 3 edges to [[_COMMUNITY_DataStore Interface Contract]]

## Top bridge nodes
- [[UserRecord]] - degree 18, connects to 4 communities
- [[ConflictError]] - degree 9, connects to 3 communities
- [[dot-mapUser()]] - degree 5, connects to 1 community
- [[dot-createUser()_3]] - degree 4, connects to 1 community
- [[dot-createUser()_2]] - degree 3, connects to 1 community