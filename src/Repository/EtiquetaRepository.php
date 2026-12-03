<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Etiqueta;
use App\Entity\Usuario;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Etiqueta>
 */
class EtiquetaRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Etiqueta::class);
    }

    /**
     * @param list<string> $nomes
     *
     * @return list<Etiqueta>
     */
    public function buscarPorDonoENomes(Usuario $dono, array $nomes): array
    {
        if ([] === $nomes) {
            return [];
        }

        /** @var list<Etiqueta> $resultado */
        $resultado = $this->createQueryBuilder('e')
            ->andWhere('e.dono = :dono')
            ->andWhere('e.nome IN (:nomes)')
            ->setParameter('dono', $dono)
            ->setParameter('nomes', $nomes)
            ->getQuery()
            ->getResult();

        return $resultado;
    }

    /**
     * @return list<array{etiqueta: Etiqueta, totalMensagens: int}>
     */
    public function listarComContagemPorDono(Usuario $dono): array
    {
        /** @var list<array{0: Etiqueta, totalMensagens: int|string}> $linhas */
        $linhas = $this->createQueryBuilder('e')
            ->select('e', 'COUNT(m.uuid) AS totalMensagens')
            ->innerJoin('e.mensagens', 'm')
            ->andWhere('e.dono = :dono')
            ->setParameter('dono', $dono)
            ->groupBy('e.uuid')
            ->having('COUNT(m.uuid) > 0')
            ->orderBy('totalMensagens', 'DESC')
            ->addOrderBy('e.nome', 'ASC')
            ->getQuery()
            ->getResult();

        $resultado = [];
        foreach ($linhas as $linha) {
            $resultado[] = [
                'etiqueta' => $linha[0],
                'totalMensagens' => (int) $linha['totalMensagens'],
            ];
        }

        return $resultado;
    }

    public function salvar(Etiqueta $etiqueta, bool $flush = true): void
    {
        $this->getEntityManager()->persist($etiqueta);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}
