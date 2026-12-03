import { Box, Center, HStack, Link, Text } from '@chakra-ui/react'
import { MessageCircle } from 'lucide-react'
import { memo } from 'react'
import { Link as RouterLink } from 'react-router-dom'

export const Footer = memo(function Footer() {
  return (
    <Box as="footer" borderTopWidth="1px" bg="catalist.grey.0">
      <HStack maxW="6xl" mx="auto" px="6" py="6" justify="space-between" wrap="wrap" gap="4">
        <Link asChild>
          <RouterLink to="/">
            <HStack>
              <Center boxSize="6" rounded="md" bg="catalist.brand.500" color="catalist.grey.0">
                <MessageCircle size={14} color="currentColor" strokeWidth={2.5} />
              </Center>
              <Text
                as="span"
                fontWeight="black"
                fontSize="xs"
                letterSpacing="tight"
                fontFamily="heading"
              >
                PipChat
              </Text>
            </HStack>
          </RouterLink>
        </Link>

        <Text fontSize="xs" color="catalist.grey.600">
          Conversas simples, organizadas do seu jeito.
        </Text>

        <Text fontSize="xs" color="catalist.grey.600">
          © {new Date().getFullYear()} PipChat
        </Text>
      </HStack>
    </Box>
  )
})
