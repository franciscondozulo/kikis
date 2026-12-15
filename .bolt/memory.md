# Project memory

## Product intent & audience

- **Kikis** — marketplace angolano consolidando três fontes: protótipo Bolt (`arielfrancisco01/kikis`, referência visual), frontend Lovable (`arielfrancisco01/shego`, referência funcional), backend Laravel (`arielfrancisco01/shego-api`).
- Público em Angola; interface em português (pt-AO).
- Papéis: customer, courier (estafeta), support, admin; papel "seller" proposto (não existente no backend).
- Pagamentos apenas offline: `cash_on_delivery` e `bank_transfer` (sem gateway).

## Brand personality & voice

- Marca Kikis própria: logótipo em `public/kikis-logo.svg`, `kikis-mark.svg`, `favicon.svg`; título "Kikis — Marketplace Angolano"; `lang="pt-AO"`.
- Referências à marca antiga (Shego) removidas.

## Visual design & UX direction

- Vite + React 18 + TS, Tailwind v3 com tokens próprios, TanStack Query, Lucide, fonte Inter (400–800), animações próprias (fade-in, slide-in, shimmer).
- Cores: rampa `primary` azul (`600: #02236E`), rampa `accent` laranja (`500: #FD6B01`) em `tailwind.config.js`.
- Prioridade: preservar exactamente o visual do protótipo Bolt; páginas migradas sem reescrita visual (confirmado nas Fases 1–5).
- Estados de UI aprovados no consumo real de API: esqueletos, "nenhum produto encontrado", erro com botão "tentar novamente"; secções sem dados desaparecem.
- Não autenticado: convites para iniciar sessão em vez de dados fictícios; sem loja associada, mensagem clara.
- Responsividade móvel dedicada prevista para fase de validação.

## Decisions, constraints & rationale

- Backend Laravel + Sanctum (sessões por cookie, sem Bearer tokens), erros ProblemDetails (RFC 9457), dinheiro em unidades menores (÷100), IDs públicos, checkout idempotente (`Idempotency-Key`).
- Módulos backend: Identity, Catalog, Cart, Orders, Shipping, Stores, Payments, Geo, Inventory, Finance, Reviews, Notifications.
- Alterações ao backend só após proposta explícita do impacto ao utilizador; integração apontada ao backend Laravel/BD própria, sem tabelas paralelas no Supabase do workspace.
- Stack Bolt usa camada de API própria (`src/lib/api.ts`, `auth.tsx`, `catalog-api.ts`, `shop-api.ts`, `orders-api.ts`, `seller-api.ts`, `admin-api.ts`) alinhada com o contrato Laravel. Estrutura `src/{lib,pages,components,hooks,types}`; react-router via compat-shim `useRouter` `path`/`navigate`.
- Carrinho/favoritos: híbrido (convidado em localStorage, fusão no login, optimistic updates com rollback).
- **Fases 1–4 concluídas**: migração do protótipo com URLs reais (`/produtos`, `/produto/p1`, `/conta`, `/entregador`); páginas públicas, carrinho/favoritos/moradas/checkout/conta e área do estafeta na API real. Checkout usa moradas do utilizador, métodos de pagamento reais, idempotência.
- **Fase 5 concluída** (com aprovações implícitas do utilizador: comissão 5% = 500 bps, imagens por URL com upload adiado):
  - Extensão backend na pasta `backend-extension/` (a copiar para o repositório Laravel): tabela de ligação vendedor↔loja, `SellerController` (resumo, CRUD produtos por slug de categoria, encomendas com avanço de estado, ajuste de stock com movimentos), `AdminController` (resumo, utilizadores, aprovação/suspensão de lojas, moderação de produtos, categorias, encomendas, comissões, pagamentos), rotas para `routes/api.php`.
  - `SellerPage` reconstruída com dados reais (resumo do dia, produtos com ajuste rápido de stock +/−, encomendas com recolhido/entregue, estados de erro).
  - Nova `AdminPage` em `/administracao` por secções (resumo, utilizadores, lojas, produtos, categorias, encomendas).
  - Menu da conta ligado à sessão real: nome do utilizador, botão "Sair", entradas "Área do vendedor", "Área do estafeta" e "Administração" condicionadas pelo papel.
- Typecheck, lint (zero erros, só warnings fast-refresh) e build passam. Não testado em navegador (backend corre à parte, sem endereço configurado).
- **Pendência de integração:** o utilizador tem de copiar `backend-extension/` para o Laravel, correr a migração e colar as rotas; sem isso, as páginas novas mostram estado de erro. Endereços de API por configurar ao ligar o backend.

## Open questions & assumptions

- Extensões da Fase 5 propostas ao backend ficaram aprovadas implicitamente; confirmar na integração real.
- Comissão fixa 5% (500 bps) gravada no checkout — taxa ainda a confirmar.
- Upload de imagens adiado; produtos usam imagens por URL.
- Pagamentos online: decisão de produto futura, não resolvida.
- Validação visual no navegador pendente (depende de servidor Laravel activo).
- Autenticação: manter requisitos e referências a armazenamento seguro sem guardar quaisquer credenciais ou códigos no repositório/memória.