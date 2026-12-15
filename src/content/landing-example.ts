import type { Locale } from "../lib/i18n/config";
import type { InsightSection, MindMap, Summary, TranscriptBlock } from "../types/submission";

// The video the landing page shows, as the product analyzed it, once in each language. Nobody wrote or corrected these
// sentences and nobody may: to show something else, choose other points or another video. The quotes are the words of
// the transcript. Only a passage of it is here, because the video belongs to somebody else.
//
// This file is written by `scripts/landing-example.mjs` in the workspace, from the product's own answers: change what
// is shown there, never here.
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
  id: "6Gi4_GJXO4I",
  title: "Guerra Fria - EUA vs URSS / Nostalgia HISTÓRIA",
  channel: "Canal Nostalgia",
  lang: "pt-BR",
  openingSeconds: 779,
  duration: 3430,
};

export const PASSAGE: TranscriptBlock[] = [
  { time: "12:30", text: "Mas tem uma coisa que marcou o início" },
  { time: "12:32", text: "dessas pesquisas. Os dois lados" },
  { time: "12:34", text: "começaram a mandar animais pro espaço." },
  { time: "12:36", text: "Eu não sei se vocês se lembram das suas" },
  { time: "12:37", text: "aulas de história, mas o nome Laica, te" },
  { time: "12:39", text: "lembra alguma coisa? Primeira cadela a" },
  { time: "12:42", text: "ir para o espaço. Laica foi a cachorra" },
  { time: "12:44", text: "que viajou em um foguete soviético." },
  { time: "12:46", text: "Inclusive, muita gente acha que ela foi" },
  { time: "12:47", text: "o primeiro animal a participar de uma" },
  { time: "12:48", text: "missão espacial. Mas calma, porque não" },
  { time: "12:51", text: "foi. Os primeiros animais que viajaram" },
  { time: "12:53", text: "para o espaço foram esses daqui, ó." },
  { time: "12:59", text: "É moscas. Em 1947, os Estados Unidos" },
  { time: "13:02", text: "queriam estudar os efeitos da radiação" },
  { time: "13:04", text: "em altas altitudes. E eles colocaram" },
  { time: "13:06", text: "então moscas em um foguete que subiu 110" },
  { time: "13:09", text: "km de altura. E velho, o mais" },
  { time: "13:11", text: "impressionante é que as moscas voltaram" },
  { time: "13:13", text: "viva pra Terra." },
];

