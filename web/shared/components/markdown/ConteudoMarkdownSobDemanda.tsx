import { lazyWithRetry } from '@/shared/utils/lazyWithRetry'
import { Text } from '@chakra-ui/react'
import { Suspense, lazy } from 'react'
import type { ConteudoMarkdownProps } from './ConteudoMarkdown'

const ConteudoMarkdownCarregado = lazy(() =>
  lazyWithRetry(() => import('./ConteudoMarkdown')).then((modulo) => ({
    default: modulo.ConteudoMarkdown,
  }))
)

/**
 * Renderiza markdown carregando `react-markdown` + `remark` só quando a primeira mensagem aparece.
 * Enquanto o módulo chega, mostra o texto cru com as quebras de linha preservadas.
 */
export function ConteudoMarkdown(props: ConteudoMarkdownProps) {
  return (
    <Suspense
      fallback={
        <Text
          fontSize="sm"
          color="fg"
          lineHeight="1.65"
          whiteSpace="pre-wrap"
          wordBreak="break-word"
        >
          {props.conteudo}
        </Text>
      }
    >
      <ConteudoMarkdownCarregado {...props} />
    </Suspense>
  )
}
