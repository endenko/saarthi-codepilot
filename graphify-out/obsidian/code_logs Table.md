---
source_file: "docs/obsidian/03-Database-Schema.md"
type: "concept"
community: "AI Architecture & Theme Specs"
location: "L31-L45"
tags:
  - graphify/concept
  - graphify/EXTRACTED
  - community/AI_Architecture__Theme_Specs
---

# code_logs Table

## Connections
- [[001_initial_schema.sql Migration]] - `implements` [EXTRACTED]
- [[GET apicodelogs]] - `shares_data_with` [INFERRED]
- [[POST apicodeanalyze]] - `shares_data_with` [EXTRACTED]
- [[Secret Hygiene (redactSecrets)]] - `shares_data_with` [EXTRACTED]
- [[users Table]] - `references` [EXTRACTED]

#graphify/concept #graphify/EXTRACTED #community/AI_Architecture__Theme_Specs