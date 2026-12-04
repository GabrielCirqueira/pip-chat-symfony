import { Box, Checkbox, Code, Heading, Link, List, Separator, Table, Text } from '@chakra-ui/react'
import { memo } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'

export interface ConteudoMarkdownProps {
  conteudo: string
  aoAlternarChecklist?: (indice: number) => void
}

const PLUGINS_REMARK = [remarkGfm, remarkBreaks]

function urlSegura(href: string | undefined): string | null {
  if (!href) return null
  const limpa = href.trim()
  if (limpa.startsWith('/') || limpa.startsWith('#')) {
    return limpa
  }
  try {
    const parsed = new URL(limpa)
    if (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    ) {
      return limpa
    }
    return null
  } catch {
    return null
  }
}

const COMPONENTES_MARKDOWN: Components = {
  p: ({ children }) => (
    <Text fontSize="sm" color="fg" lineHeight="1.65" wordBreak="break-word" _notLast={{ mb: '2' }}>
      {children}
    </Text>
  ),
  strong: ({ children }) => (
    <Text as="strong" fontWeight="bold" color="fg">
      {children}
    </Text>
  ),
  em: ({ children }) => (
    <Text as="em" fontStyle="italic">
      {children}
    </Text>
  ),
  del: ({ children }) => (
    <Text as="del" textDecoration="line-through" color="fg.muted">
      {children}
    </Text>
  ),
  h1: ({ children }) => (
    <Heading as="h1" size="lg" mt="2" mb="1.5" fontFamily="heading" color="fg">
      {children}
    </Heading>
  ),
  h2: ({ children }) => (
    <Heading as="h2" size="md" mt="2" mb="1.5" fontFamily="heading" color="fg">
      {children}
    </Heading>
  ),
  h3: ({ children }) => (
    <Heading as="h3" size="sm" mt="1.5" mb="1" fontFamily="heading" color="fg">
      {children}
    </Heading>
  ),
  h4: ({ children }) => (
    <Heading as="h4" size="xs" mt="1.5" mb="1" fontFamily="heading" color="fg">
      {children}
    </Heading>
  ),
  h5: ({ children }) => (
    <Heading as="h5" size="xs" mt="1.5" mb="1" fontFamily="heading" color="fg">
      {children}
    </Heading>
  ),
  h6: ({ children }) => (
    <Heading as="h6" size="xs" mt="1.5" mb="1" fontFamily="heading" color="fg.muted">
      {children}
    </Heading>
  ),
  a: ({ href, children }) => {
    const destino = urlSegura(href)
    if (!destino) {
      return <Text as="span">{children}</Text>
    }

    return (
      <Link
        href={destino}
        target="_blank"
        rel="noopener noreferrer"
        color="brand.fg"
        textDecoration="underline"
        wordBreak="break-all"
        _hover={{ opacity: 0.85 }}
      >
        {children}
      </Link>
    )
  },
  ul: ({ className, children }) => {
    const isListaTarefas = Boolean(className?.includes('contains-task-list'))
    return (
      <List.Root
        listStyleType={isListaTarefas ? 'none' : 'disc'}
        ps={isListaTarefas ? '0' : '5'}
        my="1.5"
        gap="1"
        fontSize="sm"
        color="fg"
      >
        {children}
      </List.Root>
    )
  },
  ol: ({ children }) => (
    <List.Root as="ol" listStyleType="decimal" ps="5" my="1.5" gap="1" fontSize="sm" color="fg">
      {children}
    </List.Root>
  ),
  li: ({ className, children }) => {
    const isItemTarefa = Boolean(className?.includes('task-list-item'))
    return (
      <List.Item
        lineHeight="1.6"
        listStyleType={isItemTarefa ? 'none' : undefined}
        display={isItemTarefa ? 'flex' : undefined}
        alignItems={isItemTarefa ? 'flex-start' : undefined}
        gap={isItemTarefa ? '2' : undefined}
      >
        {children}
      </List.Item>
    )
  },
  blockquote: ({ children }) => (
    <Box
      as="blockquote"
      my="2"
      ps="3"
      pe="2"
      py="1"
      borderStartWidth="3px"
      borderColor="brand.solid"
      bg="bg.subtle"
      roundedEnd="md"
      color="fg.muted"
    >
      {children}
    </Box>
  ),
  code: ({ children }) => (
    <Code fontSize="xs" px="1.5" py="0.5" rounded="md" bg="bg.muted" color="fg">
      {children}
    </Code>
  ),
  pre: ({ children }) => (
    <Box
      as="pre"
      my="2"
      p="3"
      rounded="xl"
      bg="bg.subtle"
      borderWidth="1px"
      borderColor="border.muted"
      overflowX="auto"
      fontSize="xs"
      fontFamily="mono"
      css={{
        '& code': {
          background: 'transparent',
          padding: 0,
          display: 'block',
          whiteSpace: 'pre',
          borderRadius: 0,
        },
      }}
    >
      {children}
    </Box>
  ),
  hr: () => <Separator my="3" borderColor="border" />,
  table: ({ children }) => (
    <Box overflowX="auto" my="2" rounded="lg" borderWidth="1px" borderColor="border.muted">
      <Table.Root size="sm">{children}</Table.Root>
    </Box>
  ),
  thead: ({ children }) => <Table.Header bg="bg.subtle">{children}</Table.Header>,
  tbody: ({ children }) => <Table.Body>{children}</Table.Body>,
  tr: ({ children }) => <Table.Row>{children}</Table.Row>,
  th: ({ children }) => (
    <Table.ColumnHeader fontSize="xs" color="fg" fontWeight="semibold">
      {children}
    </Table.ColumnHeader>
  ),
  td: ({ children }) => (
    <Table.Cell fontSize="xs" color="fg">
      {children}
    </Table.Cell>
  ),
  input: ({ type, checked }) => {
    if (type !== 'checkbox') return null
    return (
      <Checkbox.Root
        checked={Boolean(checked)}
        readOnly
        size="sm"
        colorPalette="brand"
        mt="0.5"
        flexShrink={0}
      >
        <Checkbox.HiddenInput />
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Root>
    )
  },
}

export const ConteudoMarkdown = memo(function ConteudoMarkdown({
  conteudo,
  aoAlternarChecklist,
}: ConteudoMarkdownProps) {
  let indiceChecklist = 0

  const componentes: Components = aoAlternarChecklist
    ? {
        ...COMPONENTES_MARKDOWN,
        input: ({ type, checked }) => {
          if (type !== 'checkbox') return null
          const indiceItem = indiceChecklist
          indiceChecklist += 1

          return (
            <Checkbox.Root
              checked={Boolean(checked)}
              onCheckedChange={() => aoAlternarChecklist(indiceItem)}
              size="sm"
              colorPalette="brand"
              cursor="pointer"
              mt="0.5"
              flexShrink={0}
              aria-label={`Marcar ou desmarcar item ${indiceItem + 1} do checklist`}
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
            </Checkbox.Root>
          )
        },
      }
    : COMPONENTES_MARKDOWN

  return (
    <Box>
      <ReactMarkdown remarkPlugins={PLUGINS_REMARK} components={componentes}>
        {conteudo}
      </ReactMarkdown>
    </Box>
  )
})
