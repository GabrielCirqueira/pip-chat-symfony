/**
 * Gera o nome padrão do arquivo de backup no formato `pipchat-backup-AAAA-MM-DD.json`.
 */
export function gerarNomeArquivoBackup(data: Date = new Date()): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `pipchat-backup-${ano}-${mes}-${dia}.json`
}

/**
 * Dispara o download de um objeto serializado em JSON no navegador.
 */
export function baixarJsonComoArquivo(dados: unknown, nomeArquivo: string): void {
  const conteudo = JSON.stringify(dados, null, 2)
  const blob = new Blob([conteudo], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const ancora = document.createElement('a')
  ancora.href = url
  ancora.download = nomeArquivo
  document.body.appendChild(ancora)
  ancora.click()
  ancora.remove()

  URL.revokeObjectURL(url)
}
