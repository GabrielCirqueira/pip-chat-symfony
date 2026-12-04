import { defineConfig } from '@chakra-ui/react'

export const configMovimento = defineConfig({
  globalCss: {
    '*, *::before, *::after': {
      _motionReduce: {
        animationDuration: '0.01ms !important',
        animationIterationCount: '1 !important',
        transitionDuration: '0.01ms !important',
        scrollBehavior: 'auto !important',
      },
    },
  },
  theme: {
    keyframes: {
      'entrada-suave': {
        from: { opacity: 0, transform: 'translateY(8px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
      },
      'entrada-pagina': {
        from: { opacity: 0, transform: 'translateY(4px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
      },
      flutuar: {
        '0%, 100%': { transform: 'translateY(0)' },
        '50%': { transform: 'translateY(-4px)' },
      },
    },
    animationStyles: {
      'entrada-secao': {
        value: {
          animationName: 'entrada-suave',
          animationDuration: '320ms',
          animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          animationFillMode: 'both',
        },
      },
      'entrada-pagina': {
        value: {
          animationName: 'entrada-pagina',
          animationDuration: '220ms',
          animationTimingFunction: 'ease-out',
          animationFillMode: 'both',
        },
      },
      flutuar: {
        value: {
          animationName: 'flutuar',
          animationDuration: '4s',
          animationTimingFunction: 'ease-in-out',
          animationIterationCount: 'infinite',
        },
      },
    },
  },
})

const ATRASO_MAXIMO_ENTRADA_MS = 240
const PASSO_ATRASO_ENTRADA_MS = 40

/**
 * Atraso de entrada em cascata para o item `indice` de uma lista, limitado para listas longas.
 */
export function atrasoEntradaEmCascata(indice: number): string {
  return `${Math.min(indice * PASSO_ATRASO_ENTRADA_MS, ATRASO_MAXIMO_ENTRADA_MS)}ms`
}
