# Frontend (web/)

Este documento explica a estrutura e o fluxo do frontend React que vive em `web/`.

> Versão enxuta — prioriza o mínimo necessário pra rodar bem, com uma trilha clara do que adicionar depois e em que ordem, em vez de instalar tudo de uma vez.

## Tecnologias

### Núcleo (sempre instalado)

| Tecnologia | Papel |
| :--- | :--- |
| **React 19** + **TypeScript 5.9** | UI reativa, modo strict |
| **Vite 7** | Build tool e dev server com HMR ultra-rápido |
| **Chakra UI v3** (`@chakra-ui/react`) | Layout, tema, componentes e estilo |
| **React Router 7** | Roteamento via `createBrowserRouter` + lazy loading |
| **TanStack Query 5** | Estado do servidor, cache e invalidação |
| **Zustand 5** | Estado global — só para o que não vem da API (auth, UI global) |
| **Zod 4** | Validação de respostas da API e de formulários críticos |
| **Axios** | HTTP client centralizado com interceptores JWT |
| **Recharts** | Gráficos SVG reativos (dashboards, totais por categoria/origem) |
| **Biome 1.9** | Linter, formatter e organizador de imports |

> **Regra de Zustand**: não criar store por feature "por precaução". Começar com estado local/Context e migrar pra Zustand só quando sentir dor real de estado espalhado.
>
> **Regra de animação**: props do Chakra (`_hover`, `transition`). `motion`/`AnimatePresence` do Framer Motion (módulo `ui-extra`) só entra quando há montagem/desmontagem condicional.

### Módulo `ui-extra` (opt-in — ative no setup.sh)

| Tecnologia | Papel |
| :--- | :--- |
| **Framer Motion** | Animações declarativas com `AnimatePresence` |

## Estrutura de Diretórios

```
web/
├── main.tsx              Entry point — ChakraProvider, ThemeProvider, Toaster
├── App.tsx               Router raiz (createBrowserRouter)
├── config/theme/theme.ts Sistema Chakra (paleta brand, gerado)
│   ├── movimento.ts      Keyframes, animationStyles e reduced-motion (`configMovimento`)
│   └── acessibilidade.ts Alvos de toque de 44 px em `pointer: coarse` (`configAcessibilidade`)
├── config/api.ts         Instância Axios centralizada com interceptores JWT
├── features/
│   ├── auth/             Login, ModalAuth, hooks e types de autenticação
│   ├── busca/            Busca em chats e mensagens (`/app/busca`)
│   ├── cadastro/         Página de cadastro
│   ├── chats/            Início (`/app`), TelaChat (`/app/chats/:uuid`), types, api, schemas, hooks e components
│   ├── configuracoes/    Abas Perfil, Aparência, Dados e Conta (`/app/configuracoes?aba=…`)
│   ├── home/             Landing pública do PipChat
│   ├── importacao/       Importação de backups com prévia e progresso em lotes (`/app/importacao`)
│   ├── onboarding/       Quadro de boas-vindas do primeiro acesso (passos, chat de exemplo)
│   └── not-found/        Página 404
├── layouts/
│   ├── MainLayout.tsx    Casca pública: Header + Outlet + Footer
│   ├── AppLayout.tsx     Casca autenticada: SidebarApp (Drawer no celular) + HeaderApp + Outlet
│   ├── SidebarApp.tsx    Navegação do app (Nova nota, Início, Busca, Fixados, Recentes, Configurações)
│   ├── HeaderApp.tsx     Topo da área logada (menu mobile, tema, usuário e sair)
│   ├── Header.tsx        Navbar pública (tema, auth)
│   ├── Footer.tsx        Rodapé público
│   ├── AuthLayout.tsx    Layout centrado para Login/Cadastro
│   └── AppContainer.tsx  Container responsivo de conteúdo
├── routes/               RotaProtegida.tsx
├── shared/
│   ├── ui/toaster.tsx    toaster.create + toast.success / toast.danger / toast.desfazer
│   ├── ui/chart.tsx      wrappers Recharts
│   ├── hooks/            useDebounce, useMountEffect, useMediaQuery, useFiltrosUrl, useRolagemHistorico, useRascunhoLocal, useSEO
│   ├── components/       ErrorBoundary, DialogOuDrawer, estado/ (EstadoErroRede, EstadoVazio)
│   └── utils/            lazyWithRetry, corDoChat, extrairMensagemErroApi, errosPorCampo, resumirMarkdown, formatadores
└── stores/useAuthStore.ts Estado de autenticação (Zustand + localStorage)
```

> `web/test/`, `e2e/` e `.storybook/` só passam a existir quando a ferramenta correspondente for adicionada — ver Apêndice.

## Tema (`web/config/theme/theme.ts`)

O arquivo é gerado por `bash scripts/gerar-paleta-brand.sh` e não deve ser editado à mão. A paleta se chama `pip_chart`; a cor brand atual é o violeta `#8b5cf6`, com âncora no degrau 500.

### Regra de uso de cores

1. **Zero hex fora de `theme.ts`.** Nenhum `#rrggbb` em componente, Twig ou CSS.
2. **Semânticos primeiro:** `bg`, `bg.subtle`, `bg.muted`, `bg.panel`, `fg`, `fg.muted`, `fg.subtle`, `border`, `border.muted`.
3. **Paleta só quando o significado é da escala:** `pip_chart.grey.700`, `pip_chart.brand.500`.
4. **Cores de chat** via `corDoChat` (`@/shared/utils`), nunca montando `chat.*` na mão.
5. `colorPalette` só com escalas da paleta (`brand`, `green`, `red`, `orange`…).

