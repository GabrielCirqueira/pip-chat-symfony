import { DialogOuDrawer } from '@/shared/components/responsive'
import { corDoChat } from '@/shared/utils'
import { Center, HStack, Spinner, Text, VStack } from '@chakra-ui/react'
import { MessageSquare, MessageSquareOff } from 'lucide-react'
import { useChats } from '../hooks'

interface DialogoMoverMensagemProps {
  chatAtualUuid: string
  movendo: boolean
  aoFechar: () => void
  aoSelecionarDestino: (chatUuid: string) => void
}

export function DialogoMoverMensagem({
  chatAtualUuid,
  movendo,
  aoFechar,
  aoSelecionarDestino,
}: DialogoMoverMensagemProps) {
  const { data: resposta, isLoading } = useChats({ porPagina: 100, ordenacao: 'alfabetica' })

  const chatsDestino = (resposta?.data ?? []).filter(
    (chat) => !chat.arquivado && chat.uuid !== chatAtualUuid
  )

  return (
    <DialogOuDrawer
      aberto
      aoFechar={aoFechar}
      titulo="Mover mensagem para"
      descricao="Escolha o chat que receberá esta nota."
    >
      <VStack align="stretch" gap="2" maxH="80" overflowY="auto">
        {isLoading && (
          <Center py="6">
            <HStack gap="2" color="fg.muted" fontSize="sm">
              <Spinner size="sm" />
              <Text as="span">Carregando chats...</Text>
            </HStack>
          </Center>
        )}

        {!isLoading && chatsDestino.length === 0 && (
          <Center py="6">
            <VStack gap="2" color="fg.muted" textAlign="center">
              <MessageSquareOff size={22} />
              <Text fontSize="sm">Nenhum outro chat disponível para mover esta nota.</Text>
            </VStack>
          </Center>
        )}

        {!isLoading &&
          chatsDestino.map((chat) => {
            const tokens = corDoChat(chat.cor)

            return (
              <HStack
                key={chat.uuid}
                gap="3"
                px="3"
                py="2.5"
                rounded="lg"
                borderWidth="1px"
                borderColor="border.muted"
                cursor="pointer"
                transition="all 0.15s ease"
                _hover={{ borderColor: tokens.borda, bg: 'bg.subtle' }}
                opacity={movendo ? 0.6 : 1}
                pointerEvents={movendo ? 'none' : 'auto'}
                onClick={() => aoSelecionarDestino(chat.uuid)}
              >
                <Center
                  boxSize="9"
                  rounded="lg"
                  bg={tokens.escuro}
                  borderWidth="1px"
                  borderColor={tokens.borda}
                  fontSize="lg"
                  flexShrink={0}
                >
                  <Text as="span" aria-hidden="true">
                    {chat.emoji}
                  </Text>
                </Center>
                <VStack align="start" gap="0" minW="0" flex="1">
                  <Text fontSize="sm" fontWeight="medium" truncate w="full">
                    {chat.titulo}
                  </Text>
                  <Text fontSize="xs" color="fg.subtle" truncate w="full">
                    {chat.totalMensagens} notas
                  </Text>
                </VStack>
                <MessageSquare size={14} color="fg.subtle" aria-hidden="true" />
              </HStack>
            )
          })}
      </VStack>
    </DialogOuDrawer>
  )
}
