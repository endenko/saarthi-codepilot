---
type: community
cohesion: 0.10
members: 54
---

# Auth, Rate Limit & Security

**Cohesion:** 0.10 - loosely connected
**Members:** 54 nodes

## Members
- [[dot-constructor()_11]] - code - backend-api/src/utils/errors.ts
- [[dot-constructor()_12]] - code - backend-api/src/utils/errors.ts
- [[dot-constructor()_13]] - code - backend-api/src/utils/errors.ts
- [[dot-constructor()_14]] - code - backend-api/src/utils/errors.ts
- [[dot-consumeDailyQuota()_2]] - code - backend-api/src/services/cache/redisClient.ts
- [[dot-toPayload()]] - code - backend-api/src/utils/errors.ts
- [[dot-verifyAccessToken()]] - code - backend-api/src/services/auth/jwtService.ts
- [[APIErrorPayload]] - code - backend-api/src/types/contracts.ts
- [[AppError]] - code - backend-api/src/utils/errors.ts
- [[AuthRouterDeps]] - code - backend-api/src/routes/authRoutes.ts
- [[AuthTokenClaims]] - code - backend-api/src/services/auth/jwtService.ts
- [[CodeRouterDeps]] - code - backend-api/src/routes/codeRoutes.ts
- [[DailyRateLimitResult]] - code - backend-api/src/services/cache/redisClient.ts
- [[Express]] - code - backend-api/src/types/express.d.ts
- [[ExtensionSignupInputSchema]] - code - backend-api/src/types/contracts.ts
- [[FeedbackRouterDeps]] - code - backend-api/src/routes/feedbackRoutes.ts
- [[JwtService]] - code - backend-api/src/services/auth/jwtService.ts
- [[RateLimitError]] - code - backend-api/src/utils/errors.ts
- [[Request]] - code - backend-api/src/types/express.d.ts
- [[SCRYPT_OPTIONS]] - code - backend-api/src/services/auth/passwordService.ts
- [[SanitizedCodeResult]] - code - backend-api/src/utils/sanitizer.ts
- [[UnauthorizedError]] - code - backend-api/src/utils/errors.ts
- [[ValidationError]] - code - backend-api/src/utils/errors.ts
- [[auth.ts]] - code - backend-api/src/middleware/auth.ts
- [[authRoutes.ts]] - code - backend-api/src/routes/authRoutes.ts
- [[classifyErrorType()]] - code - backend-api/src/utils/sanitizer.ts
- [[codeRoutes.ts]] - code - backend-api/src/routes/codeRoutes.ts
- [[createAuthRouter()]] - code - backend-api/src/routes/authRoutes.ts
- [[createCodeRouter()]] - code - backend-api/src/routes/codeRoutes.ts
- [[createFeedbackRouter()]] - code - backend-api/src/routes/feedbackRoutes.ts
- [[createFreeTierRateLimiter()]] - code - backend-api/src/middleware/rateLimiter.ts
- [[createOptionalAuthMiddleware()]] - code - backend-api/src/middleware/auth.ts
- [[createRequireAuthMiddleware()]] - code - backend-api/src/middleware/auth.ts
- [[createWebhookRouter()]] - code - backend-api/src/routes/webhookRoutes.ts
- [[errors.ts]] - code - backend-api/src/utils/errors.ts
- [[express_1]] - concept - backend-api/package.json
- [[express.d.ts]] - code - backend-api/src/types/express.d.ts
- [[extractBearerToken()]] - code - backend-api/src/middleware/auth.ts
- [[feedbackRoutes.ts]] - code - backend-api/src/routes/feedbackRoutes.ts
- [[handleExtensionSignup()_1]] - code - backend-api/src/routes/webhookRoutes.ts
- [[hashClientFingerprint()]] - code - backend-api/src/utils/sanitizer.ts
- [[hashPassword()]] - code - backend-api/src/services/auth/passwordService.ts
- [[hashPayload()]] - code - backend-api/src/utils/sanitizer.ts
- [[jwtService.ts]] - code - backend-api/src/services/auth/jwtService.ts
- [[passwordService.ts]] - code - backend-api/src/services/auth/passwordService.ts
- [[rateLimiter.ts]] - code - backend-api/src/middleware/rateLimiter.ts
- [[sanitizeCodeInput()]] - code - backend-api/src/utils/sanitizer.ts
- [[sanitizePlainText()]] - code - backend-api/src/utils/sanitizer.ts
- [[sanitizer.test.ts]] - code - backend-api/tests/unit/sanitizer.test.ts
- [[sanitizer.ts]] - code - backend-api/src/utils/sanitizer.ts
- [[toPublicUser()]] - code - backend-api/src/db/repositories.ts
- [[verifyPassword()]] - code - backend-api/src/services/auth/passwordService.ts
- [[verifyWebhookSignature()]] - code - backend-api/src/services/crm/crmService.ts
- [[webhookRoutes.ts]] - code - backend-api/src/routes/webhookRoutes.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Auth_Rate_Limit__Security
SORT file.name ASC
```

## Connections to other communities
- 49 edges to [[_COMMUNITY_Express App & Config]]
- 36 edges to [[_COMMUNITY_Repositories & CRM Integration]]
- 8 edges to [[_COMMUNITY_AI Orchestrator & Analyzer]]
- 7 edges to [[_COMMUNITY_DataStore Interface Contract]]
- 4 edges to [[_COMMUNITY_User Account Repository Queries]]
- 3 edges to [[_COMMUNITY_Backend Dependencies & Sentry]]

## Top bridge nodes
- [[codeRoutes.ts]] - degree 28, connects to 4 communities
- [[errors.ts]] - degree 22, connects to 4 communities
- [[jwtService.ts]] - degree 17, connects to 4 communities
- [[authRoutes.ts]] - degree 24, connects to 3 communities
- [[webhookRoutes.ts]] - degree 23, connects to 3 communities