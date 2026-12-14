# Project memory

## Product intent & audience

- **Kikis** — marketplace angolano consolidando três fontes: protótipo Bolt (`arielfrancisco01/kikis`, referência visual), frontend Lovable (`arielfrancisco01/shego`, referência funcional), backend Laravel (`arielfrancisco01/shego-api`).
- Público em Angola; interface em português (pt-AO).
- Papéis: customer, courier (estafeta), support, admin.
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
- **Fase 4 concluída**: área do estafeta `/entregador` com visual Bolt — entregas activas (morada, telefone do cliente, valor a cobrar), entregas disponíveis para aceitar, histórico. Fluxo completo: aceitar, marcar recolha por loja (paragem a paragem), confirmar entrega com código do cliente (respeita bloqueio temporário e tentativas restantes). Polling automático a cada 30s; hook das entregas busca ambos os âmbitos (parâmetro removido). Entrada "Área do estafeta" no menu da conta do cabeçalho.
- Typecheck, lint (zero erros, só warnings fast-refresh) e build passam. Não testado em navegador (backend corre à parte, sem endereço configurado).
- Carrinho/favoritos: híbrido (convidado em localStorage, fusão no login, optimistic updates com rollback).
- Alterações ao backend só após proposta explícita do impacto ao utilizador.
- Integração apontada ao backend Laravel/BD própria; não criar tabelas paralelas no Supabase do workspace.
- Stack Bolt usa camada de API própria (`src/lib/api.ts`, `auth.tsx`, `catalog-api.ts`, `shop-api.ts`, `orders-api.ts`) alinhada com o contrato Laravel.
- Backend sem endpoints para: gestão de loja/produtos/inventário/encomendas do vendedor, administração, avaliações escritas, upload de imagens. Modelos base (Store, Payment, InventoryMovement) já existem.
- Ao ligar o backend Laravel, será preciso configurar os endereços de API na aplicação.

## Open questions & assumptions

- Próximo passo: **Fase 5** — área do vendedor e administração, que exige estender o backend com novos endpoints; impacto concreto a apresentar antes de avançar.
- Dados demo persistem apenas no SellerPage (a substituir na Fase 5).
- Pagamentos online: decisão de produto futura, não resolvida.
- Autenticação: manter requisitos e referências a armazenamento seguro sem guardar quaisquer credenciais ou códigos no repositório/memória.