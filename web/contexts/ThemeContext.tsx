import { useMediaQuery, useMountEffect, useUpdateEffect } from '@/shared/hooks'
import type * as React from 'react'
import { createContext, useContext, useState } from 'react'

export type Theme = 'light' | 'dark'
export type PreferenciaTema = Theme | 'system'

type ThemeContextType = {
  theme: Theme
  preferencia: PreferenciaTema
  definirPreferencia: (preferencia: PreferenciaTema) => void
  toggleTheme: () => void
}

const CHAVE_TEMA = 'theme'
const CONSULTA_TEMA_ESCURO = '(prefers-color-scheme: dark)'

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

function preferenciaInicial(): PreferenciaTema {
  const salvo = localStorage.getItem(CHAVE_TEMA)
  if (salvo === 'light' || salvo === 'dark' || salvo === 'system') return salvo
  return 'system'
}

function aplicarTema(theme: Theme, preferencia: PreferenciaTema) {
  const root = window.document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(theme)
  localStorage.setItem(CHAVE_TEMA, preferencia)
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preferencia, setPreferencia] = useState<PreferenciaTema>(preferenciaInicial)
  const sistemaEscuro = useMediaQuery(CONSULTA_TEMA_ESCURO)
  const temaDoSistema: Theme = sistemaEscuro ? 'dark' : 'light'
  const theme: Theme = preferencia === 'system' ? temaDoSistema : preferencia

  useMountEffect(() => {
    aplicarTema(theme, preferencia)
  })

  useUpdateEffect(() => {
    aplicarTema(theme, preferencia)
  }, [theme, preferencia])

  const toggleTheme = () => {
    setPreferencia(theme === 'light' ? 'dark' : 'light')
  }

  return (
    <ThemeContext.Provider
      value={{ theme, preferencia, definirPreferencia: setPreferencia, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
