import { CONTROLLER } from "./controller";
import type { LegalText } from "./types";

const { name, contact } = CONTROLLER;

export const privacy: LegalText = {
  "pt-br": {
    title: "Privacidade",
    description: "O que o SummaryVideos guarda sobre você, para quê, com quem divide, por quanto tempo e como apagar.",
    sections: [
      {
        title: "Quem cuida",
        text: `O SummaryVideos é um projeto pessoal de ${name}, que responde pelos seus dados. Contato: ${contact}.`,
      },
      {
        title: "O que guardamos",
        text: "Não há anúncios nem rastreadores.",
        rows: [
          ["Conta", "E-mail, nome, créditos, quem convidou você, códigos que usou e, se criou uma, a senha embaralhada, que não dá para ler."],
          ["Entrada com Google, GitHub ou Discord", "Nome, e-mail, endereço da foto, o número da sua conta lá e, no GitHub, o nome de usuário."],
          ["Vídeos", "Os links que você envia, as transcrições, os resumos e os links públicos que criar."],
          ["Uso", "Registros de cada processamento. O servidor também vê seu endereço de internet (IP), para entregar a página e conter abuso."],
          ["Avisos sobre um link público", "O que você escrever no formulário e, se quiser, como responder a você."],
        ],
      },
      {
        title: "Para quê",
        text: "Para fazer o que você pede: entrar, resumir, guardar (execução do contrato, na LGPD). E para proteger o serviço de abuso e achar defeitos (legítimo interesse). Não vendemos dados.",
      },
      {
        title: "A inteligência artificial",
        text: "Seu nome e seu e-mail não vão para ela; vão o link, a transcrição e o título do vídeo. Conforme o plano em uso, o Google pode usar esse material para melhorar os produtos dele, inclusive com leitura por pessoas. Por isso, não envie vídeo com informação íntima ou sigilosa. A OpenAI diz que não treina com ele e que o guarda por até 30 dias.",
      },
      {
        title: "Quem recebe",
        text: "Só o que cada um precisa para fazer a sua parte.",
        rows: [
          ["Google (Gemini)", "Link do vídeo, transcrição e título, para transcrever e resumir."],
          ["OpenAI", "Transcrição e título, só quando o Google falha."],
          ["Supadata", "Link do vídeo, quando a transcrição do Google falta ou vem com buracos."],
          ["YouTube (Google)", "Seu IP e qual vídeo é, ao colar um link, carregar miniaturas e apertar o play. Usamos o player e a consulta pública de títulos do YouTube; vale a política de privacidade do Google (policies.google.com/privacy)."],
          ["Google, GitHub, Discord", "Que você está entrando aqui, se escolher um deles; e seu IP, ao carregar sua foto."],
          ["Vercel", "Hospeda o site: tudo passa por ela."],
          ["Neon", "O banco de dados, em São Paulo: guarda tudo o que está em “O que guardamos”."],
        ],
        after: "Várias dessas empresas são estrangeiras e podem tratar dados fora do Brasil.",
      },
      {
        title: "No seu navegador",
        text: "Dois cookies mantêm você conectado por até 30 dias. Um terceiro, de 10 minutos, existe enquanto você entra por Google, GitHub ou Discord. O navegador também lembra o idioma, o tema e, até criar a conta ou fechar a aba, o código de quem convidou. Guarda também, até você entrar ou fechar a aba, a página para onde voltar depois de entrar e, até o servidor confirmar a saída (no máximo até você entrar de novo), a marca de que saiu. Fotos e miniaturas vêm dos sites de origem, e o do Discord grava um cookie próprio.",
      },
      {
        title: "Links públicos",
        text: "Um resumo só fica público se você criar um link. Quem abre vê o resumo, os pontos e o mapa, nunca seu nome nem a transcrição inteira: os pontos trazem citações curtas do que foi dito. Quando você desliga o link, a página sai do ar; uma cópia pode durar alguns minutos.",
      },
      {
        title: "Por quanto tempo",
        text: "Cada prazo é cumprido por uma limpeza automática, menos o das cópias de segurança.",
        rows: [
          ["Conta, vídeos e extrato", "Até você apagar a conta."],
          ["Registros de processamento", "30 dias."],
          ["Sessões", "Cerca de um mês depois do último uso."],
          ["Contagens do controle de abuso", "Cerca de um dia. Guardam um código embaralhado do seu endereço de internet, do e-mail digitado ao entrar ou do número da conta, nunca o dado em si."],
          ["Avisos sobre links públicos", "12 meses."],
          ["Registros do servidor, com IP, número da conta, títulos e links", "Cerca de 1 hora."],
          ["Cópias de segurança", "Até 30 dias."],
          ["Registro de um link público fechado", "Fica: qual vídeo do YouTube e qual canal, para que o link não volte a abrir. Depois que você apaga a conta, nada nele leva a você."],
        ],
      },
      {
        title: "Quando você apaga a conta",
        text: "Saem na hora a conta, os vídeos, os resumos, o extrato e os links públicos. Cópias de um resumo já reaproveitadas em outra conta ficam lá, sem nada sobre você. Guardamos por 2 dias quanto a conta usou do limite do dia, sem dizer de quem era.",
      },
      {
        title: "Seus direitos",
        text: `Em Conta você baixa seus dados e apaga tudo. Para saber o que temos, corrigir, se opor a um uso ou pedir os registros técnicos, que não vão no arquivo, escreva para ${contact}: respondemos em até 15 dias. Você também pode reclamar à ANPD.`,
      },
      {
        title: "Idade",
        text: "O serviço é para maiores de 18 anos. Se soubermos que uma conta é de alguém mais novo, ela será apagada.",
      },
      {
        title: "Mudanças",
        text: "Se este texto mudar, a data no alto muda junto.",
      },
    ],
  },
  en: {
    title: "Privacy",
    description: "What SummaryVideos keeps about you, what for, who else receives it, for how long and how to delete it.",
    sections: [
      {
        title: "Who is responsible",
        text: `SummaryVideos is a personal project by ${name}, who answers for your data. Contact: ${contact}.`,
      },
      {
        title: "What we keep",
        text: "There are no ads and no trackers.",
        rows: [
          ["Account", "Email, name, credits, who invited you, codes you used and, if you created one, your password in scrambled form, which can't be read."],
          ["Signing in with Google, GitHub or Discord", "Name, email, photo address, your account number there and, on GitHub, your username."],
          ["Videos", "The links you send, the transcripts, the summaries and the public links you create."],
          ["Use", "Records of each processing. The server also sees your internet address (IP), to deliver the page and contain abuse."],
          ["Reports about a public link", "What you write in the form and, if you want, how to reach you."],
        ],
      },
      {
        title: "What for",
        text: "To do what you ask: sign in, summarize, keep (performance of a contract, under Brazil's LGPD). And to protect the service from abuse and find defects (legitimate interest). We don't sell data.",
      },
      {
        title: "The AI",
        text: "Your name and email don't go to it; the video's link, transcript and title do. Depending on the plan in use, Google may use this material to improve its products, including reading by people. So don't send videos with private or confidential information. OpenAI says it doesn't train on it and keeps it for up to 30 days.",
      },
      {
        title: "Who receives it",
        text: "Only what each one needs to do its part.",
        rows: [
          ["Google (Gemini)", "The video's link, transcript and title, to transcribe and summarize."],
          ["OpenAI", "Transcript and title, only when Google fails."],
          ["Supadata", "The video's link, when Google's transcript is missing or has gaps."],
          ["YouTube (Google)", "Your IP and which video it is, when you paste a link, load thumbnails and press play. We use YouTube's embedded player and its public title service; Google's privacy policy applies (policies.google.com/privacy)."],
          ["Google, GitHub, Discord", "That you are signing in here, if you choose one of them; and your IP, when your photo loads."],
          ["Vercel", "Hosts the site: everything goes through it."],
          ["Neon", "The database, in São Paulo: keeps everything under “What we keep”."],
        ],
        after: "Several of these companies are foreign and may process data outside Brazil.",
      },
      {
        title: "In your browser",
        text: "Two cookies keep you signed in for up to 30 days. A third one, for 10 minutes, exists while you sign in with Google, GitHub or Discord. The browser also remembers the language, the theme and, until you create an account or close the tab, the code of who invited you. It also keeps, until you sign in or close the tab, the page to return to after signing in and, until the server confirms the sign-out (at most until you sign in again), the mark that you signed out. Photos and thumbnails come from their own sites, and Discord's sets a cookie of its own.",
      },
      {
        title: "Public links",
        text: "A summary is only public if you create a link. Whoever opens it sees the summary, the points and the map, never your name or the whole transcript: the points carry short quotes of what was said. When you turn the link off the page goes away; a copy may last a few minutes.",
      },
      {
        title: "For how long",
        text: "Each deadline is kept by an automatic clean-up, except the one for backups.",
        rows: [
          ["Account, videos and credit history", "Until you delete the account."],
          ["Processing records", "30 days."],
          ["Sessions", "About a month after the last use."],
          ["Abuse-control counters", "About a day. They keep a scrambled code of your internet address, of the e-mail typed at sign-in or of the account number, never the value itself."],
          ["Reports about public links", "12 months."],
          ["Server logs, with IP, account number, titles and links", "About 1 hour."],
          ["Backups", "Up to 30 days."],
          ["Record of a closed public link", "Kept: which YouTube video and which channel, so the link never opens again. Once you delete the account, nothing in it leads to you."],
        ],
      },
      {
        title: "When you delete your account",
        text: "The account, the videos, the summaries, the credit history and the public links go right away. Copies of a summary already reused in another account stay there, with nothing about you. For 2 days we keep how much of the day's limit the account used, without saying whose it was.",
      },
      {
        title: "Your rights",
        text: `Under Account you can download your data and delete everything. To know what we have, correct it, object to a use or ask for the technical records, which are not in the file, write to ${contact}: we answer within 15 days. You can also complain to the ANPD, Brazil's data protection authority.`,
      },
      {
        title: "Age",
        text: "The service is for people aged 18 or over. If we learn that an account belongs to someone younger, it will be deleted.",
      },
      {
        title: "Changes",
        text: "If this text changes, the date at the top changes with it.",
      },
    ],
  },
};
