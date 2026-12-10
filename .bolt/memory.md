# Project memory

## Product intent & audience

- **Kikis** — marketplace angolano; três fontes em consolidação: protótipo Bolt (`arielfrancisco01/kikis`, referência visual), frontend Lovable (`arielfrancisco01/shego`, referência funcional), backend Laravel (`arielfrancisco01/shego-api`).
- Público em Angola; toda a interface em português (pt-AO).
- Papéis de utilizador: customer, courier (estafeta), support, admin.
- Pagamentos apenas offline: `cash_on_delivery` e `bank_transfer` (sem gateway).

## Brand personality & voice

- Marca Kikis própria: logótipo em `public/kikis-logo.svg`, `kikis-mark.svg`, `favicon.svg`; título "Kikis — Marketplace Angolano"; `lang="pt-AO"`.
- Última referência visual à marca antiga (Shego) removida na Fase 1 (mensagem de garantia na página de produto).

## Visual design & UX direction

- Vite + React 18 + TS, Tailwind v3 com tokens próprios, TanStack Query, Lucide, fonte Inter (400–800), animações próprias (fade-in, slide-in, shimmer).
- Cores aprovadas: rampa `primary` azul (`600: #02236E`), rampa `accent` laranja (`500: #FD6B01`) — mantidas no `tailwind.config.js`.
- Prioridade: preservar exatamente o visual do protótipo Bolt; confirmado na Fase 1 — páginas migradas sem reescrita visual.
- Responsividade móvel dedicada prevista para fase de validação.

## Decisions, constraints & rationale

- Backend Laravel + Sanctum (sessões por cookie, sem Bearer tokens), erros ProblemDetails (RFC 9457), dinheiro em unidades menores (÷100), IDs públicos, checkout idempotente (`Idempotency-Key`).
- Módulos backend: Identity, Catalog, Cart, Orders, Shipping, Stores, Payments, Geo, Inventory, Finance, Reviews, Notifications (Admin vazio).
- Plano de consolidação aprovado e **Fase 1 concluída**: protótipo Bolt migrado para o projecto; hash-router trocado por react-router via compat-shim `useRouter` (`path`/`navigate`) — as 12 páginas não precisaram de alterações. URLs reais (`/produtos`, `/produto/p1`, `/conta`, …). Estrutura `src/{lib,pages,components,hooks,types}`.
- Estado pós-F1: typecheck e build de produção passam; páginas mostram dados de demonstração (ligação à API é a Fase 2).
- Carrinho/favoritos: híbrido (convidado em localStorage, fusão no login, optimistic updates com rollback) — lógica já testada no Lovable, parcialmente presente no Bolt.
- Alterações ao backend só após proposta explícita do impacto ao utilizador.
- Integração apontada ao backend Laravel/BD própria; não criar tabelas paralelas no Supabase do workspace.
- Stack Bolt usa camada de API própria (`src/lib/api.ts`, `auth.tsx`, `catalog-api.ts`, `shop-api.ts`, `orders-api.ts`) alinhada com o contrato Laravel.
- Backend sem endpoints para: gestão de loja/produtos/inventário/encomendas do vendedor, administração, avaliações escritas, upload de imagens. Modelos base (Store, Payment, InventoryMovement) já existem.
- Backend Laravel corre à parte; ao ligar, será preciso configurar os endereços de API na aplicação.

## Open questions & assumptions

- Próximo passo proposto: **Fase 2** — ligar páginas públicas (início, catálogo, produto) à API real, preservando o visual; pendente confirmação do utilizador.
- Pagamentos online: decisão de produto futura, não resolvida.