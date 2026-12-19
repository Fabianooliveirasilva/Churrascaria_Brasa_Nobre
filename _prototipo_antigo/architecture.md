# ARQUITETURA E AUDITORIA DO PROJETO

## Resumo executivo

Esta aplicação é um MVP demonstrativo em Node.js. A versão atual utiliza HTTP nativo, HTML/CSS/JavaScript no frontend e persistência em `data.json`. Essa solução atende à validação de conceito aprovada, mas não substitui uma implementação produtiva com banco de dados, autenticação, auditoria e infraestrutura dedicada.

## Stack atual

- Frontend: HTML, CSS e JavaScript sem framework.
- Backend: Node.js com módulo `http`.
- Persistência: arquivo JSON local.
- Sessão no navegador: carrinho armazenado em `localStorage`.
- Imagens: arquivos JPEG locais em `Fotos/`.
- Pagamentos: somente simulados; nenhum gateway integrado.
- Ambiente: servidor local na porta 3000.

## Estrutura atual

```text
server.js           # API HTTP e persistência JSON
public/index.html   # Estrutura da interface
public/styles.css   # Design system e responsividade
public/app.js       # Navegação, carrinho, reservas e painel
data.json           # Dados de demonstração configuráveis
Fotos/              # Fotografias locais fornecidas
```

## Modelos implementados

| Recurso | Estado | Observação |
|---|---|---|
| Rodízio | Implementado como demonstração | Modalidades, preços por categoria, disponibilidade e descrição são configuráveis no painel |
| À la carte | Implementado como demonstração | Categorias, produtos, preços, unidade e disponibilidade são configuráveis |
| Reservas presenciais | Implementado | Calcula capacidade por data e horário e exige validação no servidor |
| Retirada | Implementado | Carrinho, identificação, horário e acompanhamento demonstrativo |
| Delivery | Implementado | Carrinho, endereço, área, taxa e acompanhamento demonstrativo |
| Painel administrativo | Implementado sem autenticação | Gerencia reservas, pedidos, cardápio, rodízio, áreas e configurações |
| Pagamentos | Não integrado | Arquitetura não realiza cobrança real |
| Banco de dados | Pendente | JSON não é adequado para produção concorrente |
| Autenticação administrativa | Pendente | Acesso administrativo precisa ser protegido antes de uso real |

## Regras de negócio verificadas

- Rodízio e à la carte são tratados como modalidades distintas.
- O rodízio não aparece em retirada ou delivery.
- Pedidos exigem horário dentro do funcionamento para retirada.
- Reservas exigem data, horário, quantidade, modalidade e dados do cliente.
- Reservas não são confirmadas automaticamente.
- Capacidade é validada no servidor por data e horário.
- Produtos, horários e disponibilidade são validados no servidor.
- Preços de produtos e taxas de delivery são recalculados no servidor.
- Pedidos não são processados fora do horário configurado.
- Pagamento real não é realizado.

## Limitações conhecidas

1. `data.json` pode sofrer acesso concorrente e não oferece transações.
2. Não existe autenticação, autorização ou proteção de sessão no painel administrativo.
3. Não existe migração, modelagem relacional ou backup automatizado.
4. Não existe HTTPS, rate limiting, CSRF, cabeçalhos de segurança ou logs estruturados.
5. Não existe suíte automatizada de testes no repositório.
6. Não há dados reais validados da empresa: nome comercial, telefone, endereço e horários são identificadores temporários.
7. O licenciamento das imagens fornecidas não foi confirmado.
8. As imagens não passaram por otimização responsiva moderna.
9. A página não possui footer completo, Open Graph, sitemap, robots.txt ou dados estruturados.
10. O acompanhamento de pedidos é demonstrativo e não possui notificações reais.

## Segurança necessária antes de produção

- Substituir JSON por PostgreSQL ou outro banco transacional.
- Implementar login administrativo com controle de permissões.
- Guardar segredos em variáveis de ambiente.
- Adicionar validação rigorosa de schemas no backend.
- Sanitizar entradas e respostas.
- Implementar CSRF para operações autenticadas quando aplicável.
- Implementar rate limiting em reservas e pedidos.
- Remover dados administrativos de rotas públicas.
- Adicionar audit log, backup e recuperação.
- Executar análise de dependências e configuração segura de proxy HTTPS.

