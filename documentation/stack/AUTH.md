# Autenticação e Segurança (JWT)

O PipChat utiliza uma estratégia de autenticação **stateless** baseada em **JWT (JSON Web Tokens)** com assinatura assimétrica **RS256** (RSA com SHA-256).

## Subsistema Backend
A segurança é garantida por dois bundles principais:
- **LexikJWTAuthenticationBundle**: Gerencia a emissão do `access_token` (curta duração).
- **GesdinetJWTRefreshTokenBundle**: Gerencia o `refresh_token` (longa duração, persistido no banco).

### Fluxo de Chaves (RSA)
As chaves privadas e públicas residem em `config/jwt/`.
- `private.pem`: Usada pelo backend para assinar tokens. **Nunca deve ser exposta.**
- `public.pem`: Pode ser usada para validar a assinatura sem possuir a chave privada.

Para gerar novas chaves (setup inicial):
```bash
php bin/console lexik:jwt:generate-keypair
```

### Endpoints de Autenticação
1. `POST /api/v1/auth/login`: Recebe `username` e `senha`, retorna `token` e `refresh_token`.
2. `POST /api/v1/auth/registro`: Cria novo usuário (público). `RegistrarUsuarioDTO` → `RegistrarUsuarioService`; usuário existente ou reservado (`master-cli`) responde 409 com a mesma mensagem, sem distinguir os casos. Limite de 5 cadastros a cada 15 min por IP (`api_registro`).
3. `POST /api/v1/token/refresh`: Recebe o `refresh_token` e retorna um novo `access_token`.
4. `GET /api/v1/auth/me`: Retorna os dados do usuário logado (requer `Bearer` token), montados pelo `UsuarioSerializer`.

### Endpoints da conta (`ContaController` → `ContaFeature`)
Todos exigem `Bearer` token e agem sempre sobre o usuário do token.

| Método e rota | Corpo | Resposta | Regras |
| :--- | :--- | :--- | :--- |
| `PUT /api/v1/conta/perfil` | `{ nomeCompleto }` | `200` com o usuário serializado | Nome com 3 a 255 caracteres, espaços nas pontas removidos. O `username` não muda. |
| `PUT /api/v1/conta/senha` | `{ senhaAtual, novaSenha }` | `204` | `senhaAtual` precisa conferir (`422` se não); `novaSenha` com 8+ caracteres e diferente da atual. Apaga todos os refresh tokens do usuário, encerrando as outras sessões. |
| `DELETE /api/v1/conta` | `{ senha }` | `204` | A senha precisa conferir (`422` se não). Apaga os refresh tokens e o usuário; o banco remove em cascata chats, mensagens, etiquetas e vínculos. |

Erros previstos vêm de `ContaException` (`senhaAtualIncorreta`, `novaSenhaIgualAAtual`, `senhaDeConfirmacaoIncorreta`). Depois de excluir a conta, o JWT ainda não expirado deixa de funcionar porque o usuário não existe mais (`401`).

Fluxo de exclusão: o usuário abre **Configurações → Conta → Excluir minha conta**, digita a senha e a palavra `EXCLUIR`; o front chama `DELETE /api/v1/conta`, limpa o cache do TanStack Query e o `useAuthStore` (`useSair`) e volta para a landing.

---

## Subsistema Frontend
O estado de autenticação é centralizado no **Zustand** (`web/stores/useAuthStore.ts`) e sincronizado com o `localStorage`.

### Persistência e Recuperação
O `useAuthStore` utiliza o middleware `persist`. Ao carregar a página:
1. O React recupera os tokens do `localStorage`.
2. O Axios Interceptor injeta o `token` em todas as requisições via header `Authorization: Bearer <token>`.

### Fluxo do Refresh Automático (`web/config/api.ts`)
Caso uma requisição retorne `401 Unauthorized`:
1. O interceptor de resposta pausa as requisições pendentes.
2. Dispara uma chamada silenciosa para `/api/v1/token/refresh`.
3. Se bem-sucedido, atualiza o Store e re-executa as requisições pausadas.
4. Se falhar (refresh token expirado), o Store é limpo e o usuário é redirecionado para o login.

Ao trocar a senha, os refresh tokens antigos são apagados no backend. O hook `useAlterarSenha` faz um novo login com a nova senha logo em seguida e grava os tokens novos com `setToken`, para a sessão atual continuar.

Sair da conta: `useSair` (em `web/features/auth/hooks.ts`) limpa o cache do TanStack Query, o `useAuthStore` e navega para o destino informado. É usado no `HeaderApp`, na aba **Conta** e após excluir a conta.

### Proteção de Rotas
Utilizamos o componente `RotaProtegida.tsx`:
```tsx
export function RotaProtegida() {
  const autenticado = useAuthStore(s => s.autenticado);
  return autenticado ? <Outlet /> : <Navigate to="/login" replace />;
}
```

## Resumo de Segurança
| Elemento | Detalhe |
| :--- | :--- |
| **Algoritmo** | RS256 (Asymmetric) |
| **Access Token TTL** | 1 hora |
| **Refresh Token TTL** | 30 dias |
| **Storage Frontend** | LocalStorage (via Zustand Persist) |
| **Firewall** | Stateless (JWT) |
