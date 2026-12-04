<?php

declare(strict_types=1);

namespace App\Command;

use App\Entity\Usuario;
use App\Repository\UsuarioRepository;
use App\Service\Sistema\PopularVolumeService;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[AsCommand(
    name: 'app:seed:volume',
    description: 'Cria o usuário volume@projeto.com com muitos chats e notas para medir desempenho (só desenvolvimento).',
)]
final class AppSeedVolumeCommand extends Command
{
    private const USERNAME = 'volume@projeto.com';
    private const SENHA = 'senha123';

    public function __construct(
        private readonly UsuarioRepository $usuarioRepository,
        private readonly UserPasswordHasherInterface $passwordHasher,
        private readonly PopularVolumeService $popularVolumeService,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('chats', null, InputOption::VALUE_REQUIRED, 'Quantidade de chats.', '300')
            ->addOption('mensagens', null, InputOption::VALUE_REQUIRED, 'Notas por chat.', '100');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $totalChats = max(1, (int) $input->getOption('chats'));
        $mensagensPorChat = max(0, (int) $input->getOption('mensagens'));

        $this->garantirUsuario();

        $io->title(sprintf('Populando %s com %d chats × %d notas', self::USERNAME, $totalChats, $mensagensPorChat));
        $barra = $io->createProgressBar($totalChats);
        $barra->start();

        $criados = $this->popularVolumeService->executar(
            self::USERNAME,
            $totalChats,
            $mensagensPorChat,
            static fn (int $concluidos) => $barra->setProgress(min($concluidos, $totalChats)),
        );

        $barra->finish();
        $io->newLine(2);
        $io->success(sprintf('%d chats novos criados para %s (senha: %s).', $criados, self::USERNAME, self::SENHA));

        return Command::SUCCESS;
    }

    private function garantirUsuario(): void
    {
        if ($this->usuarioRepository->usernameJaExiste(self::USERNAME)) {
            return;
        }

        $usuario = new Usuario('Usuário de Volume', self::USERNAME);
        $usuario->definirSenhaCriptografada($this->passwordHasher->hashPassword($usuario, self::SENHA));
        $this->usuarioRepository->salvar($usuario);
    }
}
