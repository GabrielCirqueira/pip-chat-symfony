import { Box, Center, HStack, Link, Text, VStack } from '@chakra-ui/react'
import { MessageCircle } from 'lucide-react'
import { Outlet, Link as RouterLink } from 'react-router-dom'

export function AuthLayout() {
  return (
    <VStack minH="100dvh" align="center" justify="center" px="4" py="12" gap="0">
      <Link asChild mb="8">
        <RouterLink to="/">
          <HStack>
            <Center boxSize="8" rounded="xl" bg="brand.solid" color="brand.contrast" boxShadow="md">
              <MessageCircle size={16} color="currentColor" strokeWidth={2.5} />
            </Center>
            <Text as="span" fontWeight="bold" fontSize="xl" fontFamily="heading">
              PipChat
            </Text>
          </HStack>
        </RouterLink>
      </Link>

      <Box w="full" maxW="sm">
        <Outlet />
      </Box>
    </VStack>
  )
}
