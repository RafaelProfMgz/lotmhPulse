# Auditorias

Os resumos registram medições locais do build de produção, com emulação móvel nos temas claro e escuro.

A execução pública foi interrompida a pedido do usuário para concluir commit e push. Consulte `completedScenarios` e `expectedScenarios` no JSON para a cobertura efetivamente concluída. Não se trata de uma auditoria completa de todas as páginas ou de certificação WCAG.

O relatório do admin é uma linha de base anterior à correção final de contraste, identificada em `runStatus`. Essa rota é privada e não tem avaliação de SEO.

Para uma nova medição completa: `npm run audit`, com a produção local na porta 3011. Os relatórios completos ficam em `.reports/lighthouse`, ignorados pelo Git.
