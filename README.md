# 💬 PipChat

**Conversas simples, organizadas do seu jeito.**

O PipChat é um aplicativo de chats e notas em que cada conversa tem cor, emoji e um lugar próprio na tela inicial. Sem pastas, sem configuração complicada: você cria, escreve e volta depois exatamente de onde parou.

Este repositório é a implementação do produto: API em PHP 8.4 + Symfony 7.3 e SPA em React 19 + TypeScript.

---

## 🚧 Estado atual

O núcleo do PipChat está em construção no lote 1 do roadmap: limpeza do template, identidade visual, domínio de chats e mensagens, APIs e telas autenticadas.

O plano completo e o que já foi concluído ficam em:

- [ROADMAP.md](ROADMAP.md) — lote em andamento.
- [documentation/progresso/](documentation/progresso/) — histórico dos lotes anteriores.
- [documentation/README.md](documentation/README.md) — índice da documentação.

---

## 🧱 Stack

| Camada | Tecnologias |
| :--- | :--- |
| Backend | PHP 8.4, Symfony 7.3, Doctrine ORM, MySQL 8.3, Lexik JWT, Nelmio CORS |
| Frontend | React 19, TypeScript, Vite 7, Chakra UI v3, TanStack Query, Zustand, Zod |
| Qualidade | Biome, PHP-CS-Fixer, PHPStan |
| Infra | Docker Compose, Apache 2.4, Supervisor |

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

- Deploy com healthcheck em `devops/` e `scripts/deploy.sh`.
- Apache/Nginx com TLS e headers de segurança.
- Supervisor para workers e logs.

Para variáveis de ambiente e visão técnica global, consulte [DOCUMENTACAO_TECNICA.md](documentation/referencia/DOCUMENTACAO_TECNICA.md).
