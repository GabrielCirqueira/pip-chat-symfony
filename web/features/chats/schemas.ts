import { z } from 'zod'

export const esquemaFormularioChat = z.object({
  titulo: z
    .string()
    .trim()
    .min(1, 'Informe um título para o chat.')
    .max(255, 'O título deve ter no máximo 255 caracteres.'),
  cor: z.enum(['ardosia', 'azul', 'verde', 'amarelo', 'laranja', 'vermelho', 'rosa', 'roxo'], {
    message: 'Escolha uma cor válida.',
  }),
  emoji: z
    .string()
    .trim()
    .min(1, 'Escolha um emoji.')
    .max(32, 'O emoji deve ter no máximo 32 caracteres.'),
})

export type DadosFormularioChat = z.infer<typeof esquemaFormularioChat>
