# Funcionalidade — Picture-in-Picture

O **Picture-in-Picture (PiP)** abre o chat atual numa janela flutuante real do sistema, usando a **Document Picture-in-Picture API** (Chrome/Edge 116+) em vez de um canvas estático — o conteúdo é texto selecionável e estilizado com o mesmo tema do app.

---

## Modelo e Regras

- **Hook:** `web/shared/hooks/usePictureInPicture.ts` — detecta suporte (`'documentPictureInPicture' in window`), `abrir(largura, altura)` chama `requestWindow()` e copia todos os atributos do `<html>` principal (incluindo o tema) para a janela nova, e `fechar()` encerra a janela. O fechamento pelo usuário é detectado pelo evento `pagehide`.
- **Renderização:** `web/shared/components/pip/JanelaPictureInPicture.tsx` faz `createPortal` do React para o `body` da janela e envolve o conteúdo num `CacheProvider` do `@emotion/cache` apontando para o `head` da janela — sem isso, os estilos do Chakra não existiriam nela.
- **Conteúdo:** `JanelaChat` mostra emoji, título, contagem e as 30 notas mais recentes com markdown e checklists clicáveis, atualizadas ao vivo pelo mesmo cache do TanStack Query. `JanelaMensagem` mostra uma nota sozinha, acompanha as edições e avisa se ela for excluída ou movida.
- **Tema ao vivo:** um `MutationObserver` no `<html>` principal copia a classe `dark` para a janela quando o tema muda.
- **Gatilhos:** botão `PictureInPicture2` no `CabecalhoChat` (chat inteiro) e em cada `ItemMensagem` (nota sozinha). Abrir o PiP conta como passo concluído no onboarding.

## Navegadores suportados e limitações

- **Document Picture-in-Picture:** Google Chrome 116+ e Microsoft Edge 116+ no desktop. A janela fica por cima de outros programas.
- **Fallback:** nos demais navegadores (Firefox, Safari), `usePictureInPicture` abre um `window.open` pequeno e redimensionável (`popup=yes,resizable=yes`) com o mesmo conteúdo. Se o pop-up for bloqueado, o retorno diferencia "sem suporte" de "pop-up bloqueado" e o usuário vê uma mensagem clara.
- **Fechamento:** a janela fecha sozinha ao trocar de chat, sair da tela ou fechar a aba (`pagehide`, `beforeunload` e limpeza por alvo).
- **Limitações:** a janela não tem barra de endereço nem devtools; no fallback, ela não fica acima de outros programas.

## ADR

A decisão de usar a Document Picture-in-Picture API com fallback está registrada na seção de ADRs de [`GUIA-GERAL.md`](../guias/GUIA-GERAL.md).
