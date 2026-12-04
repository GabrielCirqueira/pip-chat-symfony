# Funcionalidade — Picture-in-Picture

O **Picture-in-Picture (PiP)** abre o chat atual numa janela flutuante real do sistema, usando a **Document Picture-in-Picture API** (Chrome/Edge 116+) em vez de um canvas estático — o conteúdo é texto selecionável e estilizado com o mesmo tema do app.

---

## Modelo e Regras

- **Hook:** `web/shared/hooks/usePictureInPicture.ts` — detecta suporte (`'documentPictureInPicture' in window`), `abrir(largura, altura)` chama `requestWindow()` e copia todos os atributos do `<html>` principal (incluindo o tema) para a janela nova, e `fechar()` encerra a janela. O fechamento pelo usuário é detectado pelo evento `pagehide`.
- **Renderização:** `web/shared/components/pip/JanelaPictureInPicture.tsx` faz `createPortal` do React para o `body` da janela e envolve o conteúdo num `CacheProvider` do `@emotion/cache` apontando para o `head` da janela — sem isso, os estilos do Chakra não existiriam nela.
- **Conteúdo:** `web/features/chats/components/JanelaChat.tsx` mostra emoji, título, contagem e até 30 notas (texto puro, com selo de fixada), com botão de fechar.
- **Gatilho:** botão `PictureInPicture2` no `CabecalhoChat`, renderizado apenas quando `usePictureInPicture().suportado` é `true`.

## Navegadores suportados e limitações

- **Suportado:** Google Chrome 116+, Microsoft Edge 116+ (desktop).
- **Não suportado:** Firefox, Safari e versões anteriores — o botão simplesmente não aparece (sem erro para o usuário).
- **Limitações:** a janela PiP não tem barra de endereço nem devtools; o conteúdo é estático (atualização ao vivo é do tópico 51); a janela é fechada se o usuário sair do chat (tópico 51).
- **Fallback:** `window.open` pequeno nos navegadores sem a API é do tópico 51.

## ADR

A decisão de usar a Document Picture-in-Picture API com fallback está registrada na seção de ADRs de [`GUIA-GERAL.md`](../guias/GUIA-GERAL.md).