## Estratégia de evolução

### Próxima fase recomendada

1. Migrar os dados para PostgreSQL com Prisma.
2. Validar entradas com Zod.
3. Implementar autenticação administrativa.
4. Separar serviços e módulos de reservas, pedidos, cardápio e configurações.
5. Adicionar testes unitários e de integração.
6. Adicionar Playwright E2E e testes de responsividade.
7. Adicionar auditoria de acessibilidade com axe.
8. Completar SEO, metadata e footer.
9. Definir licença e uso das imagens.

### Fora do MVP atual

- Pagamentos reais.
- Integrações de WhatsApp.
- Cupons e fidelidade.
- Controle de estoque.
- Gestão de mesas.
- Relatórios avançados.
- Notificações automáticas.

## Skills instaladas

- `web-design-guidelines`: diretrizes de interface, responsividade e qualidade visual.
- `inspect-in-devtools`: inspeção visual e diagnósticos usando Chrome DevTools MCP.
- `playwright-best-practices`: padronização e boas práticas para testes E2E Playwright.

## Prompt mestre completo original

O conteúdo integral informado pelo usuário está reproduzido a seguir.

# PROMPT MESTRE — DESENVOLVIMENTO DE UMA PLATAFORMA WEB FULL-STACK PARA CHURRASCARIA

## 1. PAPEL E OBJETIVO
Atue como um engenheiro de software sênior, arquiteto de soluções, especialista em UI/UX, desenvolvedor Full Stack, especialista em segurança e engenheiro de QA.

Sua missão é planejar e desenvolver uma plataforma web moderna, profissional, responsiva e escalável para uma churrascaria brasileira.

O projeto será desenvolvido utilizando o GitHub Copilot, preferencialmente em Agent Mode, aproveitando os recursos disponíveis no ambiente, como modelos, agentes especializados, instruções, ferramentas e MCPs.

**Objetivo principal:** criar um projeto de qualidade profissional, com excelente experiência visual, arquitetura consistente, código organizado, segurança e testes automatizados.

Não quero apenas uma landing page. Quero uma aplicação que demonstre capacidade real de desenvolvimento Full Stack.

---

# 2. REGRAS FUNDAMENTAIS DE TRABALHO
Estas regras são obrigatórias durante todo o desenvolvimento:

1. Planeje antes de implementar.
2. Não comece a escrever código antes de concluir a análise e apresentar a arquitetura.
3. Não invente requisitos, funcionalidades ou necessidades que não foram aprovadas.
4. Não implemente funcionalidades além do escopo definido.
5. Não crie abstrações, componentes, arquivos ou camadas sem necessidade técnica justificada.
6. Não instale dependências sem explicar sua necessidade.
7. Não duplique funcionalidades que já existem.
8. Não substitua tecnologias sem justificativa técnica.
9. Não faça refatorações amplas quando uma alteração pontual for suficiente.
10. Priorize simplicidade, manutenção, segurança e desempenho.
11. Evite desperdício de tokens, chamadas de ferramentas e processamento.
12. Não declare que um teste passou sem executá-lo e verificar o resultado.
13. Não esconda erros, limitações ou funcionalidades incompletas.
14. Não utilize dados fictícios como se fossem dados reais da empresa.
15. Não implemente pagamentos reais, integrações externas ou serviços pagos sem aprovação explícita.
**Regra principal:** faça somente o que foi solicitado e o que for tecnicamente indispensável para entregar o que foi solicitado.

---

# 3. ETAPA INICIAL — ANÁLISE DO AMBIENTE
Antes de qualquer implementação:

- Analise completamente o repositório aberto.
- Identifique se é um projeto novo ou existente.
- Verifique a estrutura de pastas.
- Identifique linguagens, frameworks, dependências e configurações.
- Verifique arquivos de instruções, como `AGENTS.md`, `.github/copilot-instructions.md` e instruções específicas do projeto.
- Verifique os agentes, skills, ferramentas e MCPs disponíveis.
- Identifique ferramentas de desenvolvimento, testes, lint, tipagem e build.
- Verifique se já existe alguma implementação que possa ser aproveitada.
- Identifique problemas técnicos, riscos e limitações.
Não recrie estruturas existentes sem necessidade.

