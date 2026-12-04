import { defineConfig } from '@chakra-ui/react'

const ALVO_MINIMO_TOQUE = '44px !important'

const TELA_DE_TOQUE = '@media (pointer: coarse)'

const SELETOR_ALVOS_INTERATIVOS =
  'button, .chakra-button, [role="button"], [role="tab"], [role="menuitem"], [role="menuitemradio"], [role="option"]'

/**
 * Regras globais de acessibilidade.
 *
 * Em telas de toque, todo alvo interativo tem ao menos 44 × 44 px; no mouse, botões `xs` e `sm`
 * continuam compactos. O `!important` é necessário porque as receitas do Chakra ficam numa camada
 * de cascata acima do `globalCss` e definem `minW` nos `IconButton`.
 */
export const configAcessibilidade = defineConfig({
  globalCss: {
    html: {
      scrollPaddingTop: '4.5rem',
    },
    [SELETOR_ALVOS_INTERATIVOS]: {
      [TELA_DE_TOQUE]: {
        minHeight: ALVO_MINIMO_TOQUE,
        minWidth: ALVO_MINIMO_TOQUE,
      },
    },
    '[data-scope="checkbox"][data-part="root"]': {
      [TELA_DE_TOQUE]: {
        minHeight: ALVO_MINIMO_TOQUE,
      },
    },
  },
})
