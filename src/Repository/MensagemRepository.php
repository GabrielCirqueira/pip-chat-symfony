<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Chat;
use App\Entity\Mensagem;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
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

    /**
     * @return list<Mensagem>
     */
    public function listarPorChat(Chat $chat, ?Uuid $antesDe = null, int $limite = self::LIMITE_PADRAO): array
    {
        $qb = $this->createQueryBuilder('m')
            ->andWhere('m.chat = :chat')
            ->setParameter('chat', $chat)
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

        return $qb->getQuery()->getResult();
    }
}
