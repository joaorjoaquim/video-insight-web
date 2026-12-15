import type { Locale } from "../lib/i18n/config";
import type { InsightSection, MindMap, Summary, TranscriptBlock } from "../types/submission";

// The video the landing page shows, as the product analyzed it, once in each language. Nobody wrote or corrected these
// sentences and nobody may: to show something else, choose other points or another video. The quotes are the words of
// the transcript. Only a passage of it is here, because the video belongs to somebody else.
//
// The page reads this file on the server. The browser fetches it only for the English analysis, so a client component
// takes what it needs by props and never imports a value from here.

export interface LandingVideo {
  id: string;
  title: string;
  channel: string;
  /** Of the title and of every spoken word, whatever the language of the analysis. */
  lang: string;
  /** The point that opens the page. */
  openingSeconds: number;
  /** Length of the video, in seconds. */
  duration: number;
}

export interface LandingAnalysis {
  summary: Summary;
  /** The points shown with their words, each under the part of the video it belongs to. */
  points: InsightSection[];
  mindMap: MindMap;
}

export const VIDEO: LandingVideo = {
  id: "IYMX62fIzRk",
  title: "Curso GRATUITO de Direito Constitucional - Começando do Zero - Aula 01",
  channel: "Estude Já Concursos",
  lang: "pt-BR",
  openingSeconds: 421,
  duration: 1872,
};

export const PASSAGE: TranscriptBlock[] = [
  { time: "06:44", text: "Por fim, nessa parte introdutória, além de estudarmos a Constituição em si, e eventualmente o texto de algumas emendas constitucionais, nós temos que prestar atenção nas decisões proferidas pelo Supremo Tribunal Federal STF." },
  { time: "07:01", text: "O STF, ele é, segundo a nossa organização constitucional, o tribunal encarregado de realizar a guarda da Constituição." },
  { time: "07:09", text: "É ele quem dá a última palavra a respeito da interpretação e da aplicação das normas constitucionais." },
  { time: "07:15", text: "Por isso, a sua jurisprudência, ou seja, o conjunto de suas decisões, em especial as súmulas, elas são muito cobradas nos concursos." },
  { time: "07:27", text: "Em especial ainda, as famosas súmulas vinculantes." },
  { time: "07:32", text: "Então, nós temos o Supremo Tribunal Federal Súmulas, certo, comuns, e um grupo de súmulas um pouco menor, chamado Súmulas vinculantes." },
  { time: "07:41", text: "Tanto as súmulas comuns, quanto as súmulas vinculantes, quanto a própria jurisprudência do STF, que ainda não virou súmula, é sempre muito cobrada em concursos públicos." },
];