O tema claro/escuro é aplicado pela classe `dark` no `<html>`. A preferência fica em `localStorage.theme` com três valores: `light`, `dark` ou `system` (padrão). Em `system`, o `ThemeProvider` acompanha `prefers-color-scheme` ao vivo via `useMediaQuery`. `useTheme()` expõe `theme` (o tema efetivo), `preferencia`, `definirPreferencia` e `toggleTheme`. Um script em `templates/base.html.twig` aplica a classe antes do React montar para evitar flash.

## Primitivos (`@chakra-ui/react`)

> **Regra obrigatória:** nunca usar `<div>`, `<p>`, `<h1>`–`<h6>`, `<span>` nem `className`. Sempre o componente Chakra.

```tsx
import { Box, Button, Container, Field, Heading, HStack, Input, SimpleGrid, Text, VStack } from '@chakra-ui/react'
import { toast } from '@/shared/ui/toaster'
```

| Precisa de | Use |
| :--- | :--- |
| Caixa | `Box` |
| Lado a lado | `HStack` |
| Empilhado | `VStack` / `Stack` |
| Flex | `Flex` |
| Colunas | `SimpleGrid` |
| Largura máxima | `Container maxW="6xl"` |
| Parágrafo | `Text` |
| Título | `Heading` |

Tags de estrutura (`<section>`, `<header>`, `<nav>`, `<main>`) só com valor semântico — preferir `Box as="section"`. Overlay: `Dialog` / `Drawer`.

```tsx
<HStack justify="space-between">...</HStack>
<VStack gap="4">...</VStack>
<Container maxW="6xl" py="12">...</Container>
<Box rounded="xl" borderWidth="1px" p="4">...</Box>
<SimpleGrid columns={3} gap="6">...</SimpleGrid>
<Text fontSize="sm" color="fg.muted">Parágrafo</Text>
<Heading as="h1" size="4xl">Título</Heading>
<Text as="span" color="brand.fg">Inline</Text>

<Field.Root invalid={!!erro}>
  <Field.Label>Usuário</Field.Label>
  <Input value={valor} onChange={(e) => setValor(e.target.value)} />
  <Field.ErrorText>{erro}</Field.ErrorText>
</Field.Root>

<Button colorPalette="brand" loading={pendente} width="full">Salvar</Button>
toast.success('Salvo.')
```

`ChakraProvider` usa `theme` de `web/config/theme/theme.ts`.

## Roteamento (`web/App.tsx`)

```tsx
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/">
      <Route element={<MainLayout />}>
        <Route index lazy={() => lazyWithRetry(() => import('@/features/home/Home'))} />
        <Route path="login" lazy={() => lazyWithRetry(() => import('@/features/auth/Login'))} />
        <Route path="cadastro" lazy={() => lazyWithRetry(() => import('@/features/cadastro/Cadastro'))} />
        <Route path="*" lazy={() => lazyWithRetry(() => import('@/features/not-found/NotFound'))} />
      </Route>
      <Route path="app" element={<RotaProtegida />}>
        <Route element={<AppLayout />}>
          <Route index lazy={() => lazyWithRetry(() => import('@/features/chats/InicioChats'))} />
          <Route path="chats/:uuid" lazy={() => lazyWithRetry(() => import('@/features/chats/TelaChat'))} />
          <Route path="busca" lazy={() => lazyWithRetry(() => import('@/features/busca/Busca'))} />
          <Route path="configuracoes" lazy={() => lazyWithRetry(() => import('@/features/configuracoes/Configuracoes'))} />
          <Route path="importacao" lazy={() => lazyWithRetry(() => import('@/features/importacao/Importacao'))} />
          <Route path="*" lazy={() => lazyWithRetry(() => import('@/features/not-found/NotFound'))} />
        </Route>
      </Route>
    </Route>
  )
)
```

Todas as rotas privadas sob `/app` usam `useSEO({ ..., noindex: true })`.

## Aliases de Importação

| Alias | Resolve para |
| :--- | :--- |
| `@/` | `web/` |

Exemplos: `@/features/chats/api`, `@/shared/hooks/useSEO`, `@/layouts`.
| `@stores` | `web/stores/` |
| `@config` | `web/config/` |
| `@routes` | `web/routes/` |

## Regras de Ouro

1. **Sem `useEffect` em pages/features**: use TanStack Query para dados, event handlers para ações, `useMemo` para derivações, `useMountEffect` para efeitos de montagem.
2. **Componentes atômicos**: lógica pesada vai para hooks no diretório `hooks/` da própria feature.
3. **Tipagem estrita**: sem `any`. Respostas de API validadas com schema Zod.
4. **Nunca editar `node_modules/@chakra-ui`**: customização via `createSystem` em `web/config/theme/theme.ts` e props (`colorPalette`, `variant`, `p`, `gap`).
5. **Sem tags HTML brutas**: `Box`/`HStack`/`VStack`/`SimpleGrid`/`Container`/`Text`/`Heading` de `@chakra-ui/react`.

## Execução e Build

```bash
npm run dev        # Dev server (ou make up-d no container)
npm run build      # Build de produção
npm run type-check # tsc --noEmit
npm run validate   # type-check + lint Biome
```

## Apêndice: quando adicionar cada peça opcional

| Ferramenta | Gatilho | Instalação |
| :--- | :--- | :--- |
| Vitest + RTL | Primeira lógica que dói quebrar | `npm i -D vitest @testing-library/react` |
| Motion (Framer) | Primeira necessidade real de `AnimatePresence` | módulo `ui-extra` no setup.sh |
| Husky + lint-staged | Time cresce além de 1 pessoa | já incluso no pip_chart |
| Playwright | Primeiro fluxo crítico de negócio | `npm i -D @playwright/test` |
| Storybook | Mais de uma pessoa nos mesmos componentes | `npm i -D storybook` |
