# Funcionalidade — Configurações e conta

A tela `/app/configuracoes` tem quatro abas, controladas por `?aba=` na URL: **Perfil**, **Aparência**, **Dados** e **Conta**.

---

## Abas

| Aba | O que faz |
| :--- | :--- |
| Perfil (`?aba=perfil`) | Troca o nome completo. O nome de usuário não muda. |
| Aparência (`?aba=aparencia`) | Tema Claro, Escuro ou **Sistema**, que segue o sistema operacional e muda junto com ele. A escolha fica no navegador (`localStorage.theme`). |
| Dados (`?aba=dados`) | Exporta tudo em JSON e leva à importação de backup (veja [importacao-exportacao.md](importacao-exportacao.md)). |
| Conta (`?aba=conta`) | Troca a senha e exclui a conta. |

## Regras

- **Troca de senha:** exige a senha atual; a nova precisa ter de 8 a 4.096 caracteres e ser diferente da atual. Ao trocar, todos os refresh tokens do usuário são apagados (as outras sessões caem na próxima renovação), e a sessão atual recebe tokens novos na hora para continuar logada.
- **Exclusão de conta:** exige a senha e digitar `EXCLUIR`. Apaga em cascata chats, notas, etiquetas e refresh tokens, e leva para a tela de login. Não há como desfazer, por isso a aba sugere exportar antes.
- **Erros por campo:** as respostas 422 trazem `details` por campo, mostrados abaixo de cada input (`extrairErrosCamposApi`).

## API

| Método | Rota | Corpo | Resposta |
| :--- | :--- | :--- | :--- |
| `PUT` | `/api/v1/conta/perfil` | `{ nomeCompleto }` | `200` com o usuário |
| `PUT` | `/api/v1/conta/senha` | `{ senhaAtual, novaSenha }` | `204` |
| `DELETE` | `/api/v1/conta` | `{ senha }` | `204` |

Senha atual errada, nova senha igual à atual ou senha de confirmação errada respondem `422` com mensagem em português (`ContaException`).

## Código

| Camada | Arquivos |
| :--- | :--- |
| Backend | `src/Controller/Conta/ContaController.php`, `src/Feature/Conta/ContaFeature.php`, `src/Service/Conta/` (`AtualizarPerfilService`, `AlterarSenhaService`, `ExcluirContaService`), `src/DataObject/Conta/` |
| Frontend | `web/features/configuracoes/` (abas, formulários, `DialogoExcluirConta`, hooks `useAtualizarPerfil`, `useAlterarSenha`, `useExcluirConta`) |
