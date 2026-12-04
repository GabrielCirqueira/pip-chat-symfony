# Backend (src/)

Este documento descreve a API/backend Symfony. O pip-chart v5 segue uma arquitetura orientada a serviços e lógica de negócio desacoplada, com um **núcleo enxuto** e módulos opcionais ativados conforme a necessidade do projeto.

## Tecnologias e Stack

| Tecnologia | Papel |
| :--- | :--- |
| **PHP 8.4** | Runtime; Readonly Classes, Enums, Typed Properties, Attributes |
| **Symfony 7.3** | Framework principal (HTTP, DI container, Console) |
| **Doctrine ORM 3** | Mapeamento objeto-relacional, Unit of Work, migrations |
| **Lexik JWT** | Emissão e validação de access tokens (RS256, TTL 1h) |
| **Gesdinet Refresh Token** | Refresh tokens persistidos no banco (TTL 30 dias) |
| **Nelmio CORS** | Configuração CORS para `/api/*` |
| **Symfony Rate Limiter** | Proteção contra brute-force no login (5/min) |
| **Monolog** | Logs estruturados (texto em dev, JSON em prod) |
| **Guzzle 7** | Cliente HTTP para APIs externas via `src/Infra/HTTP/Client.php` |
| **PHPStan 2** | Análise estática — nível 6 |

> **Módulos opcionais** — ativados via `setup.sh` ou instalação manual:
> - `async` → `symfony/doctrine-messenger` + `symfony/scheduler` (filas e tarefas agendadas)
> - `observability` → `sentry/sentry-symfony` (rastreamento de erros em produção)

## Estrutura de Diretórios

```
src/
├── Attribute/      Atributos PHP próprios (LimitarRequisicoes)
├── Command/        CLI: AppSeedCommand, AppSeedVolumeCommand, CronHeartbeatCommand, JwtMasterCommand
├── Controller/     Common/DefaultController · Sistema/ · {Contexto}/
├── DataObject/     DTOs de entrada tipados (validados por atributos Symfony)
├── Entity/         Entidades Doctrine (Usuario, RefreshToken, Chat, Mensagem)
├── Enum/           Enums PHP 8.1+
├── EventListener/  Listeners (exceções, limites, cabeçalhos de segurança) + Event/ (fatos de domínio)
├── Exception/      HTTP/ClienteHTTPException · {Contexto}/
├── Feature/        {Contexto}/ orquestração ou TaggedIterator
├── Infra/          HTTP/Client.php + {Sistema}/ (Guzzle, disco, CLI)
├── Interface/      Contratos PHP (*Interface.php)
├── Repository/     Acesso ao banco de dados (queries DQL/QueryBuilder)
├── Serializer/     Contratos JSON de saída (protegem frontend de mudanças internas)
├── Service/        {Contexto}/ uma ação por classe
└── Kernel.php
```

> Se o módulo `async` estiver ativo, o setup adiciona:
> `src/Message/`, `src/MessageHandler/`, `src/Schedule/`

## Entidades do núcleo

`Chat` e `Mensagem` seguem as regras gerais de entidade: PK em UUID v7 com `doctrine.uuid_generator`, getters sem prefixo `get`, setters com `set` retornando `self`, `fromDTO` e `#[ORM\PreUpdate]` para `atualizadoEm`.

- `Chat` guarda `dono`, `titulo`, `cor` (`CorChat`), `emoji`, `fixado`, `arquivadoEm`, `ultimaAtividadeEm`, `criadoEm`, `atualizadoEm` e `idOrigem` opcional. Os predicados `isFixado()` e `isArquivado()` escondem a checagem de estado.
- `Mensagem` guarda `chat`, `conteudo`, `fixada`, `editadaEm`, `idOrigem` opcional, `criadoEm` e `atualizadoEm`.
- `Chat` é Aggregate Root: mensagens entram por `adicionarMensagem()` e saem por `removerMensagem()`. `MensagemRepository` só lê; persistência e remoção passam por `ChatRepository`.
- `idOrigem` é o identificador de importação. O índice único é composto com o dono (no chat) ou com o chat (na mensagem), e valores nulos não colidem.
- A listagem de chats usa paginação por página; a de mensagens usa cursor `antesDe` por UUID, ordenado por `criadoEm` e `uuid`.

## `DefaultController`

Todo controller de API extends `App\Controller\Common\DefaultController`. SPA fica em `src/Controller/Sistema/FrontendController.php`.

| Método | HTTP | JSON |
| :--- | :--- | :--- |
| `$this->success($data)` | 200 | `{ success: true, data }` |
| `$this->created($data)` | 201 | `{ success: true, data }` |
| `$this->noContent()` | 204 | vazio |
| `$this->error('codigo', $status, $details?)` | 4xx | `{ success: false, error, details? }` |
| `$this->paginated($itens, $total, $pagina, $porPagina)` | 200 | `{ success, data, total, pagina, porPagina }` |

