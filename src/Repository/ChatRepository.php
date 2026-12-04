<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Chat;
use App\Entity\Usuario;
use App\Enum\OrdenacaoChat;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\ORM\Tools\Pagination\Paginator;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<Chat>
 */
class ChatRepository extends ServiceEntityRepository
{
    private const POR_PAGINA_PADRAO = 20;
    private const TAMANHO_BLOCO_EXPORTACAO = 50;

    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Chat::class);
    }

    public function buscarPorUuid(Uuid $uuid): ?Chat
    {
        return $this->findOneBy(['uuid' => $uuid]);
    }

    public function buscarPorUuidEUsuario(Uuid $uuid, Usuario $dono): ?Chat
    {
        return $this->findOneBy(['uuid' => $uuid, 'dono' => $dono]);
    }

    public function existePorDonoEIdOrigem(Usuario $dono, string $idOrigem): bool
    {
        return null !== $this->findOneBy(['dono' => $dono, 'idOrigem' => $idOrigem]);
    }

    public function buscarPorDonoEIdOrigem(Usuario $dono, string $idOrigem): ?Chat
    {
        return $this->findOneBy(['dono' => $dono, 'idOrigem' => $idOrigem]);
    }

    /**
     * @param list<string> $idsOrigem
     *
     * @return array<string, Chat>
     */
    public function buscarPorDonoEIdsOrigem(Usuario $dono, array $idsOrigem): array
    {
        if ([] === $idsOrigem) {
            return [];
        }

        /** @var list<Chat> $chats */
        $chats = $this->createQueryBuilder('c')
            ->andWhere('c.dono = :dono')
            ->andWhere('c.idOrigem IN (:idsOrigem)')
            ->setParameter('dono', $dono)
            ->setParameter('idsOrigem', $idsOrigem)
            ->getQuery()
            ->getResult();

        $mapa = [];
        foreach ($chats as $chat) {
            $origem = $chat->idOrigem();
            if (null !== $origem) {
                $mapa[$origem] = $chat;
            }
        }

        return $mapa;
    }

    /**
     * @return array{itens: list<Chat>, total: int}
     */
    public function listar(
        Usuario $dono,
        OrdenacaoChat $ordenacao = OrdenacaoChat::Atividade,
        bool $incluirArquivados = false,
        bool $somenteArquivados = false,
        int $pagina = 1,
        int $porPagina = self::POR_PAGINA_PADRAO,
    ): array {
        $qb = $this->createQueryBuilder('c')
            ->andWhere('c.dono = :dono')
            ->setParameter('dono', $dono)
            ->setFirstResult(max(0, ($pagina - 1) * $porPagina))
            ->setMaxResults($porPagina);

        if ($somenteArquivados) {
            $qb->andWhere('c.arquivadoEm IS NOT NULL');
        } elseif (!$incluirArquivados) {
            $qb->andWhere('c.arquivadoEm IS NULL');
        }

        $ordem = match ($ordenacao) {
            OrdenacaoChat::Atividade => ['c.ultimaAtividadeEm', 'DESC'],
            OrdenacaoChat::Criacao => ['c.criadoEm', 'DESC'],
            OrdenacaoChat::Alfabetica => ['c.titulo', 'ASC'],
        };

        $qb->addOrderBy('c.fixado', 'DESC')
            ->addOrderBy($ordem[0], $ordem[1])
            ->addOrderBy('c.uuid', 'DESC');

        $paginator = new Paginator($qb->getQuery());

        return [
            'itens' => iterator_to_array($paginator->getIterator(), false),
            'total' => count($paginator),
        ];
    }

    public function salvar(Chat $chat, bool $flush = true): void
    {
        $this->getEntityManager()->persist($chat);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function remover(Chat $chat, bool $flush = true): void
    {
        $this->getEntityManager()->remove($chat);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function flush(): void
    {
        $this->getEntityManager()->flush();
    }

    public function liberarMemoria(): void
    {
        $this->getEntityManager()->clear();
    }

    /**
     * @return \Generator<int, list<Chat>>
     */
    public function iterarPorDonoEmBlocos(int $donoId, int $tamanhoBloco = self::TAMANHO_BLOCO_EXPORTACAO): \Generator
    {
        $ultimoCriadoEm = null;
        $ultimoUuid = null;

        while (true) {
            $qb = $this->createQueryBuilder('c')
                ->andWhere('IDENTITY(c.dono) = :donoId')
                ->setParameter('donoId', $donoId)
                ->orderBy('c.criadoEm', 'ASC')
                ->addOrderBy('c.uuid', 'ASC')
                ->setMaxResults($tamanhoBloco);

            if (null !== $ultimoCriadoEm && null !== $ultimoUuid) {
                $qb->andWhere('(c.criadoEm > :ultimoCriadoEm OR (c.criadoEm = :ultimoCriadoEm AND c.uuid > :ultimoUuid))')
                    ->setParameter('ultimoCriadoEm', $ultimoCriadoEm)
                    ->setParameter('ultimoUuid', $ultimoUuid, UuidType::NAME);
            }

            /** @var list<Chat> $bloco */
            $bloco = $qb->getQuery()->getResult();

            if ([] === $bloco) {
                break;
            }

            $ultimo = $bloco[array_key_last($bloco)];
            $ultimoCriadoEm = $ultimo->criadoEm();
            $ultimoUuid = $ultimo->uuid();

            yield $bloco;

            if (count($bloco) < $tamanhoBloco) {
                break;
            }
        }
    }
}
