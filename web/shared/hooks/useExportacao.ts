import { exportarChat, exportarTodosDados } from '@/shared/api/exportacao'
import type { RespostaErro } from '@/shared/types'
import { toast } from '@/shared/ui/toaster'
import { baixarJsonComoArquivo, gerarNomeArquivoBackup } from '@/shared/utils'
import { useMutation } from '@tanstack/react-query'
import axios from 'axios'

function extrairErroExportacao(erro: unknown, padrao: string): string {
  if (axios.isAxiosError<RespostaErro>(erro) && erro.response?.data?.error) {
    return erro.response.data.error
  }
  return padrao
}

export function useExportarTudo() {
  return useMutation({
    mutationFn: () => exportarTodosDados(),
    onSuccess: (backup) => {
      baixarJsonComoArquivo(backup, gerarNomeArquivoBackup())
      toast.success('Backup exportado com sucesso.')
    },
    onError: (erro) => {
      toast.danger(extrairErroExportacao(erro, 'Não foi possível exportar o backup.'))
    },
  })
}

export function useExportarChat() {
  return useMutation({
    mutationFn: (uuid: string) => exportarChat(uuid),
    onSuccess: (backup) => {
      baixarJsonComoArquivo(backup, gerarNomeArquivoBackup())
      toast.success('Chat exportado com sucesso.')
    },
    onError: (erro) => {
      toast.danger(extrairErroExportacao(erro, 'Não foi possível exportar o chat.'))
    },
  })
}