```php
public function criar(#[MapRequestPayload] CriarUsuarioDTO $dto): Response
{
    $usuario = $this->criarUsuarioService->executar($dto);

    return $this->created($this->serializer->serializar($usuario));
}
```

Service devolve o dado. Erro previsto: `throw AuthException::nomeDeUsuarioJaCadastrado()` — o `KernelExceptionListener` responde no mesmo envelope.

## Rotas e API

- Prefixo obrigatório: `/api/v1/`
- Recursos no plural: `/api/v1/usuarios`, `/api/v1/pedidos`
- Configuração via atributo `#[Route]` nos Controllers
- Respostas de erro padronizadas pelo `KernelExceptionListener`

**Endpoints do core:**

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Público | Status da aplicação (DB, disco) |
| `POST` | `/api/v1/auth/login` | Público | Login → `{ token, refresh_token }` |
| `POST` | `/api/v1/auth/registro` | Público | Cadastro de novo usuário |
| `GET` | `/api/v1/auth/me` | JWT | Dados do usuário autenticado |
| `POST` | `/api/v1/token/refresh` | Público | Renova o access token |

**Endpoints de chats e mensagens (JWT):**

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/v1/chats` | Lista chats do usuário (`ordenacao`, `incluirArquivados`, `somenteArquivados`, `pagina`, `porPagina`) |
| `GET` | `/api/v1/chats/{uuid}` | Busca um chat do usuário com total de mensagens e última mensagem |
| `POST` | `/api/v1/chats` | Cria um novo chat (`titulo`, `cor`, `emoji`, `idOrigem?`) |
| `PUT` | `/api/v1/chats/{uuid}` | Edita `titulo`, `cor` e `emoji` de um chat do usuário |
| `DELETE` | `/api/v1/chats/{uuid}` | Exclui o chat e suas mensagens em cascata (`204 No Content`) |
| `PATCH` | `/api/v1/chats/{uuid}/fixar` | Alterna fixação do chat (`alternarFixacao`) e devolve o chat atualizado |
| `PATCH` | `/api/v1/chats/{uuid}/arquivar` | Alterna arquivamento do chat (`arquivar` / `restaurar`) e devolve o chat atualizado |
| `GET` | `/api/v1/chats/{uuid}/mensagens` | Lista mensagens por cursor (`antesDe`, `limite` entre 1 e 100, padrão 30) |
| `POST` | `/api/v1/chats/{uuid}/mensagens` | Envia mensagem (`conteudo` até 10.000 chars, `idOrigem?`) e atualiza `ultimaAtividadeEm` |
| `PUT` | `/api/v1/chats/{uuid}/mensagens/{mensagemUuid}` | Edita `conteudo` e preenche `editadaEm` |
| `DELETE` | `/api/v1/chats/{uuid}/mensagens/{mensagemUuid}` | Remove a mensagem pelo Aggregate Root `Chat` (`204 No Content`) |
| `PATCH` | `/api/v1/chats/{uuid}/mensagens/{mensagemUuid}/fixar` | Alterna fixação da mensagem (`alternarFixacao`) e devolve a mensagem atualizada |
| `PATCH` | `/api/v1/mensagens/{uuid}/checklist` | Alterna o N-ésimo item `- [ ]` / `- [x]` pelo índice (`AlternarChecklistDTO`) |
| `GET` | `/api/v1/etiquetas` | Lista etiquetas do usuário com contagem de mensagens associadas |
| `GET` | `/api/v1/busca` | Busca global de mensagens (`q`, `etiqueta`, `chat`, `fixadas`, `de`, `ate`, `pagina`, `porPagina`) |
| `GET` | `/api/v1/exportacao` | Exporta todos os chats, mensagens e etiquetas do usuário em JSON versão 2 (leitura em blocos) |
| `GET` | `/api/v1/chats/{uuid}/exportacao` | Exporta um único chat do usuário em JSON versão 2 (leitura em blocos) |
| `POST` | `/api/v1/importacoes` | Importa lote de até 50 chats (500 msgs/chat) com mesclagem idempotente por `idOrigem`, rodízio de cores e relatório de falhas ([importacao-exportacao.md](../funcionalidades/importacao-exportacao.md)) |
| `PUT` | `/api/v1/conta/perfil` | Atualiza `nomeCompleto` do usuário ([AUTH.md](AUTH.md)) |
| `PUT` | `/api/v1/conta/senha` | Troca a senha (`senhaAtual`, `novaSenha`) e encerra as outras sessões (`204`) |
| `DELETE` | `/api/v1/conta` | Exclui a conta após confirmar `senha`; dados removidos em cascata (`204`) |
| `POST` | `/api/v1/onboarding/conclusao` | Marca as boas-vindas como vistas (`onboardingConcluidoEm`) e devolve o usuário; idempotente ([ONBOARDING.md](../funcionalidades/ONBOARDING.md)) |
| `POST` | `/api/v1/onboarding/chat-exemplo` | Cria o chat “Boas-vindas ao PipChat” com markdown, checklist e etiquetas (`201`); se já existir, devolve o mesmo chat |

**Paginação por cursor em mensagens (`GET /api/v1/chats/{uuid}/mensagens`):**

A ordenação é sempre `criadoEm DESC, uuid DESC` (mensagens mais recentes primeiro). Para carregar o histórico mais antigo ao rolar para cima, o cliente envia `?antesDe=<proximoCursor>&limite=30`:

```json
{
  "success": true,
  "data": {
    "itens": [],
    "proximoCursor": "019...",
    "temMais": true,
    "limite": 30
  }
}
```

O `MensagemRepository` busca `limite + 1` registros estritamente anteriores ao cursor `(criadoEm, uuid)`. Se vier o registro extra, `temMais` é `true` e `proximoCursor` recebe o UUID da última mensagem devolvida; caso contrário, `proximoCursor` é `null`. A decisão arquitetural está registrada em [GUIA-GERAL.md](../guias/GUIA-GERAL.md).

**Busca global (`GET /api/v1/busca`):**

| Parâmetro | Tipo | Limite / formato | Efeito |
| :--- | :--- | :--- | :--- |
| `q` | texto | 200 caracteres | Divide a consulta em até 5 termos e exige `LIKE` de todos (AND), com escape de `%`, `_` e `|` |
| `etiqueta` | texto | 50 caracteres | Filtra pela etiqueta do dono em minúsculas |
| `chat` | UUID | v4/v7 válido | Restringe ao chat; se não pertencer ao dono responde `404` |
| `fixadas` | booleano | `true` / `false` | Filtra mensagens fixadas ou não fixadas |
| `de` | data | `AAAA-MM-DD` | Início do período (`criadoEm >=`) |
| `ate` | data | `AAAA-MM-DD` | Fim do período, incluindo o dia inteiro (`criadoEm <=` 23:59:59) |
| `pagina` | inteiro | `> 0`, padrão 1 | Página do resultado |
| `porPagina` | inteiro | 1–100, padrão 20 | Itens por página |

Ao menos um critério é obrigatório: sem nenhum, responde `422` com `BuscaException::criteriosObrigatorios()`; `de > ate` responde `422` com `BuscaException::periodoInvalido()`. Toda consulta é restrita ao dono autenticado via `INNER JOIN chat` (`c.dono = usuário`), mesmo quando `chat` não é informado. Ordenação sempre `criadoEm DESC, uuid DESC`.

```json
{
  "success": true,
  "data": [
    {
      "uuid": "019...",
      "chatUuid": "019...",
      "trecho": "…terminar o relatório de vendas…",
      "criadoEm": "2026-12-04T10:00:00+00:00",
      "fixada": false,
      "editada": false,
      "etiquetas": [{ "uuid": "019...", "nome": "trabalho" }],
      "chat": { "uuid": "019...", "titulo": "Trabalho", "cor": "azul", "emoji": "💼" }
    }
  ],
  "total": 1,
  "pagina": 1,
  "porPagina": 20
}
```

O campo `trecho` devolve até 160 caracteres do conteúdo com `…` nas bordas, centrado no primeiro termo encontrado (Domain Service `ExtrairTrechoDomainService`); o conteúdo completo não é devolvido. Conferência de índices via `EXPLAIN` com 1.500 mensagens: o acesso usa `IDX_CHAT_DONO_*` e a PK do chat (`ref`/`const`), com `filesort` apenas na ordenação global — comportamento aceitável com `LIMIT`. Se o volume pedir, a evolução é `FULLTEXT` por SQL nativo em `src/Infra/`, sem mudança de contrato.

## Regras de Ouro

1. **Envelope HTTP**: Controller de API sempre extends `DefaultController` e retorna `Response` via `$this->success()` / `$this->error()`. Chaves JSON em inglês (`success`, `data`, `error`).
2. **Early Return**: Ordene Guard Clauses pelo custo: verificação local → banco → API externa.
3. **Serializer obrigatório**: Todo endpoint que retorna dados de entidade usa `src/Serializer/`. Nunca retorne a entidade diretamente.
4. **Readonly**: Use `readonly` em classes DTO e propriedades imutáveis.

## Segurança, limites e desempenho

### Isolamento por dono

Toda leitura e escrita parte do usuário do token (`ResolverUsuarioPorTokenService`). Chat se busca só com `ChatRepository::buscarPorUuidEUsuario`; mensagem se busca pelo UUID e depois se confere `isDoChat($chat)` ou `chat()->isPertenceAoUsuario($dono)`. Busca, etiquetas e exportação filtram por `dono` na própria consulta. Recurso de outra conta responde **404**, igual a um inexistente, sem revelar que ele existe. Conferido com duas contas nos 12 endpoints de chat e mensagem: todos 404, e a busca da segunda conta não devolve nada da primeira.

### Limites de entrada

| Onde | Limite |
| :--- | :--- |
| Mensagem (`conteudo`) | 10.000 caracteres |
| Título de chat / nome completo | 255 caracteres |
| Etiqueta | 50 caracteres |
| Busca (`q`) | 200 caracteres |
| Paginação (`porPagina`, `limite`) | 1 a 100 |
| Importação | 50 chats por lote, 500 mensagens por chat |
| Senha | 8 a 4.096 caracteres |
| Usuário | 3 a 100 caracteres, `^[a-zA-Z0-9._%+@-]+$`; `master-cli` é reservado |
| Corpo da requisição | 32 MB (`post_max_size` do PHP e `client_max_body_size` do Nginx de produção) |

### Rate limiting

Limitadores em `config/packages/rate_limiter.yaml`, aplicados com o atributo `#[LimitarRequisicoes('nome')]` no método do controller. O `LimitarRequisicoesListener` consome no evento `kernel.controller`, antes da validação do payload, então requisições inválidas também contam. A chave é o usuário do token ou, sem token, o IP (por isso `TRUSTED_PROXIES` é obrigatório em produção). Quando estoura, a resposta é **429** com `Retry-After` e a mensagem `Muitas requisições em pouco tempo. Aguarde N segundos e tente de novo.`.