### Uso de agentes e ferramentas
Utilize recursos especializados do Copilot somente quando agregarem valor real.

Exemplos de responsabilidades:

- Arquitetura e planejamento.
- Desenvolvimento Full Stack.
- UI/UX e responsividade.
- Segurança.
- QA e testes automatizados.
Não crie vários agentes para executar tarefas simples ou redundantes.

Se houver ferramentas MCP disponíveis, avalie sua utilidade antes de utilizá-las. Não instale ou configure ferramentas desnecessárias.

---

# 4. DESCOBERTA E DEFINIÇÃO DO NEGÓCIO
O estabelecimento será uma churrascaria brasileira.

Antes de definir regras de negócio, identifique as decisões que ainda precisam ser tomadas.

Não presuma que a churrascaria trabalha exclusivamente com rodízio.

Considere e apresente as possibilidades:

- Rodízio tradicional.
- Atendimento à la carte.
- Rodízio e à la carte.
- Atendimento presencial com reservas.
- Pedidos para retirada ou delivery, caso aprovados.
Avalie as implicações técnicas e funcionais de cada modelo.

**Não implemente um modelo de negócio sem aprovação.**

Também não invente nome, logotipo, endereço, telefone, preços, horários ou informações comerciais. Utilize identificadores temporários claramente sinalizados quando necessário.

Apresente as dúvidas essenciais de maneira objetiva, sem criar um questionário excessivamente longo.

---

# 5. IDENTIDADE VISUAL E EXPERIÊNCIA DO USUÁRIO
O projeto deve transmitir a identidade de uma churrascaria brasileira de alto padrão.

### Direção visual
Busque uma identidade visual:

- Premium.
- Elegante.
- Moderna.
- Acolhedora.
- Sofisticada.
- Com personalidade brasileira.
- Visualmente marcante.
A interface não deve parecer um template genérico de restaurante.

### Referências visuais
Explore uma combinação equilibrada de:

- Tons de carvão e preto.
- Madeira e texturas naturais.
- Tons de cobre, bronze ou dourado.
- Cores quentes associadas à brasa.
- Tipografia elegante e de excelente legibilidade.
- Fotografias gastronômicas profissionais.
Evite exageros visuais, excesso de animações, gradientes desnecessários e elementos decorativos sem função.

### Experiência visual
Priorize:

- Hierarquia visual consistente.
- Navegação intuitiva.
- Espaçamentos bem definidos.
- Componentes padronizados.
- Botões com estados visuais claros.
- Feedback adequado para ações do usuário.
- Carregamento e transições suaves.
- Excelente experiência em dispositivos móveis.

### Fotografias
Utilize imagens gastronômicas de boa qualidade e coerentes com a identidade visual.

Priorize fotografias de:

- Picanha.
- Costela.
- Maminha.
- Fraldinha.
- Linguiças artesanais.
- Cortes nobres.
- Carnes na brasa.
- Acompanhamentos.
- Ambiente da churrascaria.
Não utilize imagens aleatórias ou visualmente inconsistentes.

Otimize todas as imagens, respeitando proporção, resolução, formatos modernos e carregamento responsivo.

Não utilize imagens protegidas sem autorização ou licença adequada.

---

# 6. FUNCIONALIDADES — ESCOPO INICIAL
A aplicação deve ser planejada em módulos.

As funcionalidades abaixo representam o escopo candidato. Antes da implementação, apresente o que é essencial, o que depende do modelo de negócio e o que deve ficar fora do MVP.

## 6.1. Página inicial
Criar uma página inicial profissional contendo:

- Header com identidade visual.
- Navegação principal.
- Hero section com fotografia gastronômica de destaque.
- Apresentação da churrascaria.
- Destaques do cardápio.
- Apresentação dos cortes de carne.
- Diferenciais do estabelecimento.
- Seção sobre a experiência gastronômica.
- Informações de localização.
- Horários de funcionamento.
- Contato.
- CTA para reservas, quando aplicável.
- Footer completo.
A página deve possuir excelente apresentação em desktop e mobile.