export const ANALYSIS: Record<Locale, LandingAnalysis> = {
  "pt-br": {
    summary: {
      thesis: "A Constituição Federal estrutura o Estado e protege direitos fundamentais através de normas supremas.",
      text:
        "A Constituição Federal, também chamada de Carta Magna, é a lei fundamental do Estado brasileiro. Ela organiza os poderes, fixa objetivos e delimita direitos e deveres. Por seu conteúdo, ocupa o topo da hierarquia jurídica. Sua estrutura normativa compreende 250 artigos permanentes divididos em nove títulos, além dos atos das disposições constitucionais transitórias.\n\n" +
        "Os direitos fundamentais visam assegurar uma vida digna a todos. Eles se distinguem das garantias, que são instrumentos de proteção, como as ações constitucionais. Os titulares desses direitos incluem brasileiros natos ou naturalizados, estrangeiros residentes ou não residentes, e até pessoas jurídicas, respeitadas as limitações de cada categoria.\n\n" +
        "O rol de direitos fundamentais é exemplificativo, permitindo a inclusão de novos direitos. Tratados internacionais de direitos humanos aprovados pelo rito do art. 5º, § 3º, possuem status de emenda constitucional, enquanto outros têm status supralegal. Por fim, as cláusulas pétreas, previstas no art. 60, § 4º, impedem a abolição de direitos e garantias individuais por emendas.",
      topics: ["Constituição Federal", "Direitos Fundamentais", "Garantias Constitucionais", "Hierarquia das Normas", "Tratados Internacionais", "Cláusulas Pétreas"],
      metrics: [],
    },
    points: [
      {
        title: "Estrutura e Hierarquia Normativa",
        startSeconds: 217,
        items: [
          {
            label: "Papel do STF",
            startSeconds: 421,
            text: "O Supremo Tribunal Federal é o órgão responsável pela guarda da Constituição, sendo a autoridade máxima na interpretação e aplicação das normas constitucionais.",
            evidence: "O STF, ele é, segundo a nossa organização constitucional, o tribunal encarregado de realizar a guarda da Constituição. É ele quem dá a última palavra",
          },
        ],
      },
      {
        title: "Direitos e Garantias Fundamentais",
        startSeconds: 524,
        items: [
          {
            label: "Conceito de garantias fundamentais",
            startSeconds: 783,
            text: "As garantias fundamentais funcionam como instrumentos ou mecanismos institucionais de proteção e promoção dos direitos fundamentais.",
            evidence: "As garantias, por mais que estejam ligadas aos direitos, a sua função é de servir de instrumento de proteção a estes direitos",
          },
        ],
      },
      {
        title: "Cláusulas Pétreas e Exercícios",
        startSeconds: 1499,
        items: [
          {
            label: "Definição de cláusulas pétreas",
            startSeconds: 1519,
            text: "O art. 60, parágrafo 4º, da Constituição Federal estabelece que não se admite proposta de emenda tendente a abolir os direitos e garantias individuais.",
            evidence: "não se admite nem sequer proposta de emenda tendente a abolir, dentre outras coisas, os direitos e garantias individuais",
          },
        ],
      },
    ],
    mindMap: {
      root: "A Constituição Federal estrutura o Estado e protege direitos fundamentais através de normas supremas.",
      branches: [
        {
          label: "Introdução à Constituição Federal",
          startSeconds: 12,
          children: [
            { label: "Sinônimos da Constituição Federal", startSeconds: 102 },
            { label: "Conteúdo da Constituição Federal", startSeconds: 126 },
            { label: "Hierarquia jurídica da Constituição", startSeconds: 154 },
          ],
        },
        {
          label: "Estrutura e Hierarquia Normativa",
          startSeconds: 217,
          children: [
            { label: "Estrutura da Constituição Federal", startSeconds: 223 },
            { label: "Emendas Constitucionais", startSeconds: 346 },
            { label: "Papel do STF", startSeconds: 421 },
            { label: "Importância da Jurisprudência", startSeconds: 435 },
          ],
        },
        {
          label: "Direitos e Garantias Fundamentais",
          startSeconds: 524,
          children: [
            { label: "Estrutura dos Direitos Fundamentais", startSeconds: 538 },
            { label: "Conceito de direitos fundamentais", startSeconds: 623 },
            { label: "Conceito de garantias fundamentais", startSeconds: 783 },
            { label: "Exemplos de garantias institucionais", startSeconds: 793 },
            { label: "Ações constitucionais como garantias", startSeconds: 811 },
          ],
        },
        {
          label: "Titularidade dos Direitos Fundamentais",
          startSeconds: 885,
          children: [
            { label: "Titulares dos direitos fundamentais", startSeconds: 1006 },
            { label: "Limitação de direitos aos estrangeiros", startSeconds: 979 },
            { label: "Pessoas jurídicas e direitos fundamentais", startSeconds: 1031 },
            { label: "Rol exemplificativo de direitos", startSeconds: 1082 },
          ],
        },
        {
          label: "Tratados Internacionais e Status Normativo",
          startSeconds: 1162,
          children: [
            { label: "Rito especial de tratados", startSeconds: 1235 },
            { label: "Status constitucional dos tratados", startSeconds: 1235 },
            { label: "Exemplos de status constitucional", startSeconds: 1409 },
          ],
        },
        {
          label: "Cláusulas Pétreas e Exercícios",
          startSeconds: 1499,
          children: [
            { label: "Definição de cláusulas pétreas", startSeconds: 1519 },
            { label: "Alteração de direitos individuais", startSeconds: 1553 },
            { label: "Tratados internacionais de direitos humanos", startSeconds: 1689 },
            { label: "Direitos fundamentais para pessoas jurídicas", startSeconds: 1777 },
            { label: "Ação popular e direitos difusos", startSeconds: 1799 },
          ],
        },
      ],
    },
  },
  en: {
    summary: {
      thesis: "The Constitution is the supreme legal framework defining state structure and fundamental rights.",
      text:
        "The Federal Constitution, also known as the Carta Magna, serves as the supreme law of the Brazilian legal system. It organizes the state, defines powers, and establishes fundamental rights and duties. Structurally, it consists of 250 permanent articles divided into nine titles, supplemented by the Acts of Constitutional Transitional Provisions. Amendments are the only instruments capable of altering its text, holding the same hierarchical status as the Constitution itself.\n\n" +
        "Fundamental rights aim to ensure a dignified life for all. These rights are not limited to a closed list but are exemplificative, allowing for expansion through international human rights treaties. Such treaties, when approved by a special legislative rito of two rounds in each house of Congress by 3/5 of the votes, gain the status of constitutional amendments. Otherwise, they hold a supralegal status, positioned below the Constitution but above ordinary legislation.\n\n" +
        "Guarantees, such as the Public Ministry or constitutional remedies like habeas corpus, serve as essential mechanisms to protect these fundamental rights. While primarily intended for individuals, certain fundamental rights also apply to legal entities. Furthermore, the Constitution protects specific core subjects through cláusulas pétreas, which prohibit any amendment aimed at abolishing individual rights and guarantees, ensuring they remain preserved within the legal order.",
      topics: ["Constitutional Law", "Fundamental Rights", "Legal Hierarchy", "Cláusulas Pétreas", "International Treaties", "Constitutional Guarantees"],
      metrics: [],
    },
    points: [
      {
        title: "Role of the Supreme Tribunal Federal",
        startSeconds: 404,
        items: [
          {
            label: "Role of the Supremo Tribunal Federal",
            startSeconds: 421,
            text: "The Supremo Tribunal Federal guards the Constitution and gives the final word on the interpretation and application of constitutional norms.",
            evidence: "o tribunal encarregado de realizar a guarda da Constituição. É ele quem dá a última palavra a respeito da interpretação e da aplicação das normas constitucionais",
          },
        ],
      },
      {
        title: "Fundamental Rights and Guarantees",
        startSeconds: 524,
        items: [
          {
            label: "Difference between rights and guarantees",
            startSeconds: 783,
            text: "Rights are values protected by the Carta Magna, while guarantees serve as protection instruments and mechanisms for those rights, such as constitutional remedies and public institutions.",
            evidence: "As garantias, por mais que estejam ligadas aos direitos, a sua função é de servir de instrumento de proteção a estes direitos. Então, as garantias são grandes mecanismos, grandes instituições de proteção aos direitos fundamentais",
          },
        ],
      },
      {
        title: "Cláusulas Pétreas and Exercises",
        startSeconds: 1499,
        items: [
          {
            label: "Definition of Cláusulas Pétreas",
            startSeconds: 1519,
            text: "Art. 60, parágrafo 4º of the Constitution prohibits amendments tending to abolish individual rights and guarantees, which can only be altered to expand their protection.",
            evidence: "não se admite nem sequer proposta de emenda tendente a abolir, dentre outras coisas, os direitos e garantias individuais",
          },
        ],
      },
    ],
    mindMap: {
      root: "The Constitution is the supreme legal framework defining state structure and fundamental rights.",
      branches: [
        {
          label: "Introduction to Federal Constitution",
          startSeconds: 12,
          children: [
            { label: "Synonyms for the Federal Constitution", startSeconds: 102 },
            { label: "Content of the Constitution", startSeconds: 126 },
            { label: "Hierarchical position of the Constitution", startSeconds: 154 },
          ],
        },
        {
          label: "Structure and Amendments",
          startSeconds: 217,
          children: [
            { label: "Structure of the permanent part", startSeconds: 223 },
            { label: "Titles 1 to 5", startSeconds: 239 },
            { label: "Titles 6 to 9", startSeconds: 258 },
            { label: "Instrument for constitutional amendment", startSeconds: 346 },
          ],
        },
        {
          label: "Role of the Supreme Tribunal Federal",
          startSeconds: 404,
          children: [
            { label: "Role of the Supremo Tribunal Federal", startSeconds: 421 },
            { label: "Importance of STF jurisprudence", startSeconds: 435 },
          ],
        },
        {
          label: "Fundamental Rights and Guarantees",
          startSeconds: 524,
          children: [
            { label: "Structure of Fundamental Rights and Guarantees", startSeconds: 538 },
            { label: "Concept of fundamental rights", startSeconds: 623 },
            { label: "Difference between rights and guarantees", startSeconds: 783 },
            { label: "Holders of fundamental rights", startSeconds: 1006 },
            { label: "Open list of fundamental rights", startSeconds: 1148 },
          ],
        },
        {
          label: "International Treaties and Legal Status",
          startSeconds: 1162,
          children: [
            { label: "Human rights treaties status", startSeconds: 1235 },
            { label: "Constitutional status examples", startSeconds: 1409 },
            { label: "Supralegal status for treaties", startSeconds: 1435 },
          ],
        },
        {
          label: "Cláusulas Pétreas and Exercises",
          startSeconds: 1499,
          children: [
            { label: "Definition of Cláusulas Pétreas", startSeconds: 1519 },
            { label: "Foreigners and Fundamental Rights", startSeconds: 1621 },
            { label: "Approval of Human Rights Treaties", startSeconds: 1689 },
            { label: "Treaties with Constitutional Amendment Status", startSeconds: 1700 },
            { label: "Rights of Legal Entities in art. 5º", startSeconds: 1785 },
          ],
        },
      ],
    },
  },
};
