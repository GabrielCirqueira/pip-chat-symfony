# Funcionalidade — Etiquetas

Escrever `#palavra` numa nota cria a etiqueta e liga a nota a ela. Não existe tela de cadastro: a etiqueta nasce e se atualiza com o texto.

---

## Regras (tópico 44)

- **Extração:** `ExtrairEtiquetasDomainService` (`src/Domain/Etiqueta/`) reconhece `#` no início da linha ou depois de um espaço, seguido de letra e de até 49 letras, números, `_` ou `-` (`#ideias`, `#trabalho-2026`). Ignora títulos markdown (`# Título`), números (`#1`), código (inline e em bloco) e URLs (`https://site.com/#ancora`).
- **Normalização:** nome em minúsculas, único por dono (`UNIQ_ETIQUETA_DONO_NOME`). `#Ideias` e `#ideias` são a mesma etiqueta.
- **Sincronização:** `SincronizarEtiquetasMensagemService` roda ao criar, editar e importar notas. Editar o texto troca as etiquetas da nota: tirar `#ideias` do texto desliga a nota da etiqueta.
- **Isolamento:** etiquetas são do dono; outra conta com `#ideias` tem a própria.
- **Exclusão:** apagar nota, chat ou conta remove os vínculos (`ON DELETE CASCADE` em `mensagem_etiqueta`).

## API

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/v1/etiquetas` | Etiquetas do usuário com a contagem de notas de cada uma |
| `GET` | `/api/v1/busca?etiqueta=nome` | Notas com a etiqueta (veja [BUSCA.md](BUSCA.md)) |

Cada mensagem serializada traz `etiquetas: [{ uuid, nome }]`.

## Frontend (tópico 45)

- **Chips:** abaixo de cada nota (`ChipsEtiqueta`), neutros, sem a cor do chat. O clique abre `/app/busca?etiqueta=nome` com o filtro pronto.
- **Barra no Início:** `BarraEtiquetas` mostra as mais usadas.
- **Sugestão no editor:** ao digitar `#`, um popover lista as etiquetas que começam com o texto digitado. `↑`/`↓` navegam, `Enter` insere no cursor, `Esc` fecha.
- **Dados:** `useEtiquetas` (TanStack Query, `staleTime` de 60 s), invalidado ao criar ou editar notas.
