# 💬 PipChat

**Conversas simples, organizadas do seu jeito.**

O PipChat é um aplicativo de chats e notas em que cada conversa tem cor, emoji e um lugar próprio na tela inicial. Sem pastas, sem configuração complicada: você cria, escreve e volta depois exatamente de onde parou.

Este repositório é a implementação do produto: API em PHP 8.4 + Symfony 7.3 e SPA em React 19 + TypeScript.

---

## ✅ Estado atual

Os 60 tópicos dos três lotes do roadmap estão concluídos:

- **Núcleo:** chats com cor, emoji, fixação e arquivamento; notas com edição, fixação, mover entre chats e exclusão com desfazer.
- **Recursos:** markdown com barra de formatação e checklists clicáveis, `#etiquetas`, busca global com filtros e paleta `Ctrl+K`, janela flutuante (Picture-in-Picture) ao vivo.
- **Dados:** exportação em JSON e importação do PipChat antigo (v1.0.0, `localStorage` e v2) sem duplicar.
- **Conta:** perfil, tema claro/escuro/sistema, troca de senha, exclusão de conta e boas-vindas no primeiro acesso.
- **Qualidade:** responsivo e acessível (contraste AA, alvos de 44 px, teclado), rate limiting, cabeçalhos de segurança e isolamento entre contas conferido.

Onde ver mais:

- [Guia de uso](documentation/guias/GUIA-DE-USO.md): para quem vai usar o sistema.
- [ROADMAP.md](ROADMAP.md) e [documentation/progresso/](documentation/progresso/): o que foi feito em cada tópico.
- [documentation/README.md](documentation/README.md): índice da documentação.

---

## 🧱 Stack

| Camada | Tecnologias |
| :--- | :--- |
| Backend | PHP 8.4, Symfony 7.3, Doctrine ORM, MySQL 8.3, Lexik JWT, Nelmio CORS |
| Frontend | React 19, TypeScript, Vite 7, Chakra UI v3, TanStack Query, Zustand, Zod |
| Qualidade | Biome, PHP-CS-Fixer, PHPStan |
| Infra | Docker Compose, Apache 2.4 (dev), Nginx + PHP-FPM (prod), Supervisor |

---

## 🛠️ Setup

Pré-requisitos: Docker + Docker Compose v2, Git e OpenSSL. Node.js e PHP rodam dentro dos containers.

```bash
bash scripts/setup.sh
```

O script configura portas, gera segredos e chaves JWT, sobe os containers, instala dependências e executa as migrations.

### Portas padrão

| Serviço | Porta (host) |
| :--- | :--- |
| API Symfony | `BACKEND_PORT` (4355) |
| Frontend Vite | `FRONTEND_PORT` (3453) |
| MySQL | `DATABASE_PORT` (2345) |
| Supervisor | `SUPERVISOR_PORT` (1011) |

As portas ficam em `ports.env` e podem ser alteradas a qualquer momento com `make restart`.

---

## ⌨️ Comandos do dia a dia

| Comando | Descrição |
| :--- | :--- |
| `make up-d` | Sobe a stack em background |
| `make down` | Para os containers |
| `make restart` | Reinicia os serviços |
| `make install` | Instala dependências (Composer + NPM) |
| `make migrate` | Executa as migrations pendentes |
| `make lint-all` | Valida estilo (PHP-CS-Fixer + Biome) |
| `make phpstan` | Análise estática do backend |
| `make bash-backend` | Abre o shell do container Symfony |

---

## 🏗️ Arquitetura

- **Backend**: Controller só orquestra; um Service por ação; toda consulta e persistência no Repository; DTOs validados e Serializer na saída.
- **Frontend**: organizado por features (`web/features/`), com `types.ts`, `api.ts`, hooks de TanStack Query e componentes Chakra UI.
- **API**: rotas em `/api/v1/`, envelope `{ success, data }` ou `{ success, error }`.

---

## 📚 Documentação

- [Índice](documentation/README.md): mapa de guias, stack, ops e referência.
- [Guia para IA](documentation/guias/PARA-IA.md): como escrever código neste repositório.
- [Frontend](documentation/stack/FRONTEND.md): React, Chakra UI, rotas e dados.
- [Backend](documentation/stack/BACKEND.md): Symfony, controllers, services e DTOs.
- [Autenticação](documentation/stack/AUTH.md): JWT RS256 e refresh token.
- [Arquitetura e padrões](documentation/referencia/ARCHITECTURE_PATTERNS.md): DDD, specifications e value objects.
- [Docker](documentation/ops/DOCKER.md) e [Makefile](documentation/ops/MAKEFILE.md): infraestrutura e produtividade.
- [Lint e formatação](documentation/ops/FORMATTING.md): Biome e PHP-CS-Fixer.

---

## 🚀 Produção

- Imagem única (`devops/php/Dockerfile.prod`): PHP-FPM + Nginx interno + Supervisor, com o build do Vite embutido. O Nginx do host faz o TLS e o proxy (`devops/nginx/prod.conf`).
- `scripts/deploy.sh` gera o `.env` com segredos, sobe o banco e a aplicação; o entrypoint gera as chaves JWT (volume `jwt_keys`), roda as migrations e aquece o cache. Saúde em `/api/v1/health`.
- Segurança: CSP, HSTS e demais cabeçalhos enviados pela aplicação, CORS por regex ancorada, rate limiting por usuário ou IP.

Passo a passo em [ops/DEPLOY.md](documentation/ops/DEPLOY.md); limites e cabeçalhos em [stack/BACKEND.md](documentation/stack/BACKEND.md#segurança-limites-e-desempenho).
