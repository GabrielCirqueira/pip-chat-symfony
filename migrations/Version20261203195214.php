<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261203195214 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Cria a tabela de etiquetas e a relação N:N com mensagens.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE etiqueta (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', dono_id INT NOT NULL, nome VARCHAR(50) NOT NULL, criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', atualizado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', UNIQUE INDEX UNIQ_ETIQUETA_DONO_NOME (dono_id, nome), INDEX IDX_6D5CA63AC770385C (dono_id), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE mensagem_etiqueta (mensagem_id BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', etiqueta_id BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', INDEX IDX_FD4F5A2A48D9DAD0 (mensagem_id), INDEX IDX_FD4F5A2AD53DA3AB (etiqueta_id), PRIMARY KEY(mensagem_id, etiqueta_id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE etiqueta ADD CONSTRAINT FK_6D5CA63AC770385C FOREIGN KEY (dono_id) REFERENCES usuario (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE mensagem_etiqueta ADD CONSTRAINT FK_FD4F5A2A48D9DAD0 FOREIGN KEY (mensagem_id) REFERENCES mensagem (uuid) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE mensagem_etiqueta ADD CONSTRAINT FK_FD4F5A2AD53DA3AB FOREIGN KEY (etiqueta_id) REFERENCES etiqueta (uuid) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE etiqueta DROP FOREIGN KEY FK_6D5CA63AC770385C');
        $this->addSql('ALTER TABLE mensagem_etiqueta DROP FOREIGN KEY FK_FD4F5A2A48D9DAD0');
        $this->addSql('ALTER TABLE mensagem_etiqueta DROP FOREIGN KEY FK_FD4F5A2AD53DA3AB');
        $this->addSql('DROP TABLE etiqueta');
        $this->addSql('DROP TABLE mensagem_etiqueta');
    }
}
