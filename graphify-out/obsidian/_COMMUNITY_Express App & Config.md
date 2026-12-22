---
type: community
cohesion: 0.08
members: 65
---

# Express App & Config

**Cohesion:** 0.08 - loosely connected
**Members:** 65 nodes

## Members
- [[dot-buildCRMPayload()]] - code - backend-api/src/services/crm/crmService.ts
- [[dot-close()]] - code - backend-api/src/services/cache/redisClient.ts
- [[dot-close()_1]] - code - backend-api/src/services/cache/redisClient.ts
- [[dot-close()_2]] - code - backend-api/src/services/cache/redisClient.ts
- [[dot-constructor()]] - code - backend-api/src/services/ai/providers.ts
- [[dot-constructor()_1]] - code - backend-api/src/services/ai/providers.ts
- [[dot-constructor()_2]] - code - backend-api/src/services/auth/jwtService.ts
- [[dot-constructor()_3]] - code - backend-api/src/services/cache/redisClient.ts
- [[dot-constructor()_4]] - code - backend-api/src/services/crm/crmService.ts
- [[dot-consumeDailyQuota()]] - code - backend-api/src/services/cache/redisClient.ts
- [[dot-consumeDailyQuota()_1]] - code - backend-api/src/services/cache/redisClient.ts
- [[dot-dispatchToKaryaSaarthiCRM()]] - code - backend-api/src/services/crm/crmService.ts
- [[dot-error()]] - code - backend-api/src/utils/logger.ts
- [[dot-error()_1]] - code - backend-api/src/utils/logger.ts
- [[dot-info()]] - code - backend-api/src/utils/logger.ts
- [[dot-info()_1]] - code - backend-api/src/utils/logger.ts
- [[dot-syncExtensionSignup()]] - code - backend-api/src/services/crm/crmService.ts
- [[dot-warn()]] - code - backend-api/src/utils/logger.ts
- [[dot-warn()_1]] - code - backend-api/src/utils/logger.ts
- [[AppConfig]] - code - backend-api/src/config/env.ts
- [[AppDependencies]] - code - backend-api/src/app.ts
- [[BuiltApp]] - code - backend-api/src/app.ts
- [[CRMService]] - code - backend-api/src/services/crm/crmService.ts
- [[DashboardRouterDeps]] - code - backend-api/src/routes/dashboardRoutes.ts
- [[EnvSchema]] - code - backend-api/src/config/env.ts
- [[InMemoryRateLimitStore]] - code - backend-api/src/services/cache/redisClient.ts
- [[Logger]] - code - backend-api/src/utils/logger.ts
- [[RateLimitStore]] - code - backend-api/src/services/cache/redisClient.ts
- [[RedisRateLimitStore]] - code - backend-api/src/services/cache/redisClient.ts
- [[SECRET_PATTERNS]] - code - backend-api/src/utils/logger.ts
- [[WebhookRouterDeps]] - code - backend-api/src/routes/webhookRoutes.ts
- [[app.ts]] - code - backend-api/src/app.ts
- [[applySecurityMiddleware()]] - code - backend-api/src/middleware/security.ts
- [[buildTestHarness()]] - code - backend-api/tests/integration/api.test.ts
- [[captureBackendException()]] - code - backend-api/src/services/monitoring/sentry.ts
- [[createApp()]] - code - backend-api/src/app.ts
- [[createDashboardRouter()]] - code - backend-api/src/routes/dashboardRoutes.ts
- [[createErrorHandler()]] - code - backend-api/src/middleware/security.ts
- [[createFirestoreClient()]] - code - backend-api/src/db/firebaseClient.ts
- [[createLogger()]] - code - backend-api/src/utils/logger.ts
- [[createRateLimitStore()]] - code - backend-api/src/services/cache/redisClient.ts
- [[createSupabaseClient()]] - code - backend-api/src/db/supabaseClient.ts
- [[dashboardRoutes.ts]] - code - backend-api/src/routes/dashboardRoutes.ts
- [[e2eStudioFlow.test.ts]] - code - backend-api/tests/integration/e2eStudioFlow.test.ts
- [[emit()]] - code - backend-api/src/utils/logger.ts
- [[env.ts]] - code - backend-api/src/config/env.ts
- [[firebaseClient.ts]] - code - backend-api/src/db/firebaseClient.ts
- [[getUtcDayWindow()]] - code - backend-api/src/services/cache/redisClient.ts
- [[index.ts]] - code - backend-api/src/index.ts
- [[initSentry()]] - code - backend-api/src/services/monitoring/sentry.ts
- [[isAllowedOrigin()]] - code - backend-api/src/middleware/security.ts
- [[isSentryEnabled()]] - code - backend-api/src/services/monitoring/sentry.ts
- [[loadConfig()]] - code - backend-api/src/config/env.ts
- [[logger.ts]] - code - backend-api/src/utils/logger.ts
- [[redactSecrets()]] - code - backend-api/src/utils/logger.ts
- [[redisClient.ts]] - code - backend-api/src/services/cache/redisClient.ts
- [[ref_fs]] - concept
- [[resolveDataStore()]] - code - backend-api/src/app.ts
- [[sanitizeLogMeta()]] - code - backend-api/src/utils/logger.ts
- [[security.ts]] - code - backend-api/src/middleware/security.ts
- [[sentry.ts]] - code - backend-api/src/services/monitoring/sentry.ts
- [[server]] - code - backend-api/src/index.ts
- [[shutdown()]] - code - backend-api/src/index.ts
- [[supabaseClient.ts]] - code - backend-api/src/db/supabaseClient.ts
- [[{ app, config, store, rateLimitStore, logger }]] - code - backend-api/src/index.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Express_App__Config
SORT file.name ASC
```

## Connections to other communities
- 49 edges to [[_COMMUNITY_Auth, Rate Limit & Security]]
- 29 edges to [[_COMMUNITY_Repositories & CRM Integration]]
- 27 edges to [[_COMMUNITY_AI Orchestrator & Analyzer]]
- 8 edges to [[_COMMUNITY_DataStore Interface Contract]]
- 7 edges to [[_COMMUNITY_Backend Dependencies & Sentry]]
- 3 edges to [[_COMMUNITY_In-Memory Store & Feedback]]
- 3 edges to [[_COMMUNITY_CRM Lead Sync Operations]]
- 2 edges to [[_COMMUNITY_Supabase Data Store Methods]]
- 2 edges to [[_COMMUNITY_Firestore Data Store Methods]]
- 1 edge to [[_COMMUNITY_VS Code Extension & Telemetry]]

## Top bridge nodes
- [[app.ts]] - degree 55, connects to 8 communities
- [[env.ts]] - degree 20, connects to 4 communities
- [[dashboardRoutes.ts]] - degree 12, connects to 4 communities
- [[createApp()]] - degree 24, connects to 3 communities
- [[AppConfig]] - degree 20, connects to 3 communities