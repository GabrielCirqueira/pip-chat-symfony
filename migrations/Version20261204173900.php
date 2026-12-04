<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261204173900 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Adiciona a data de conclusão do onboarding ao usuário.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE usuario ADD onboarding_concluido_em DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\'');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE usuario DROP onboarding_concluido_em');
    }
}