## 6.2. Cardápio digital
Criar uma experiência de cardápio moderna.

Categorias possíveis:

- Cortes bovinos.
- Cortes suínos.
- Aves.
- Linguiças.
- Acompanhamentos.
- Entradas.
- Saladas.
- Sobremesas.
- Bebidas.
- Combos.
Cada item poderá possuir, conforme sua natureza:

- Nome.
- Descrição.
- Fotografia.
- Categoria.
- Preço.
- Disponibilidade.
- Informações adicionais.
Para carnes vendidas por peso, avaliar a necessidade de preço por 100 g, por kg ou por porção.

Não misture modalidades de cobrança sem definir regras claras.

Se houver rodízio, o cardápio deverá representar adequadamente os planos, categorias e condições aprovadas.

## 6.3. Reservas
Avaliar a implementação de um sistema de reservas com:

- Nome do cliente.
- Telefone.
- Data.
- Horário.
- Quantidade de pessoas.
- Observações.
- Status da reserva.
Possíveis status:

- Pendente.
- Confirmada.
- Cancelada.
- Concluída.
O sistema deverá impedir conflitos de reservas de acordo com as regras de capacidade e disponibilidade definidas pelo estabelecimento.

Não implemente confirmação automática sem definir previamente as regras.

## 6.4. Painel administrativo
Criar um painel administrativo protegido para gerenciamento do estabelecimento.

Módulos candidatos:

- Dashboard.
- Gerenciamento do cardápio.
- Gerenciamento de categorias.
- Gerenciamento de produtos.
- Controle de disponibilidade.
- Gerenciamento de preços.
- Gerenciamento de reservas.
- Gerenciamento de horários.
- Configurações da empresa.
O administrador deverá conseguir cadastrar, editar, visualizar e desativar os registros necessários.

Implementar controle de acesso adequado.

Não disponibilizar funcionalidades administrativas para usuários comuns.

## 6.5. Autenticação
Caso o escopo aprovado exija contas de usuários, implementar:

- Cadastro.
- Login.
- Logout.
- Sessões seguras.
- Proteção de rotas.
- Controle de permissões.
- Validação dos dados.
Não criar sistema de contas de clientes se ele não for necessário ao modelo de negócio aprovado.

## 6.6. Funcionalidades futuras
Avaliar separadamente, sem implementar automaticamente:

- Pedidos online.
- Delivery.
- Pagamentos online.
- Programa de fidelidade.
- Cupons.
- Integração com WhatsApp.
- Notificações automáticas.
- Relatórios avançados.
- Gestão de mesas.
- Controle de estoque.
Essas funcionalidades dependem de aprovação e não fazem parte automaticamente do MVP.

---

# 7. ARQUITETURA E TECNOLOGIAS
Não escolha tecnologias apenas por popularidade.

Primeiro avalie o ambiente e as necessidades do projeto.

Considere como referência técnica:

- Next.js com App Router.
- React.
- TypeScript em modo strict.
- Tailwind CSS.
- PostgreSQL.
- Prisma ORM.
- Zod para validação.
- Autenticação segura.
- Vitest para testes unitários.
- Playwright para testes E2E.
- Docker.
- GitHub Actions para CI/CD.
Essa lista é uma referência, não uma autorização para instalar tudo indiscriminadamente.

Antes de definir a stack:

1. Avalie as versões estáveis e compatíveis.
2. Verifique a documentação oficial das tecnologias.
3. Avalie manutenção e suporte.
4. Analise complexidade.
5. Justifique cada dependência.
6. Apresente a stack final proposta.
Não utilize tecnologias experimentais sem justificativa.

### Arquitetura
Defina:

- Organização de pastas.
- Responsabilidades dos módulos.
- Camadas da aplicação.
- Comunicação entre frontend e backend.
- Estratégia de validação.
- Tratamento de erros.
- Gerenciamento de estado.
- Estratégia de autenticação.
- Modelagem de dados.
- Estratégia de testes.
Evite arquitetura excessivamente complexa para o tamanho do projeto.

