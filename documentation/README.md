# Documentação do PipChat

O PipChat é um aplicativo de chats e notas com conversas organizadas por cor e emoji. Este índice reúne as regras de código, a visão da stack e o histórico do produto.

IA: comece por [guias/PARA-IA.md](guias/PARA-IA.md).

| Pasta | Para quê |
| :--- | :--- |
| [guias/](guias/) | Como o time (e a IA) deve escrever código: pastas, nomenclatura, UI, nova funcionalidade |
| [stack/](stack/) | Como o produto funciona hoje: frontend, backend, auth, mensageria |
| [funcionalidades/](funcionalidades/) | Especificação viva de cada funcionalidade entregue |
| [ops/](ops/) | Como operar o repositório: Docker, deploy, Makefile, CLI, lint |
| [referencia/](referencia/) | Visão global, árvore de pastas e padrões de arquitetura |
| [progresso/](progresso/) | Roadmap, índice de tópicos e melhorias pontuais |

## Guias (regras)

| Arquivo | Quando abrir |
| :--- | :--- |
| [guias/PARA-IA.md](guias/PARA-IA.md) | **Comece aqui.** Passo a passo de como escrever código neste repo |
| [guias/Estruturação.md](guias/Estruturação.md) | Detalhe: pastas, layout (`Box`/`Text`), checklist de PR |
| [guias/DESIGN.md](guias/DESIGN.md) | Tokens visuais e componentes de UI |
| [guias/NOVA-FUNCIONALIDADE.md](guias/NOVA-FUNCIONALIDADE.md) | Passo a passo longo para uma tela/feature nova |
| [guias/GUIA-GERAL.md](guias/GUIA-GERAL.md) | Compêndio longo de padrões (consulta, não o primeiro arquivo) |

## Stack

| Arquivo | Quando abrir |
| :--- | :--- |
| [stack/FRONTEND.md](stack/FRONTEND.md) | React, Chakra UI, layout, rotas, TanStack Query |
| [stack/BACKEND.md](stack/BACKEND.md) | Symfony, DefaultController, services, DTOs |
| [stack/AUTH.md](stack/AUTH.md) | JWT, refresh, fluxo de login |
| [stack/MESSENGER.md](stack/MESSENGER.md) | Filas (módulo `async`) |

## Funcionalidades

| Arquivo | Quando abrir |
| :--- | :--- |
| [funcionalidades/CHATS.md](funcionalidades/CHATS.md) | Regras, endpoints e telas de chats (cores, emojis, fixar, arquivar, seed) |
| [funcionalidades/MENSAGENS.md](funcionalidades/MENSAGENS.md) | Regras, cursor `antesDe`, composer, rascunho e ações de mensagens |
| [funcionalidades/BUSCA.md](funcionalidades/BUSCA.md) | Busca global de mensagens, filtros combinados e destaque |
| [funcionalidades/PIP.md](funcionalidades/PIP.md) | Picture-in-Picture em janela real, fallback e limitações por navegador |
| [funcionalidades/importacao-exportacao.md](funcionalidades/importacao-exportacao.md) | Formatos aceitos (v1.0.0, `localStorage`, v2), regras de mesclagem e relatório |
| [funcionalidades/ONBOARDING.md](funcionalidades/ONBOARDING.md) | Boas-vindas do primeiro acesso, passos, chat de exemplo e dispensa |
| [funcionalidades/MARKDOWN.md](funcionalidades/MARKDOWN.md) | Renderização segura, editor com barra e atalhos, checklists interativos |
| [funcionalidades/ETIQUETAS.md](funcionalidades/ETIQUETAS.md) | Regras de `#etiqueta`, sincronização, chips e sugestão no editor |
| [funcionalidades/CONTA.md](funcionalidades/CONTA.md) | Abas de configurações, perfil, tema, troca de senha e exclusão de conta |

## Ops

| Arquivo | Quando abrir |
| :--- | :--- |
| [ops/DOCKER.md](ops/DOCKER.md) | Compose, imagens, portas |
| [ops/DEPLOY.md](ops/DEPLOY.md) | Produção |
| [ops/MAKEFILE.md](ops/MAKEFILE.md) | `make …` |
| [ops/CLI.md](ops/CLI.md) | Scripts em `cli/` |
| [ops/FORMATTING.md](ops/FORMATTING.md) | Biome e PHP-CS-Fixer |

## Referência

| Arquivo | Quando abrir |
| :--- | :--- |
| [referencia/DOCUMENTACAO_TECNICA.md](referencia/DOCUMENTACAO_TECNICA.md) | Enciclopédia: env, portas, versionamento |
| [referencia/STRUCTURE.md](referencia/STRUCTURE.md) | Árvore de diretórios do repositório |
| [referencia/ARCHITECTURE_PATTERNS.md](referencia/ARCHITECTURE_PATTERNS.md) | DDD, specifications, value objects |

## Progresso

Guia de formato e `make progresso`: [progresso/README.md](progresso/README.md).

O lote atual fica na raiz do repo: [ROADMAP.md](../ROADMAP.md).