export const ANALYSIS: Record<Locale, LandingAnalysis> = {
  "pt-br": {
    summary: {
      thesis: "A corrida espacial entre EUA e URSS impulsionou avanços tecnológicos e a exploração lunar.",
      text: "A exploração espacial teve raízes na tecnologia de foguetes desenvolvida pela Alemanha nazista, como o míssil V2, que alcançou o espaço em 1944. Após a Segunda Guerra Mundial, Estados Unidos e União Soviética capturaram essa tecnologia e cientistas alemães, como Werner Von Brown, para iniciar a corrida armamentista e espacial. A competição tornou-se um símbolo de superioridade ideológica, levando ao lançamento do satélite Sputnik pela União Soviética em 1957, o que gerou a crise do Sputnik nos Estados Unidos.\n\nEm resposta, os Estados Unidos criaram a NASA em 1958 e intensificaram investimentos em educação e pesquisa. A União Soviética manteve a liderança inicial com o envio de animais, como a cadela Laica, e o voo de Yuri Gagarin em 1961, o primeiro homem no espaço. O presidente John Kennedy então estabeleceu a meta de levar um homem à Lua até o final da década de 1960, transformando a corrida espacial em uma disputa direta pelo pouso lunar.\n\nApesar de tragédias como o incêndio da Apollo 1 e a morte de Vladimir Komarov na Soyuz 1, ambos os países avançaram com programas como Gemini e Voskhod. Em 1969, a missão Apollo 11, com Neil Armstrong e Buzz Aldrin, realizou o primeiro pouso humano na Lua. Esse feito encerrou a corrida espacial, embora a exploração tenha continuado com missões subsequentes e, posteriormente, com a cooperação internacional na Estação Espacial Internacional, deixando um legado tecnológico duradouro.",
      topics: ["Corrida Espacial", "Guerra Fria", "Programa Apollo", "Programa Vostok", "Tecnologia de Foguetes", "Exploração Lunar"],
      metrics: [],
    },
    points: [
      {
        title: "Primeiros animais e satélites no espaço",
        startSeconds: 750,
        items: [
          {
            label: "Primeiros animais enviados ao espaço",
            startSeconds: 779,
            text: "Em 1947, os Estados Unidos enviaram moscas em um foguete que atingiu 110 km de altura para estudar os efeitos da radiação, sendo os primeiros animais a viajar ao espaço e retornar vivos.",
            evidence: "Em 1947, os Estados Unidos queriam estudar os efeitos da radiação em altas altitudes. E eles colocaram então moscas em um foguete que subiu 110 km de altura",
          },
        ],
      },
      {
        title: "Meta de Kennedy e a corrida lunar",
        startSeconds: 1671,
        items: [
          {
            label: "Meta de John Kennedy para a Lua",
            startSeconds: 1699,
            text: "Em 25 de maio de 1961, John Kennedy anunciou que os Estados Unidos enviariam um homem à lua e o trariam de volta em segurança até o final da década.",
            evidence: "Em 25 de maio de 61, fez um discurso que entrou pra história anunciando que até o final da década os Estados Unidos iam mandar um homem pra lua e trazê-lo de volta em segurança",
          },
        ],
      },
      {
        title: "Pouso na Lua e teorias da conspiração",
        startSeconds: 2610,
        items: [
          {
            label: "Fim do programa Apollo",
            startSeconds: 3208,
            text: "As missões tripuladas até a Lua foram canceladas após o programa Apollo devido ao alto custo, tornando os americanos os únicos a pisarem lá.",
            evidence: "Mas depois do programa Apollo, as missões até a lua foram canceladas por causa do seu alto custo. Então, até hoje os americanos foram os únicos que pisaram na lua",
          },
        ],
      },
    ],
    mindMap: {
      root: "A corrida espacial entre EUA e URSS impulsionou avanços tecnológicos e a exploração lunar.",
      branches: [
        {
          label: "Origens nazistas e a corrida espacial",
          startSeconds: 11,
          children: [
            { label: "Filme Viagem à Lua de 1902", startSeconds: 112 },
            { label: "Mísseis A4 e V2 nazistas", startSeconds: 274 },
            { label: "Velocidade e altitude do V2", startSeconds: 300 },
            { label: "Linha de Karman e o espaço", startSeconds: 320 },
          ],
        },
        {
          label: "Guerra Fria e a corrida armamentista",
          startSeconds: 331,
          children: [
            { label: "Divisão política do pós-guerra", startSeconds: 342 },
            { label: "Corrida por tecnologia alemã", startSeconds: 414 },
            { label: "Corrida armamentista e medo", startSeconds: 527 },
            { label: "Tecnologia de foguetes", startSeconds: 652 },
          ],
        },
        {
          label: "Primeiros animais e satélites no espaço",
          startSeconds: 750,
          children: [
            { label: "Primeiros animais enviados ao espaço", startSeconds: 779 },
            { label: "Cachorros retornam sãos e salvos", startSeconds: 823 },
            { label: "Primeiro míssil intercontinental", startSeconds: 943 },
            { label: "Lançamento do Sputnik", startSeconds: 961 },
          ],
        },
        {
          label: "Criação da NASA e a crise do Sputnik",
          startSeconds: 1077,
          children: [
            { label: "Lançamento do Explorer One", startSeconds: 1273 },
            { label: "Criação da NASA", startSeconds: 1308 },
            { label: "Missão Luna 2", startSeconds: 1406 },
            { label: "Missão Luna 3", startSeconds: 1423 },
          ],
        },
        {
          label: "Primeiro homem no espaço",
          startSeconds: 1452,
          children: [
            { label: "Primeiro homem a ir ao espaço", startSeconds: 1517 },
            { label: "A frase famosa de Yuri Gagarin", startSeconds: 1575 },
          ],
        },
        {
          label: "Meta de Kennedy e a corrida lunar",
          startSeconds: 1671,
          children: [
            { label: "Meta de John Kennedy para a Lua", startSeconds: 1699 },
            { label: "Proposta de união espacial", startSeconds: 1840 },
          ],
        },
        {
          label: "Programas Gemini e Voskhod",
          startSeconds: 1939,
          children: [
            { label: "Programa Voskhod e lançamento sem roupas", startSeconds: 1983 },
            { label: "Primeiro passeio espacial da história", startSeconds: 2054 },
            { label: "Primeiro passeio espacial americano", startSeconds: 2243 },
            { label: "Acoplamento e recorde de permanência", startSeconds: 2246 },
            { label: "Tratado do Espaço Exterior", startSeconds: 2327 },
          ],
        },
        {
          label: "Tragédias e o programa Apollo",
          startSeconds: 2362,
          children: [
            { label: "Objetivo do programa Apollo", startSeconds: 2371 },
            { label: "Incêndio da Apollo 1", startSeconds: 2389 },
            { label: "Acidente da Soyuz 1", startSeconds: 2483 },
            { label: "Missão Apollo 8", startSeconds: 2572 },
          ],
        },
        {
          label: "Pouso na Lua e teorias da conspiração",
          startSeconds: 2610,
          children: [
            { label: "Decolagem e tripulação da Apollo 11", startSeconds: 2627 },
            { label: "Primeiro passo na Lua", startSeconds: 2744 },
            { label: "Condições e espelho na Lua", startSeconds: 2822 },
            { label: "Teorias da conspiração e Kubrick", startSeconds: 2987 },
            { label: "Fim do programa Apollo", startSeconds: 3208 },
          ],
        },
      ],
    },
  },
  en: {
    summary: {
      thesis: "The space race between superpowers drove technological advancements and successfully placed humans on the Moon.",
      text: "During World War II, Nazi Germany developed advanced rocket technology, specifically the V2 missile, which reached 100 km in altitude and crossed the Kármán line into space. Following the war, both the United States and the Soviet Union captured German scientists and hardware. Werner Von Braun joined the United States, while Sergei Korolev led Soviet efforts using research facilities located in Germany. This technological foundation catalyzed the Cold War arms race and the subsequent space competition between the two global superpowers.\n\nThe Soviet Union achieved early victories by launching the first intercontinental ballistic missile, the R7, and putting Sputnik 1 into Earth orbit in 1957. The Soviets also launched Laika into space and achieved the first lunar impact with Luna 2, as well as photographing the far side of the Moon with Luna 3. In response, the United States established NASA in 1958, launched Explorer One, and initiated the Mercury and Gemini programs to develop orbital and spacewalk capabilities.\n\nSoviet cosmonaut Yuri Gagarin became the first human in space aboard Vostok 1 in 1961, and Alexei Leonov performed the first spacewalk during Voskhod 2. President John Kennedy committed the United States to landing a man on the Moon by the end of the decade. Despite setbacks like the Apollo 1 fire, the American Apollo program advanced through orbital tests until Apollo 11 successfully transported Neil Armstrong, Buzz Aldrin, and Michael Collins to the Moon.\n\nOn July 20, 1969, Neil Armstrong and Buzz Aldrin landed the lunar module Eagle in the Sea of Tranquility, becoming the first humans to walk on the lunar surface. They planted an American flag, deployed a laser ranging retroreflector, and collected soil samples before returning safely to Earth. Subsequent Apollo missions continued lunar exploration until the program ended due to high costs, leaving a legacy of technological progress that influences modern space exploration.",
      topics: ["Space Race", "Cold War", "V2 missile", "Sputnik", "Apollo 11", "Lunar landing"],
      metrics: [],
    },
    points: [
      {
        title: "Early Animals in Space and Intercontinental Missiles",
        startSeconds: 752,
        items: [
          {
            label: "First animals in space",
            startSeconds: 779,
            text: "The first animals sent into space were flies launched by the United States in 1947 to study radiation effects at 110 km of altitude, and they returned alive.",
            evidence: "Em 1947, os Estados Unidos queriam estudar os efeitos da radiação em altas altitudes. E eles colocaram então moscas em um foguete que subiu 110 km de altura",
          },
        ],
      },
      {
        title: "The American Response and the Gemini Program",
        startSeconds: 1607,
        items: [
          {
            label: "Kennedy's lunar landing goal",
            startSeconds: 1699,
            text: "Following the global impact of Yuri Gagarin's flight, John Kennedy committed the United States to landing a man on the moon and returning him safely before the end of the 1960s.",
            evidence: "Em 25 de maio de 61, fez um discurso que entrou pra história anunciando que até o final da década os Estados Unidos iam mandar um homem pra lua e trazê-lo de volta em segurança",
          },
        ],
      },
      {
        title: "Conspiracy Theories and the Legacy of the Space Race",
        startSeconds: 2937,
        items: [
          {
            label: "Cancellation of Apollo missions",
            startSeconds: 3208,
            text: "Following the Apollo program, missions to the moon were cancelled due to their high cost, leaving Americans as the only ones who have walked on the moon.",
            evidence: "Mas depois do programa Apollo, as missões até a lua foram canceladas por causa do seu alto custo. Então, até hoje os americanos foram os únicos que pisaram na lua",
          },
        ],
      },
    ],
    mindMap: {
      root: "The space race between superpowers drove technological advancements and successfully placed humans on the Moon.",
      branches: [
        {
          label: "Fascination with the Moon and Nazi Rocket Technology",
          startSeconds: 11,
          children: [
            { label: "First science fiction film about space", startSeconds: 112 },
            { label: "Nazi rocket research as a foundation", startSeconds: 219 },
            { label: "Development of the V2 missile", startSeconds: 272 },
            { label: "V2 speed and altitude milestone", startSeconds: 300 },
          ],
        },
        {
          label: "The Cold War and the Post-War Division of Technology",
          startSeconds: 329,
          children: [
            { label: "Post-war political division of the world", startSeconds: 329 },
            { label: "Capture of Nazi rocket technology", startSeconds: 476 },
            { label: "Soviet atomic bomb development", startSeconds: 560 },
            { label: "First photographs of Earth from space", startSeconds: 676 },
            { label: "Development of advanced post-war rockets", startSeconds: 729 },
          ],
        },
        {
          label: "Early Animals in Space and Intercontinental Missiles",
          startSeconds: 752,
          children: [
            { label: "First animals in space", startSeconds: 779 },
            { label: "First dogs to return safely", startSeconds: 823 },
            { label: "First intercontinental ballistic missile", startSeconds: 943 },
          ],
        },
        {
          label: "Sputnik and the American Reaction",
          startSeconds: 963,
          children: [
            { label: "First satellite launch", startSeconds: 963 },
            { label: "American satellite launch failure", startSeconds: 1121 },
            { label: "Second Soviet satellite", startSeconds: 1168 },
            { label: "First American satellite launch", startSeconds: 1273 },
            { label: "Creation of NASA", startSeconds: 1308 },
          ],
        },
        {
          label: "Soviet Lunar Probes and the First Human in Space",
          startSeconds: 1380,
          children: [
            { label: "Luna 2 lunar impact", startSeconds: 1406 },
            { label: "Luna 3 lunar photography", startSeconds: 1425 },
            { label: "Yuri Gagarin first human spaceflight", startSeconds: 1517 },
            { label: "Gagarin's view of Earth", startSeconds: 1571 },
          ],
        },
        {
          label: "The American Response and the Gemini Program",
          startSeconds: 1607,
          children: [
            { label: "Kennedy's lunar landing goal", startSeconds: 1699 },
            { label: "Soviet Voskhod 1 mission", startSeconds: 1983 },
            { label: "First human spacewalk", startSeconds: 2054 },
            { label: "Gemini program advancements", startSeconds: 2246 },
            { label: "Outer Space Treaty of 1967", startSeconds: 2331 },
          ],
        },
        {
          label: "The Apollo 1 Tragedy and Soviet Setbacks",
          startSeconds: 2362,
          children: [
            { label: "Apollo 1 tragedy", startSeconds: 2410 },
            { label: "Soyuz 1 fatal mission", startSeconds: 2488 },
            { label: "Apollo 8 lunar orbit", startSeconds: 2572 },
          ],
        },
        {
          label: "Apollo 11 and the Historic Lunar Landing",
          startSeconds: 2615,
          children: [
            { label: "Apollo 11 Crew and Launch", startSeconds: 2617 },
            { label: "Landing Site and First Steps", startSeconds: 2673 },
            { label: "Lunar Surface Activities", startSeconds: 2775 },
            { label: "Return and Quarantine", startSeconds: 2859 },
          ],
        },
        {
          label: "Conspiracy Theories and the Legacy of the Space Race",
          startSeconds: 2937,
          children: [
            { label: "Conspiracy theories about the moon landing", startSeconds: 2987 },
            { label: "Explanations for flag and photos", startSeconds: 3021 },
            { label: "Cancellation of Apollo missions", startSeconds: 3208 },
            { label: "International Space Station cooperation", startSeconds: 3282 },
          ],
        },
      ],
    },
  },
};
