# Relatório final — Brasa Nobre

Data: 2026-12-19. Fases 2 a 7 do plano concluídas no branch `feat/plataforma`.

## Resultados (execução final)

| Verificação | Resultado |
|---|---|
| Lint e typecheck | sem erros |
| Testes unitários | 74/74 |
| Testes de integração (Postgres real) | 49/49 |
| Testes de navegador (Chromium, Firefox, WebKit, Pixel 7 simulado) | 172/172 |
| `npm audit --omit=dev` | 0 vulnerabilidades |

Acessibilidade (axe, sem violações graves ou críticas) e ausência de rolagem lateral de 360 a 2560 px foram
verificadas nas telas públicas e no painel.

### Lighthouse 13 (perfil de celular, build de produção local)

| Página | Desempenho | Acessibilidade | Boas práticas | SEO | LCP |
|---|---|---|---|---|---|
| `/` | 97 | 100 | 100 | 100 | 2,4 s |
| `/rodizio` | 100 | 100 | 100 | 100 | 1,7 s |
| `/cardapio` | 98 | 100 | 100 | 100 | 2,4 s |
| `/reservas` | 100 | 100 | 100 | 100 | 0,8 s |

Meta era 90. Medido no computador local; em produção os números podem mudar.

## Revisão independente

Um agente sem o contexto da implementação revisou o branch: **nenhum achado crítico ou importante**; os cinco cenários
de risco do plano foram conferidos no código. Um item que ele classificou como menor foi tratado como importante e
corrigido (carrinho e horários presos em "Carregando" sem conexão; envios sem conexão quebravam a tela).

### Pontos menores que ficaram (tratar antes de publicar de verdade)

1. Os limites contra abuso confiam no cabeçalho `x-forwarded-for`: seguro atrás da Vercel; em outro servidor o proxy
   precisa sobrescrevê-lo, senão o limite de login pode ser contornado.
2. O limite da página de acompanhamento (600/h por IP) pode atingir clientes que dividem o mesmo IP de operadora.
3. Se o preço mudar enquanto o cliente está no checkout, o pedido sai com o preço novo sem avisar.
4. A tabela de limites nunca é limpa (guarda IPs e e-mails digitados), e logins corretos também contam: 5 em 15 min.
5. O papel padrão de usuário é `ADMIN`. Hoje ninguém consegue se cadastrar, mas convém mudar o padrão.
6. Preços absurdamente altos (perto de R$ 999.999) fazem o pedido falhar.

Comportamentos aceitos como estão: limite de 10 reservas/pedidos por hora por IP (exigido pelo design); tentativas
recusadas também contam; salvar horários vazios fecha a casa a semana toda; plano de rodízio sem horários aparece no
site mas recusa reserva; o filtro de data do painel aceita datas inexistentes; dá para simular o pagamento de um pedido
já concluído; os botões de ligar/desligar serviços podem estar desatualizados com duas abas abertas.

## Não feito

- Publicação (Vercel + Neon) e execução do CI no GitHub (o repositório não tem remoto).
- Pagamento real, notificações, feriados, turnos após a meia-noite, mais de um usuário.
- Fotos próprias da casa: as atuais são ilustrativas; arroz biro-biro, pão de alho, vinagrete, salada, abacaxi e suco
  estão sem foto. Confirmar a licença das fotos originais antes de uso comercial.
- Os dados estruturados e o sitemap descrevem o restaurante fictício; não publicar para indexação com dados de demonstração.

## Decisões tomadas durante a implementação

- Task 1: Ruling: scaffold 16.5.3 liga cacheComponents/partialPrefetching/reactCompiler — desliguei (não pedidos; mudam semântica de dados dinâmicos) — custo se errado: menos otimização de cache.
- Task 1: Ruling: TypeScript ^5 (padrão do create-next-app) em vez de 7.x — tooling ainda nesse alvo — custo: atualizar depois.
- Task 1: Ruling: e2e na porta 3100 (porta 3000 ocupada pelo server.js antigo do usuário, não encerrado).
- Task 2: Ruling: globalSetup usa `prisma migrate deploy` + TRUNCATE em vez de `migrate reset` — reset é destrutivo (e bloqueado para agentes pelo Prisma) e desnecessário — custo: migração editada à mão exigiria recriar o banco de teste.
- Task 2: Ruling: imagens e src/lib/images.ts (da Task 6) criados aqui pois o seed depende — custo: nenhum.
- Task 2: Ruling: deps extras @prisma/adapter-pg (exigido pelo Prisma 7) e tsx (rodar seed) — relatar na fase.
- Task 2: Ruling: foto só em Picanha e Contrafilé (as 5 fotos são quase todas picanha) — custo: admin escolhe outras.
- Task 3: Ruling: tabelas do Better Auth escritas à mão no schema (sem @better-auth/cli) — evita dependência; testes cobrem login — custo: revisar em upgrade.
- Task 3: Ruling: src/domain/errors.ts (da Task 4) criado aqui pois assertAdmin depende — custo: nenhum.
- Task 6: Ruling: override effect ^3.22.1 (ReDoS alto via CLI do Prisma) — patch compatível, verificado — custo: remover quando o Prisma atualizar.
- Task 6: Ruling: action-validator não executou; workflow revisado manualmente e ainda não rodou no GitHub (sem remoto).
- Task 7: Ruling: direção A escolhida pelo usuário. Dialog, Toast, Skeleton e DemoBanner não criados agora (sem consumidor; DemoBanner virou texto no rodapé) — criar quando usados — custo: nenhum.
- Task 7: Ruling: /design liberada em build de produção só com ENABLE_DESIGN_PAGE=1 (e2e roda em produção).
- Task 8: Ruling: /reservas provisória (aviso + telefone) até a Task 9, para não haver link quebrado.
- Task 8: Ruling: busca de imagem por findImage em src/lib/images.ts; componentes da home em um arquivo (home.tsx) em vez de um por seção — custo: separar se crescer.
- Task 9: Ruling: hover do botão principal (ember-600) clareado; escurecer dava 4,06:1 — teste de contraste adicionado.
- Task 10/11: Ruling: removida a rota /api/auth e auth-client — login só por server action, senão o limite de 5 tentativas era contornável — custo: recriar se precisar de cliente de auth.
- Task 10/11: Ruling: services num admin.ts (não admin-catalog.ts); actions recebem objetos (não FormData); menu do painel no topo, não na base, no celular.
- Task 10: Ruling: Secure dispensado só em http://localhost (WebKit descartava o cookie) — teste cobre.
- Task 12: Ruling: sem CartProvider/CartDrawer — store externa (useSyncExternalStore) e o carrinho vive na página /pedido — custo: sem gaveta lateral.
- Task 13: Ruling: schema como união por tipo, para mostrar todos os erros de uma vez.
- Task 14: Ruling: E2E fixa FAKE_NOW (meio-dia, dia aberto) no webServer inteiro, em vez de relógio no navegador — custo: nenhum em produção (exige ALLOW_FAKE_NOW=1).
- Task 16: Ruling: limite do acompanhamento 600/h (plano dizia 60/h, mas a própria página consulta 180x/h) — custo: menos proteção contra varredura (token tem 192 bits).
- Task 16: Ruling: robots.txt fica na Task 17; logger existente (só nome/código do erro) atende; sem upgrade-insecure-requests (quebraria localhost).
- Task 17: Ruling: imagem de compartilhamento é uma foto do projeto, em vez de `opengraph-image.tsx` gerada.
- Final: Ruling: falhas de conexão tratadas como importantes e corrigidas; demais achados menores adiados (lista acima).
