<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261203183755 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Cria as tabelas de chats e mensagens.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE chat (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', dono_id INT NOT NULL, titulo VARCHAR(255) NOT NULL, cor VARCHAR(20) NOT NULL, emoji VARCHAR(32) NOT NULL, fixado TINYINT(1) NOT NULL, arquivado_em DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', ultima_atividade_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', atualizado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', id_origem VARCHAR(255) DEFAULT NULL, INDEX IDX_CHAT_DONO_FIXADO_ATIVIDADE (dono_id, fixado, ultima_atividade_em), INDEX IDX_CHAT_DONO_ARQUIVADO (dono_id, arquivado_em), UNIQUE INDEX UNIQ_CHAT_DONO_ID_ORIGEM (dono_id, id_origem), INDEX IDX_659DF2AAC770385C (dono_id), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('CREATE TABLE mensagem (uuid BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', chat_id BINARY(16) NOT NULL COMMENT \'(DC2Type:uuid)\', conteudo LONGTEXT NOT NULL, fixada TINYINT(1) NOT NULL, editada_em DATETIME DEFAULT NULL COMMENT \'(DC2Type:datetime_immutable)\', id_origem VARCHAR(255) DEFAULT NULL, criado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', atualizado_em DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_MENSAGEM_CHAT_CRIADO_UUID (chat_id, criado_em, uuid), UNIQUE INDEX UNIQ_MENSAGEM_CHAT_ID_ORIGEM (chat_id, id_origem), INDEX IDX_9E4532B01A9A7125 (chat_id), PRIMARY KEY(uuid)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE chat ADD CONSTRAINT FK_659DF2AAC770385C FOREIGN KEY (dono_id) REFERENCES usuario (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE mensagem ADD CONSTRAINT FK_9E4532B01A9A7125 FOREIGN KEY (chat_id) REFERENCES chat (uuid) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE chat DROP FOREIGN KEY FK_659DF2AAC770385C');
        $this->addSql('ALTER TABLE mensagem DROP FOREIGN KEY FK_9E4532B01A9A7125');
        $this->addSql('DROP TABLE chat');
        $this->addSql('DROP TABLE mensagem');
    }
}
