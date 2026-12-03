<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Chat;
use App\Entity\Mensagem;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

/**
 * @extends ServiceEntityRepository<Mensagem>
 */
class MensagemRepository extends ServiceEntityRepository
{
    private const LIMITE_PADRAO = 30;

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
}
