# Gicomm legal framework reference

**Checked on:** 19 December 2026  
**Purpose:** product-policy mapping for Gicomm's Indonesian digital-goods marketplace. This is an implementation reference, not a legal opinion.

## Primary references

| Instrument | Official source | Gicomm relevance |
|---|---|---|
| Permendag 19/2026 — Penyelenggaraan Usaha Perdagangan Melalui Sistem Elektronik | https://peraturan.bpk.go.id/Details/351720/permendag-no-19-tahun-2026 | Current specific PMSE regulation. In force from 8 June 2026; repeals Permendag 31/2023. Covers business actors, business requirements, electronic advertising, AI use, supervision and sanctions. |
| PP 80/2019 — Perdagangan Melalui Sistem Elektronik | https://peraturan.bpk.go.id/Details/126143/pp-no-80-tahun-2019 | General PMSE obligations, electronic transaction information, parties, contracts, payment and delivery framework. |
| PP 71/2019 — Penyelenggaraan Sistem dan Transaksi Elektronik | https://peraturan.bpk.go.id/Details/122030/pp-no-71-tahun-2019 | Electronic-system reliability, governance, security and electronic transactions. |
| UU 8/1999 — Perlindungan Konsumen | https://peraturan.bpk.go.id/Details/45288/uu-no-8-tahun-1999 | Accurate information, fair treatment, consumer complaints and remedies. |
| UU 27/2022 — Pelindungan Data Pribadi | https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022 | Data-controller responsibilities, lawful processing, transparency, security, data-subject rights and breach response. |
| UU 28/2014 — Hak Cipta | https://peraturan.bpk.go.id/Details/38690/uu-no-28-tahun-2014 | Creator rights, commercial distribution, licenses and copyright takedown processes. |
| UU 1/2024 — Perubahan Kedua atas UU ITE | https://peraturan.bpk.go.id/Details/274494/uu-no-1-tahun-2024 | Electronic information, system use, electronic transactions and child-safety provisions. |
| PP 17/2025 — Tata Kelola Penyelenggaraan Sistem Elektronik dalam Pelindungan Anak | https://peraturan.bpk.go.id/Details/316698/pp-no-17-tahun-2025 | Child-oriented risk governance and safeguards for electronic systems. |

## Status note on PMSE regulation

Permendag 19/2026 is the current specific PMSE rule as of the check date. It was promulgated on 8 June 2026 and repeals Permendag 31/2023. Do not use the 2023 regulation as the operative current rule in legal copy. Recheck JDIH before a commercial launch.

## Implementation mapping

1. **Seller disclosures:** require a concise overview and full details; seller must state format, compatibility, included files, license, support, updates and material limitations.
2. **Consumer transparency:** show seller identity/name, price, product facts, transaction availability and limitations. Do not present a price as payable while checkout is disabled.
3. **Reviews:** require an authenticated account, limit duplicate account/product reviews, and avoid a “verified purchase” badge until order/entitlement records can establish the purchase.
4. **Content governance:** scan descriptions and details for contextual threats, misuse, disclosure of personal data, deceptive claims and copyright indicators; keep human review because keyword rules can generate false positives.
5. **Digital asset security:** keep original file objects private; expose only sanitized file-tree metadata publicly. Do not expose storage object paths or generate download access before entitlement exists.
6. **Privacy:** inventory categories, purpose, basis, retention, hosting location and subprocessors; provide a real data-rights request channel and an incident response process.
7. **Children:** conduct child-safety risk assessment and implement age-appropriate defaults and safeguards before risky or transactional features are launched.
8. **Disputes and refunds:** publish operational contact, complaint escalation, digital delivery and refund rules before accepting money.

## Go-live blockers to resolve

- Confirm the legal operator's name, address, business form and required business licensing/registration.
- Confirm PPMSE role/model, actual seller onboarding checks, seller disclosures and any required marketplace registration/reporting.
- Identify hosting/database providers, subprocessors, data location and cross-border data-transfer safeguards.
- Set retention and deletion schedules; implement rights-request and breach-notification workflows.
- Implement order, payment, entitlement and private download logic before collecting payment.
- Publish a tested refund, complaint and IP-notice process.
- Complete a child-safety assessment and review all age-access rules.
- Have an Indonesian legal professional review the final public-facing terms and operational practices.

## Engineering boundary

The current production adapter in this repository is a same-origin Node API backed by SQLite. The Supabase migration files are a separate schema track. The product reviews and details implementation added to SQLite must not be described as live in Supabase until that separate migration has been applied and verified in the intended Supabase project.
