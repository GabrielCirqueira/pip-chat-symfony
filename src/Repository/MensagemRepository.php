<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Chat;
use App\Entity\Mensagem;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\ORM\Tools\Pagination\Paginator;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<Mensagem>
 */
class MensagemRepository extends ServiceEntityRepository
{
    private const LIMITE_PADRAO = 30;
    private const TAMANHO_BLOCO_EXPORTACAO = 200;
    private const TAMANHO_BLOCO_EXPORTACAO_LOTE = 1000;
    private const LIMITE_TERMOS_BUSCA = 5;
    private const CARACTERE_ESCAPE_LIKE = '|';
    private const CURINGAS_LIKE = ['%', '_'];

    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Mensagem::class);
    }

    public function buscarPorUuid(Uuid $uuid): ?Mensagem
    {
        return $this->findOneBy(['uuid' => $uuid]);
    }

    public function existePorChatEIdOrigem(Chat $chat, string $idOrigem): bool
    {
        return null !== $this->findOneBy(['chat' => $chat, 'idOrigem' => $idOrigem]);
    }

    /**
     * @param list<string> $idsOrigem
     *
     * @return array<string, true>
     */
    public function buscarIdsOrigemExistentesPorChat(Chat $chat, array $idsOrigem): array
    {
        $chatUuid = $chat->uuid();

        if (null === $chatUuid || [] === $idsOrigem) {
            return [];
        }

        /** @var list<array{idOrigem: string}> $linhas */
        $linhas = $this->createQueryBuilder('m')
            ->select('m.idOrigem AS idOrigem')
            ->andWhere('m.chat = :chatUuid')
            ->andWhere('m.idOrigem IN (:idsOrigem)')
            ->setParameter('chatUuid', $chatUuid, UuidType::NAME)
            ->setParameter('idsOrigem', $idsOrigem)
            ->getQuery()
            ->getArrayResult();

        $mapa = [];
        foreach ($linhas as $linha) {
            $mapa[$linha['idOrigem']] = true;
        }

        return $mapa;
    }

    /**
     * @param list<Chat> $chats
     *
     * @return array<string, int>
     */
    public function contarPorChats(array $chats): array
    {
        $chatUuidsBinarios = $this->extrairUuidsBinarios($chats);

        if ([] === $chatUuidsBinarios) {
            return [];
        }

        /** @var list<array{chatUuid: Uuid, total: int|string}> $linhas */
        $linhas = $this->createQueryBuilder('m')
            ->select('c.uuid AS chatUuid', 'COUNT(m.uuid) AS total')
            ->join('m.chat', 'c')
            ->andWhere('c.uuid IN (:chatUuids)')
            ->setParameter('chatUuids', $chatUuidsBinarios, ArrayParameterType::BINARY)
            ->groupBy('c.uuid')
            ->getQuery()
            ->getResult();

        $totais = [];
        foreach ($linhas as $linha) {
            $totais[(string) $linha['chatUuid']] = (int) $linha['total'];
        }

        return $totais;
    }

    /**
     * @return array{itens: list<Mensagem>, total: int}
     */
    public function buscarGlobal(
        Usuario $dono,
        string $consulta,
        ?string $etiqueta,
        ?Chat $chat,
        ?bool $fixadas,
        ?\DateTimeImmutable $de,
        ?\DateTimeImmutable $ate,
        int $pagina,
        int $porPagina,
    ): array {
        $qb = $this->createQueryBuilder('m')
            ->innerJoin('m.chat', 'c')
            ->addSelect('c')
            ->andWhere('c.dono = :dono')
            ->setParameter('dono', $dono)
            ->orderBy('m.criadoEm', 'DESC')
            ->addOrderBy('m.uuid', 'DESC')
            ->setFirstResult(max(0, ($pagina - 1) * $porPagina))
            ->setMaxResults($porPagina);

        if (null !== $chat) {
            $qb->andWhere('m.chat = :chat')
                ->setParameter('chat', $chat->uuid(), UuidType::NAME);
        }

        if (null !== $etiqueta) {
            $qb->innerJoin('m.etiquetas', 'et')
                ->andWhere('et.nome = :etiqueta')
                ->setParameter('etiqueta', $etiqueta);
        }

        foreach ($this->extrairTermos($consulta) as $indice => $termo) {
            $alias = sprintf('termo%d', $indice);

            $qb->andWhere(sprintf('m.conteudo LIKE :%s ESCAPE \'%s\'', $alias, self::CARACTERE_ESCAPE_LIKE))
                ->setParameter($alias, sprintf('%%%s%%', $this->escaparCuringas($termo)));
        }

        if (null !== $fixadas) {
            $qb->andWhere('m.fixada = :fixadas')
                ->setParameter('fixadas', $fixadas);
        }

        if (null !== $de) {
            $qb->andWhere('m.criadoEm >= :de')
                ->setParameter('de', $de);
        }

        if (null !== $ate) {
            $qb->andWhere('m.criadoEm <= :ate')
                ->setParameter('ate', $ate);
        }

        $paginator = new Paginator($qb->getQuery());

        /** @var list<Mensagem> $mensagens */
        $mensagens = iterator_to_array($paginator->getIterator(), false);
        $this->hidratarEtiquetas($mensagens);

        return [
            'itens' => $mensagens,
            'total' => count($paginator),
        ];
    }

    /**
     * @param list<Chat> $chats
     *
     * @return array<string, Mensagem>
     */
    public function buscarUltimaPorChats(array $chats): array
    {
        $chatUuidsBinarios = $this->extrairUuidsBinarios($chats);

        if ([] === $chatUuidsBinarios) {
            return [];
        }

        $subquery = $this->getEntityManager()->createQueryBuilder()
            ->select('m2.uuid')
            ->from(Mensagem::class, 'm2')
            ->where('m2.chat = m.chat')
            ->andWhere('(m2.criadoEm > m.criadoEm OR (m2.criadoEm = m.criadoEm AND m2.uuid > m.uuid))')
            ->getDQL();

        /** @var list<Mensagem> $mensagens */
        $mensagens = $this->createQueryBuilder('m')
            ->join('m.chat', 'c')
            ->andWhere('c.uuid IN (:chatUuids)')
            ->andWhere(sprintf('NOT EXISTS (%s)', $subquery))
            ->setParameter('chatUuids', $chatUuidsBinarios, ArrayParameterType::BINARY)
            ->getQuery()
            ->getResult();

        $ultimas = [];
        foreach ($mensagens as $mensagem) {
            $chatUuid = $mensagem->chat()->uuid();
            if (null !== $chatUuid) {
                $ultimas[(string) $chatUuid] = $mensagem;
            }
        }

        return $ultimas;
    }

    /**
     * @return list<Mensagem>
     */
    public function listarPorChat(Chat $chat, ?Uuid $antesDe = null, int $limite = self::LIMITE_PADRAO): array
    {
        $qb = $this->createQueryBuilder('m')
            ->andWhere('m.chat = :chat')
            ->setParameter('chat', $chat->uuid(), UuidType::NAME)
            ->orderBy('m.criadoEm', 'DESC')
            ->addOrderBy('m.uuid', 'DESC')
            ->setMaxResults($limite);

        if (null !== $antesDe) {
            $mensagemCursor = $this->buscarPorUuid($antesDe);
            $uuidDoChat = $chat->uuid();

            if (null === $mensagemCursor || null === $uuidDoChat || !$mensagemCursor->chat()->uuid()?->equals($uuidDoChat)) {
                return [];
            }

            $qb->andWhere('(m.criadoEm < :criadoEm OR (m.criadoEm = :criadoEm AND m.uuid < :uuid))')
                ->setParameter('criadoEm', $mensagemCursor->criadoEm())
                ->setParameter('uuid', $antesDe, UuidType::NAME);
        }

        /** @var list<Mensagem> $mensagens */
        $mensagens = $qb->getQuery()->getResult();
        $this->hidratarEtiquetas($mensagens);

        return $mensagens;
    }

    /**
     * @param list<Mensagem> $mensagens
     */
    private function hidratarEtiquetas(array $mensagens): void
    {
        $uuids = [];
        foreach ($mensagens as $mensagem) {
            $uuid = $mensagem->uuid();
            if (null !== $uuid) {
                $uuids[] = $uuid->toBinary();
            }
        }

        if ([] === $uuids) {
            return;
        }

        $this->createQueryBuilder('m')
            ->select('m', 'e')
            ->leftJoin('m.etiquetas', 'e')
            ->andWhere('m.uuid IN (:uuids)')
            ->setParameter('uuids', $uuids, ArrayParameterType::BINARY)
            ->getQuery()
            ->getResult();
    }

    /**
     * @return list<string>
     */
    private function extrairTermos(string $consulta): array
    {
        if ('' === $consulta) {
            return [];
        }

        $termos = preg_split('/\s+/u', trim($consulta)) ?: [];
        $unicos = [];

        foreach ($termos as $termo) {
            if ('' !== $termo && !in_array($termo, $unicos, true)) {
                $unicos[] = $termo;
            }
        }

        return array_slice($unicos, 0, self::LIMITE_TERMOS_BUSCA);
    }

    private function escaparCuringas(string $termo): string
    {
        $escape = self::CARACTERE_ESCAPE_LIKE;

        return str_replace(
            [$escape, ...self::CURINGAS_LIKE],
            [$escape.$escape, $escape.'%', $escape.'_'],
            $termo,
        );
    }

    /**
     * @param list<Chat> $chats
     *
     * @return list<string>
     */
    private function extrairUuidsBinarios(array $chats): array
    {
        $uuids = [];
        foreach ($chats as $chat) {
            $uuid = $chat->uuid();
            if (null !== $uuid) {
                $uuids[] = $uuid->toBinary();
            }
        }

        return $uuids;
    }

    /**
     * @return \Generator<int, list<Mensagem>>
     */
    public function iterarPorChatEmBlocos(Uuid $chatUuid, int $tamanhoBloco = self::TAMANHO_BLOCO_EXPORTACAO): \Generator
    {
        yield from $this->iterarPorChatsEmBlocos([$chatUuid], $tamanhoBloco);
    }

    /**
     * Percorre as mensagens de vários chats de uma vez, em ordem de criação, com paginação por cursor.
     * Cada bloco já vem com as etiquetas carregadas, e o EntityManager é limpo entre blocos.
     *
     * @param list<Uuid> $chatUuids
     *
     * @return \Generator<int, list<Mensagem>>
     */
    public function iterarPorChatsEmBlocos(array $chatUuids, int $tamanhoBloco = self::TAMANHO_BLOCO_EXPORTACAO_LOTE): \Generator
    {
        if ([] === $chatUuids) {
            return;
        }

        $binarios = array_map(static fn (Uuid $uuid): string => $uuid->toBinary(), $chatUuids);
        $ultimoCriadoEm = null;
        $ultimoUuid = null;

        while (true) {
            $qb = $this->createQueryBuilder('m')
                ->andWhere('m.chat IN (:chatUuids)')
                ->setParameter('chatUuids', $binarios, ArrayParameterType::BINARY)
                ->orderBy('m.criadoEm', 'ASC')
                ->addOrderBy('m.uuid', 'ASC')
                ->setMaxResults($tamanhoBloco);

            if (null !== $ultimoCriadoEm && null !== $ultimoUuid) {
                $qb->andWhere('(m.criadoEm > :ultimoCriadoEm OR (m.criadoEm = :ultimoCriadoEm AND m.uuid > :ultimoUuid))')
                    ->setParameter('ultimoCriadoEm', $ultimoCriadoEm)
                    ->setParameter('ultimoUuid', $ultimoUuid, UuidType::NAME);
            }

            /** @var list<Mensagem> $bloco */
            $bloco = $qb->getQuery()->getResult();

            if ([] === $bloco) {
                break;
            }

            $this->hidratarEtiquetas($bloco);

            $ultimo = $bloco[array_key_last($bloco)];
            $ultimoCriadoEm = $ultimo->criadoEm();
            $ultimoUuid = $ultimo->uuid();

            yield $bloco;

            $this->getEntityManager()->clear();

            if (count($bloco) < $tamanhoBloco) {
                break;
            }
        }
    }
}
