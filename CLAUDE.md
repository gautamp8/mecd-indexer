# CLAUDE.md — MECD Indexer

## Project Overview

Public-facing Next.js dashboard for exploring carbon credit issuances from the Gold Standard MECD 431 methodology, digitized on Hedera Guardian.

**Stack:** Next.js 16 (App Router) | React 19 | TanStack Query | shadcn/ui | Tailwind CSS 4 | Vitest

## Architecture

### Data Flow

```
Guardian Indexer API (testnet)
  → /api/proxy/[...path]  (server-side Bearer JWT injection)
    → TanStack Query (10-15 min staleTime, 1 hr gcTime)
      → React components
```

### Key API Details

- **Base URL:** `https://indexer.guardianservice.app/api/v1/testnet`
- **Auth:** Bearer JWT token, injected server-side only (never in client bundle)
- **Policy filter:** `analytics.policyId=1767599197.624837133` (Hedera topic ID)
- **Individual VC lookup:** Uses `consensusTimestamp` as path param, NOT MongoDB `id`
- **Entity type filtering:** API ignores `options.entityType` — done client-side in `getAllPolicyVcs()`
- **Response shape:** `{ items, total, pageIndex, pageSize, order }` (uses `total`, not `count`)
- **Documents field:** List endpoint returns MongoDB ref IDs; detail endpoint returns full stringified VC JSON

### Entity Types

| Entity Type | Description |
|---|---|
| `approved_report` | Verified monitoring report (ready for mint) |
| `report` | Calculated monitoring report |
| `verification_report` | VVB verification report |
| `validation_report` | VVB validation report |
| `daily_mrv_report` | Aggregated device MRV data (3,254 device records in field0) |
| `approved_project` | Validated project |
| `project` | Calculated project (auto-completed fields) |
| `project_form` | Raw PDD submission |
| `approved_vvb` | Approved VVB |
| `vvb` | VVB registration |

### Credential Subject Structure (Nested)

The credentialSubject is deeply nested, not flat:
- `emission_reduction.ER_y` — Emission reductions (tCO2e)
- `monitoring_period.from` / `.to` — Period dates
- `case2.BE_y` — Baseline emissions (CASE 2)
- `project_emission_electricity.PE_y` — Project emissions
- `leakage_emission.LE_y` — Leakage
- `project_details.field0` — Project name
- `project_details.field12` — Country
- `project_details.field19` — Methodology
- `project_details.field28.from/.to` — Crediting period
- `baseline_emission_tech.project_technology` — Tech type

### Trust Chain

Relationships in `options.relationships` are `consensusTimestamp` values. `buildChain()` in `lib/utils/trust-chain.ts` keys by `consensusTimestamp` and traverses depth-first.

## Key Files

| File | Purpose |
|---|---|
| `app/api/proxy/[...path]/route.ts` | Auth proxy — injects Bearer token server-side |
| `lib/api/vc-documents.ts` | API client — getVcDocuments, getAllPolicyVcs, parseCredentialSubject |
| `lib/utils/trust-chain.ts` | buildChain(), ENTITY_TYPE_CONFIG, getProjectDevelopers |
| `hooks/usePolicyVcDocuments.ts` | TanStack Query hooks with client-side filtering/pagination |
| `components/vc-views/VCRenderer.tsx` | Routes entity types to specific renderers |
| `components/trust-chain/TrustChainView.tsx` | Trust chain visualization |
| `components/section-cards.tsx` | Dashboard stat cards |

## Development

```bash
npm install
cp .env.example .env.local   # Add Guardian Indexer API token
npm run dev                   # http://localhost:3000
npm test                      # Vitest (31 tests)
npm run build                 # Type-check + production build
```

## Branding

- CMHQ logos: `public/cmhq-logo-dark.png`, `public/cmhq-logo-light.png`
- ATEC logos: `public/atec-dark.png`, `public/atec-light.png`
- Dark/light variants for theme support
