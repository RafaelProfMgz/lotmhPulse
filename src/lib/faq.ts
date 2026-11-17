export const faq = [
  {
    question: "Preciso criar uma conta?",
    answer:
      "Não. A lista de serviços, os detalhes e o RSS são públicos. O acesso administrativo é separado.",
  },
  {
    question: "O LotmhPulse é uma página oficial dos provedores?",
    answer:
      "Não. É um projeto independente da LotmHub. Cada serviço tem um link para sua página oficial de status.",
  },
  {
    question: "O que significa “Sem dados”?",
    answer:
      "Ainda não recebemos uma observação válida, a integração está pendente ou a última atualização tem mais de 15 minutos. Esse estado não confirma disponibilidade nem indisponibilidade.",
  },
  {
    question: "Com que frequência os status são atualizados?",
    answer:
      "A página consulta os dados a cada minuto enquanto está aberta. As consultas às fontes oficiais também têm intervalo mínimo de um minuto por processo. Eventos recebidos por webhook podem atualizar o servidor com a página fechada. Não há uma coleta contínua agendada de todos os serviços.",
  },
  {
    question: "O que significam as barras cinza no histórico?",
    answer:
      "São dias sem observações registradas. Cada barra usa um dia em UTC e mostra o pior estado observado naquele dia. O gráfico não é uma medição contínua de uptime ou uma garantia de SLA.",
  },
  {
    question:
      "Por que meu aplicativo apresenta erro e o status está operacional?",
    answer:
      "O estado informado pelo provedor pode ser agregado ou afetar somente alguns usuários, componentes ou regiões. Também pode haver atraso na publicação. Consulte os componentes e a fonte oficial antes de tirar uma conclusão sobre o seu ambiente.",
  },
  {
    question: "Posso acompanhar os incidentes por RSS?",
    answer:
      "Sim. Há um feed geral e um feed para cada serviço. O ícone RSS no rodapé abre o feed correspondente. Ele inclui os eventos já recebidos pelo LotmhPulse e não substitui o histórico completo do provedor.",
    href: "/feed.xml",
    linkLabel: "Abrir RSS de incidentes",
  },
  {
    question: "Onde ficam minhas preferências de tema?",
    answer:
      "A escolha de tema fica no armazenamento local deste navegador. A opção Sistema acompanha o tema do dispositivo. As preferências não são sincronizadas entre dispositivos.",
  },
  {
    question: "O site envia alertas por e-mail ou pelo navegador?",
    answer:
      "Não há envio de e-mails, SMS ou notificações em segundo plano nesta versão. A opção de alertas do admin apenas destaca incidentes no próprio painel.",
  },
  {
    question: "Como informar um erro ou pedir informações sobre meus dados?",
    answer:
      "Entre em contato com a LotmHub pelo e-mail contato@lotmhub.com.br. A Política de Privacidade descreve os dados e as preferências usados no site.",
    href: "/privacidade",
    linkLabel: "Consultar a Política de Privacidade",
  },
] as const;