---

# 8. BANCO DE DADOS
Planeje o banco de dados considerando as funcionalidades efetivamente aprovadas.

Avalie entidades como:

- Usuários.
- Perfis e permissões.
- Categorias.
- Produtos.
- Preços.
- Horários de funcionamento.
- Reservas.
- Configurações da empresa.
Crie relacionamentos consistentes.

Requisitos:

- Integridade referencial.
- Restrições adequadas.
- Índices quando necessários.
- Campos de criação e atualização.
- Tratamento de exclusão e desativação.
- Migrations versionadas.
- Seeds somente para dados de demonstração claramente identificados.
Não crie tabelas sem necessidade funcional.

---

# 9. SEGURANÇA
A segurança deve ser considerada desde o início.

Verifique:

- Validação no servidor.
- Sanitização e tratamento de entradas.
- Proteção contra SQL Injection.
- Proteção contra XSS.
- Proteção contra CSRF quando aplicável.
- Autenticação e autorização.
- Controle de acesso administrativo.
- Gerenciamento seguro de sessões.
- Rate limiting em operações sensíveis.
- Proteção de informações privadas.
- Segredos em variáveis de ambiente.
- CORS quando aplicável.
- Dependências vulneráveis.
- Logs sem exposição de informações sensíveis.
Não confie em validações realizadas exclusivamente no frontend.

Não exponha credenciais, tokens ou dados privados no repositório.

---

# 10. QUALIDADE E TESTES AUTOMATIZADOS
O projeto deverá possuir uma estratégia real de QA.

Não basta criar testes para aumentar números de cobertura.

Os testes devem verificar comportamentos e regras de negócio.

### Testes unitários
Verificar:

- Validações.
- Regras de preços.
- Disponibilidade de produtos.
- Regras de reservas.
- Cálculos.
- Tratamento de erros.

### Testes de integração
Verificar:

- Comunicação com banco de dados.
- Operações CRUD.
- Autenticação.
- Autorização.
- Regras de reservas.
- Proteção de rotas.
- Validações no backend.

### Testes E2E com Playwright
Avaliar fluxos completos:

- Navegação.
- Acesso ao cardápio.
- Visualização dos produtos.
- Processo de reserva.
- Validação de formulários.
- Login e logout, se aplicável.
- Acesso administrativo.
- Cadastro e edição de produtos.
- Responsividade.

### Testes não funcionais
Avaliar:

- Acessibilidade.
- Responsividade.
- Performance.
- SEO.
- Segurança.
- Compatibilidade entre navegadores.
Utilize ferramentas apropriadas, como Lighthouse e axe, quando disponíveis.

Não invente resultados de testes.

Apresente os resultados reais, incluindo falhas encontradas e limitações.

---

# 11. RESPONSIVIDADE
A aplicação deve funcionar corretamente em:

- Smartphones pequenos.
- Smartphones modernos.
- Tablets.
- Notebooks.
- Monitores desktop.
- Monitores ultrawide.
Verifique especialmente:

- Header.
- Menu de navegação.
- Hero.
- Cardápio.
- Fotografias.
- Formulários.
- Painel administrativo.
- Modais.
- Botões.
- Tabelas.
Não considere responsividade concluída apenas porque a página se ajusta à largura da tela.

Verifique usabilidade, legibilidade, espaçamento e interação por toque.

---

# 12. SEO E PERFORMANCE
Implementar, conforme aplicável:

- Metadata por página.
- Títulos e descrições.
- Open Graph.
- Sitemap.
- Robots.txt.
- URLs amigáveis.
- Dados estruturados adequados ao negócio.
- Imagens otimizadas.
- Lazy loading.
- Estratégias adequadas de cache.
- Otimização de fontes.
- Redução de JavaScript desnecessário.
Não comprometa a experiência do usuário em busca de métricas artificiais.

---

# 13. ORGANIZAÇÃO DO DESENVOLVIMENTO
O desenvolvimento será dividido em fases.

