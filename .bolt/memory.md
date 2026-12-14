# Project memory

## Product intent & audience

- **Kikis** — marketplace angolano consolidando três fontes: protótipo Bolt (`arielfrancisco01/kikis`, referência visual), frontend Lovable (`arielfrancisco01/shego`, referência funcional), backend Laravel (`arielfrancisco01/shego-api`).
- Público em Angola; interface em português (pt-AO).
- Papéis: customer, courier (estafeta), support, admin; papel "seller" proposto (não existente).
- Pagamentos apenas offline: `cash_on_delivery` e `bank_transfer` (sem gateway).

## Brand personality & voice

- Marca Kikis própria: logótipo em `public/kikis-logo.svg`, `kikis-mark.svg`, `favicon.svg`; título "Kikis — Marketplace Angolano"; `lang="pt-AO"`.
- Referências à marca antiga (Shego) removidas na Fase 1.

## Visual design & UX direction

- Vite + React 18 + TS, Tailwind v3 com tokens próprios, TanStack Query, Lucide, fonte Inter (400–800), animações próprias (fade-in, slide-in, shimmer).
- Cores aprovadas: rampa `primary` azul (`600: #02236E`), rampa `accent` laranja (`500: #FD6B01`) em `tailwind.config.js`.
- Prioridade: preservar exatamente o visual do protótipo Bolt; páginas migradas sem reescrita visual (confirmado nas Fases 1–4).
- Estados de UI aprovados no consumo real de API: esqueletos, "nenhum produto encontrado", erro com botão "tentar novamente"; secções sem dados desaparecem.
- Não autenticado: convites para iniciar sessão em vez de dados fictícios.
- Responsividade móvel dedicada prevista para fase de validação.

## Decisions, constraints & rationale

- Backend Laravel + Sanctum (sessões por cookie, sem Bearer tokens), erros ProblemDetails (RFC 9457), dinheiro em unidades menores (÷100), IDs públicos, checkout idempotente (`Idempotency-Key`).
- Módulos backend: Identity, Catalog, Cart, Orders, Shipping, Stores, Payments, Geo, Inventory, Finance, Reviews, Notifications (Admin vazio).
- **Fase 1 concluída**: migração do protótipo; hash-router trocado por react-router via compat-shim `useRouter` `path`/`navigate`, 12 páginas sem alterações; URLs reais `/produtos`, `/produto/p1`, `/conta`; estrutura `src/{lib,pages,components,hooks,types}`.
- **Fase 2 concluída**: páginas públicas (início, catálogo, produto) na API real mantendo o visual.
- **Fase 3 concluída**: carrinho, favoritos, moradas, checkout e conta na API real. Dados demo de encomendas/moradas removidos (persistem apenas no SellerPage). Checkout usa moradas do utilizador (predefinida auto-seleccionada), métodos de pagamento reais, idempotência; encomenda da API convertida antes de entrar no estado.
- **Fase 4 concluída**: área do estafeta `/entregador` com visual Bolt — entregas activas, entregas disponíveis, histórico; aceitar, marcar recolha por loja, confirmar entrega com código do cliente (bloqueio temporário + tentativas). Polling 30s; entrada "Área do estafeta" no menu da conta.
- Typecheck, lint (zero erros, só warnings fast-refresh) e build passam. Não testado em navegador (backend corre à parte, sem endereço configurado).
- Carrinho/favoritos: híbrido (convidado em localStorage, fusão no login, optimistic updates com rollback).
- Alterações ao backend só após proposta explícita do impacto ao utilizador.
- Integração apontada ao backend Laravel/BD própria; não criar tabelas paralelas no Supabase do workspace.
- Stack Bolt usa camada de API própria (`src/lib/api.ts`, `auth.tsx`, `catalog-api.ts`, `shop-api.ts`, `orders-api.ts`) alinhada com o contrato Laravel.
- Backend sem endpoints para: gestão de loja/produtos/inventário/encomendas do vendedor, administração, avaliações escritas, upload de imagens. Modelos base (Store, Payment, InventoryMovement, SellerOrder, Category, Order) já existem; `seller_orders.commission_amount` e `orders.commission_rate_bps` existem sem regras; `stores` não tem coluna `owner` nem ligação a utilizadores.
- **Fase 5 iniciada — impacto no backend proposto, aguarda aprovação do utilizador:**
  1. Tabela `store_user` (ou `owner_user_id` em `stores`) + papel `seller`.
  2. Endpoints `seller/` protegidos por papel: dashboard, dados da loja (GET/PUT), CRUD produtos, encomendas da loja + avanço de estado, inventário/stock com `inventory_movements`.
  3. Endpoints `admin/` (papel `admin`): dashboard, utilizadores, aprovação/suspensão de lojas, moderação de produtos, CRUD categorias, encomendas, comissões (taxa bps), pagamentos.
  4. Comissão proposta: taxa fixa em bps gravada em `commission_rate_bps` no checkout (ex. 5% = 500) — taxa por confirmar.
  - Sem migração destrutiva (apenas adições); upload de imagens proposto para fase posterior (imagens por URL).
  - Frontend planeado: reconstruir `SellerPage` com dados reais, nova `AdminPage` por secções, novas camadas `seller-api.ts`/`admin-api.ts`, guarda de rotas por papel.
- Ao ligar o backend Laravel, será preciso configurar os endereços de API na aplicação.

## Open questions & assumptions

- **Pendente decisão do utilizador (bloqueia a Fase 5):** aprovação das extensões backend (1–3), taxa de comissão a aplicar (ex. 5%?), e confirmação de que upload de imagens fica para depois.
- Dados demo persistem apenas no SellerPage (a substituir na Fase 5).
- Pagamentos online: decisão de produto futura, não resolvida.
- Autenticação: manter requisitos e referências a armazenamento seguro sem guardar quaisquer credenciais ou códigos no repositório/memória.