import { EstadoVazio } from '@/shared/components/estado'
import { MessageCirclePlus, Plus } from 'lucide-react'

interface EstadoVazioChatsProps {
  aoCriar: () => void
}

export function EstadoVazioChats({ aoCriar }: EstadoVazioChatsProps) {
  return (
    <EstadoVazio
      icone={<MessageCirclePlus size={28} />}
      titulo="Crie seu primeiro chat"
      descricao="Separe ideias, tarefas e lembretes por assunto usando cores e emojis. Tudo em um só lugar."
      textoBotao="Criar primeiro chat"
      iconeBotao={<Plus size={16} />}
      aoClicar={aoCriar}
    />
  )
}