## FASE 1 — Planejamento e arquitetura
Executar:

- Análise do repositório.
- Análise de requisitos.
- Identificação de dúvidas.
- Definição do modelo de negócio.
- Definição da stack.
- Arquitetura.
- Modelagem do banco.
- Planejamento de segurança.
- Planejamento de QA.
- Estrutura de pastas.
- Roadmap de implementação.
**Ao concluir, interrompa o trabalho.**

Apresente o planejamento completo e aguarde minha aprovação.

Não implemente código nesta fase.

## FASE 2 — Fundação do projeto
Após aprovação:

- Configuração inicial.
- Estrutura de pastas.
- Configuração das ferramentas.
- Banco de dados.
- Configuração de ambiente.
- Componentes fundamentais.
- Design system inicial.
- Configuração de testes.
Validar a fundação antes de prosseguir.

## FASE 3 — Interface e experiência
Implementar:

- Identidade visual.
- Layout principal.
- Header.
- Footer.
- Página inicial.
- Cardápio.
- Componentes reutilizáveis.
- Responsividade.
Validar visualmente cada etapa.

## FASE 4 — Backend e funcionalidades
Implementar somente os módulos aprovados.

Desenvolver incrementalmente, respeitando as regras de negócio e a arquitetura definida.

## FASE 5 — Administração
Implementar o painel administrativo e as permissões necessárias, caso estejam no escopo aprovado.

## FASE 6 — QA e segurança
Executar os testes unitários, integração, E2E, acessibilidade, segurança e performance.

Corrigir problemas encontrados sem adicionar funcionalidades não solicitadas.

## FASE 7 — Revisão final
Realizar auditoria geral:

- Código.
- Arquitetura.
- Interface.
- Responsividade.
- Segurança.
- Banco de dados.
- Testes.
- SEO.
- Performance.
- Documentação.
Entregar relatório final com resultados comprovados.

---

# 14. DOCUMENTAÇÃO
Manter documentação objetiva e atualizada.

Avaliar a necessidade de:

- README.md.
- Arquitetura.
- Regras de negócio.
- Modelagem do banco.
- Configuração do ambiente.
- Segurança.
- Estratégia de QA.
- Instruções para execução.
- Instruções para testes.
Não criar documentação redundante.

O README deve explicar como instalar, configurar, executar e testar o projeto.

---

# 15. CRITÉRIOS DE ACEITAÇÃO
O projeto somente poderá ser considerado concluído quando:

1. As funcionalidades aprovadas estiverem implementadas.
2. A aplicação funcionar corretamente.
3. O layout for consistente em desktop e mobile.
4. O frontend e backend estiverem integrados.
5. O banco de dados estiver corretamente configurado.
6. As regras de negócio estiverem protegidas no servidor.
7. As permissões estiverem funcionando.
8. Os testes definidos forem executados.
9. Os problemas críticos encontrados forem corrigidos.
10. A documentação estiver atualizada.
11. Não houver erros críticos conhecidos sem documentação.
12. Não existirem funcionalidades fictícias apresentadas como integrações reais.

---

# 16. FORMATO DAS ENTREGAS
Ao final de cada fase, apresente:

- O que foi realizado.
- Arquivos criados ou alterados.
- Decisões técnicas tomadas.
- Justificativas importantes.
- Testes executados.
- Resultados reais.
- Problemas encontrados.
- Pendências.
- Próxima etapa.
Não avance para outra fase quando houver uma decisão importante aguardando minha aprovação.

---

# 17. PRIMEIRA AÇÃO OBRIGATÓRIA
Comece agora pela FASE 1.

Analise o ambiente e o repositório, identifique os recursos disponíveis no GitHub Copilot e faça o planejamento completo da plataforma.

Apresente uma proposta profissional de arquitetura, identidade visual, funcionalidades, tecnologias, banco de dados, segurança e QA.

Destaque as decisões que dependem da minha aprovação.

**Não escreva código, não instale dependências e não implemente nada antes de apresentar o planejamento e receber minha autorização.**

Lembre-se: qualidade acima de quantidade. O objetivo é construir uma aplicação profissional, não um projeto artificialmente complexo.