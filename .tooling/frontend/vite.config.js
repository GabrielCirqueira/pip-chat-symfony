import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import symfonyPlugin from 'vite-plugin-symfony'
import tsconfigPaths from 'vite-tsconfig-paths'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const GRUPOS_DEPENDENCIAS = {
  react: ['react', 'react-dom', 'react-router', 'react-router-dom', 'scheduler'],
  chakra: [
    '@chakra-ui',
    '@ark-ui',
    '@zag-js',
    '@emotion',
    '@floating-ui',
    '@internationalized',
    '@pandacss',
    '@swc',
    'proxy-compare',
    'proxy-memoize',
  ],
  dados: ['@tanstack', 'axios', 'zustand'],
}

function nomeDoPacote(id) {
  const [primeiro, segundo] = id.split('node_modules/').pop().split('/')
  return primeiro.startsWith('@') ? [primeiro, `${primeiro}/${segundo}`] : [primeiro]
}

/**
 * Separa as dependências estáveis em chunks próprios: mudam pouco entre deploys,
 * então o navegador mantém o cache delas quando só o código do app muda.
 */
function separarDependencias(id) {
  if (!id.includes('node_modules/')) return undefined
  const nomes = nomeDoPacote(id)
  const grupo = Object.entries(GRUPOS_DEPENDENCIAS).find(([, pacotes]) =>
    nomes.some((nome) => pacotes.includes(nome))
  )
  return grupo?.[0]
}

const frontendPort = Number.parseInt(process.env.FRONTEND_PORT ?? '', 10) || 5173

export default defineConfig((config) => ({
  plugins: [
    react(),
    symfonyPlugin(),
    tsconfigPaths({
      projects: [path.resolve(__dirname, '..', '..', 'tsconfig.json')],
    }),
  ],
  build: {
    rollupOptions: {
      input: {
        app: './web/main.tsx',
      },
      output: {
        manualChunks: separarDependencias,
      },
    },
    sourcemap: config.mode === 'development',
  },
  server: {
    cors: true,
    host: true,
    hmr: {
      host: 'localhost',
      port: frontendPort,
    },
    port: frontendPort,
  },
}))