| Limitador | Política | Rotas |
| :--- | :--- | :--- |
| `api_busca` | token bucket: 30 de rajada, +5 a cada 10 s | `GET /busca` |
| `api_exportacao` | janela deslizante: 10 por minuto | `GET /exportacao`, `GET /chats/{uuid}/exportacao` |
| `api_importacao` | token bucket: 60 de rajada, +60 por minuto | `POST /importacoes` |
| `api_registro` | janela deslizante: 5 a cada 15 min por IP | `POST /auth/registro` |
| login (firewall) | 5 tentativas por minuto | `POST /auth/login` |

Para limitar uma rota nova: crie o limitador no YAML, injete a fábrica no `LimitarRequisicoesListener` e anote o método.

### Cabeçalhos de segurança

`CabecalhosSegurancaListener` (`kernel.response`) envia em toda resposta: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()` e `Cross-Origin-Opener-Policy: same-origin-allow-popups` (mantém o fallback de PiP por `window.open`). Fora do modo debug também envia `Content-Security-Policy` (`default-src 'self'`, `script-src 'self'`, `style-src 'self' 'unsafe-inline'` por causa do Emotion/Chakra, `frame-ancestors 'none'`) e, em HTTPS, `Strict-Transport-Security`. Por isso o script que aplica o tema antes da renderização fica em `public/js/tema-inicial.js`, e não inline. CORS: `nelmio_cors` com `origin_regex: true`, então `CORS_ALLOW_ORIGIN` precisa ser uma regex ancorada (veja `ops/DEPLOY.md`).

### Medições com volume

Gere a massa dentro do container com `php bin/console app:seed:volume --chats=300 --mensagens=100` (cria `volume@projeto.com` / `senha123`, idempotente por `idOrigem`). Medido em dev (debug ligado) com 300 chats e 30.000 notas:

| Endpoint | Consultas SQL | Observação |
| :--- | :--- | :--- |
| `GET /chats?porPagina=100` | 6 | contagens e última mensagem em lote, sem N+1 |
| `GET /chats/{uuid}/mensagens` | 4 | cursor sobre `IDX_MENSAGEM_CHAT_CRIADO_UUID` |
| `GET /busca?q=…` | 5 | constante com o volume |
| `GET /etiquetas` | 2 | |
| `GET /exportacao` | 74 (antes 608) | mensagens buscadas por bloco de 50 chats (`iterarPorChatsEmBlocos`), não chat a chat; 8,9 MB em ~11 s, dominado pela hidratação do Doctrine em modo debug |

## Banco de Dados e Migrations

```bash
make doctrine-diff      # Gera migration por diff do schema (nunca criar arquivo à mão)
make migrate            # Aplica migrations pendentes
make doctrine-validate  # Valida mappings e schema 100% sincronizados
make rollback           # Reverte a última migration (só em dev)
```

## Qualidade (QA)

```bash
make phpstan          # Análise estática nível 6
make phpcs            # Estilo PSR-12
make fix-php          # Auto-correção de estilo
```
