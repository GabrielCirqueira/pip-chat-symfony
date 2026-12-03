import { Box, HStack, SimpleGrid, Skeleton, SkeletonText, VStack } from '@chakra-ui/react'

const QUANTIDADE_CARDS = [1, 2, 3, 4, 5, 6]

export function EsqueletoGradeChats() {
  return (
    <SimpleGrid columns={{ base: 1, sm: 2, xl: 3 }} gap="4">
      {QUANTIDADE_CARDS.map((item) => (
        <Box
          key={item}
          p="5"
          rounded="2xl"
          borderWidth="1px"
          borderColor="border.muted"
          bg="bg.panel"
        >
          <VStack align="stretch" gap="4">
            <HStack gap="3">
              <Skeleton boxSize="10" rounded="xl" />
              <Skeleton h="5" flex="1" rounded="md" />
            </HStack>
            <SkeletonText noOfLines={2} gap="2" />
            <HStack justify="space-between" pt="1">
              <Skeleton h="3.5" w="16" rounded="md" />
              <Skeleton h="3.5" w="20" rounded="md" />
            </HStack>
          </VStack>
        </Box>
      ))}
    </SimpleGrid>
  )
}

