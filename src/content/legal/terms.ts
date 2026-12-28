import { CONTROLLER } from "./controller";
import type { LegalText } from "./types";

const { name, contact } = CONTROLLER;

export const terms: LegalText = {
  "pt-br": {
    title: "Termos de uso",
    description: "O que é o SummaryVideos, quem pode usar, o que pode e o que não pode, créditos e limites.",
    sections: [
      { title: "O que é", text: `Você cola o link de um vídeo público do YouTube e recebe um resumo feito por inteligência artificial. É um projeto pessoal de ${name}, gratuito.` },
      { title: "Quem pode usar", text: "Pessoas com 18 anos ou mais, com uma conta cada. Por exigência de um fornecedor, o serviço não se destina a quem está no Espaço Econômico Europeu, no Reino Unido ou na Suíça." },
      { title: "Pode e não pode", text: "Pode usar os resumos para estudar, trabalhar e compartilhar, citando o vídeo. Não pode criar contas para ganhar créditos ou furar limites; usar robôs para enviar vídeos; tentar entrar em contas ou dados de outras pessoas; enviar conteúdo ilegal; vender o acesso; publicar como seu o conteúdo de outra pessoa. Contas que fizerem isso podem ser encerradas." },
      { title: "Créditos", text: "São um limite de uso, não dinheiro: não se compram, não se vendem e não viram reembolso. Os limites podem mudar." },
      { title: "Vídeos de outras pessoas", text: `Os direitos do vídeo são de quem o fez. Não baixamos nem guardamos o vídeo: ele toca no player do YouTube. Ao usar o serviço, você também aceita os Termos do YouTube (youtube.com/t/terms). Se o vídeo é seu e você quer tirar um resumo do ar, use “Denunciar ou pedir remoção” na página do resumo; para ter resposta, escreva para ${contact} com o link: respondemos em até 7 dias.` },
      { title: "Sem garantia", text: "A inteligência artificial erra. Confira no vídeo o que for importante e não use um resumo no lugar de orientação médica, jurídica ou financeira. O serviço é oferecido como está, pode falhar ou sair do ar, e respondemos por danos só no que a lei exige." },
      { title: "Encerramento", text: "Você pode apagar a conta quando quiser, em Conta. Se o projeto acabar, avisamos no site antes, para você baixar seus dados." },
      { title: "Lei e contato", text: `Vale a lei brasileira. Dúvidas: ${contact}. A data no alto muda quando este texto muda.` },
    ],
  },
  en: {
    title: "Terms of use",
    description: "What SummaryVideos is, who can use it, what you may and may not do, credits and limits.",
    sections: [
      { title: "What it is", text: `You paste the link of a public YouTube video and get a summary made by artificial intelligence. It is a personal project by ${name}, free of charge.` },
      { title: "Who can use it", text: "People aged 18 or over, one account each. Because of a supplier's rules, the service is not meant for people in the European Economic Area, the United Kingdom or Switzerland." },
      { title: "What you may and may not do", text: "You may use the summaries to study, work and share, crediting the video. You may not create accounts to earn credits or get around limits; use robots to send videos; try to reach other people's accounts or data; send illegal content; sell access; publish someone else's content as yours. Accounts that do so may be closed." },
      { title: "Credits", text: "They are a usage limit, not money: they can't be bought, sold or refunded in cash. The limits may change." },
      { title: "Other people's videos", text: `The rights to a video belong to whoever made it. We don't download or keep the video: it plays in YouTube's player. By using the service you also agree to be bound by YouTube's Terms (youtube.com/t/terms). If the video is yours and you want a summary taken down, use “Report or ask for removal” on the summary's page; to get an answer, write to ${contact} with the link: we answer within 7 days.` },
      { title: "No warranty", text: "Artificial intelligence makes mistakes. Check in the video what matters and don't use a summary in place of medical, legal or financial advice. The service is offered as is, may fail or go offline, and we answer for damages only as the law requires." },
      { title: "Ending", text: "You can delete your account whenever you want, under Account. If the project ends, we will say so on the site first, so you can download your data." },
      { title: "Law and contact", text: `Brazilian law applies. Questions: ${contact}. The date at the top changes when this text does.` },
    ],
  },
};
