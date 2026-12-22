/*
 * Tudo que o chat sabe responder. É só aqui que se mexe para mudar uma
 * resposta ou criar outra; quem escolhe a resposta é o motor.ts.
 *
 * Cada assunto tem:
 *  - botao: como ele aparece nas sugestões (em minúsculas)
 *  - texto: a resposta, em primeira pessoa
 *  - nome, forte, fraco: palavras que levam até ele, em EN e PT juntas, sem
 *    acento e separadas por vírgula. "projet*" vale para projeto, projetos…
 *    nome pesa mais (coisa específica: grafana, radar); fraco sozinho não basta.
 *  - acoes: links que vêm junto
 *  - segue: assuntos sugeridos depois, em ordem. O que já foi visto não volta.
 *
 * Depois de mudar: npm run test:chat
 */
import { COPY, type Lang } from "../i18n"

export type Acao = "email" | "linkedin" | "github" | "instagram" | "curriculo" | "trabalhos" | "trips" | { projeto: string }
type Texto = Record<Lang, string>
export type Assunto = {
  botao: Texto; texto: Texto
  nome?: string; forte?: string; fraco?: string
  acoes?: Acao[]; segue: string[]
}

/** Projeto: o texto é o mesmo do card, para nunca dizer duas coisas diferentes. */
function projeto(id: string, a: Omit<Assunto, "botao" | "texto">): Assunto {
  const card = (l: Lang) => COPY[l].cards.find((c) => c.id === id)!
  return {
    botao: { en: card("en").title, pt: card("pt").title }, texto: { en: card("en").desc, pt: card("pt").desc },
    ...a, acoes: [...(card("en").href ? [{ projeto: id }] : []), ...(a.acoes ?? ["trabalhos" as const])],
  }
}

export const ASSUNTOS: Record<string, Assunto> = {
  oi: {
    botao: { en: "say hi", pt: "dizer oi" },
    texto: { en: "Hey! Good to have you here. What do you want to know?", pt: "Oi! Que bom te ver por aqui. O que você quer saber?" },
    forte: "hi, hello, hey, hii, yo, good morning, good afternoon, good evening, oi, ola, opa, eai, e ai, fala, salve, bom dia, boa tarde, boa noite, tudo bem, how are you",
    segue: ["quem", "projetos", "disponivel"],
  },
  obrigado: {
    botao: { en: "thanks", pt: "obrigado" },
    texto: { en: "Thank you for reading. If you want to keep talking, my inbox is open.", pt: "Eu que agradeço a visita. Se quiser continuar a conversa, é só mandar um e-mail." },
    forte: "thanks, thank you, thx, bye, goodbye, obrigad*, valeu, vlw, tchau, ate mais, brigad*",
    acoes: ["email", "linkedin"], segue: ["curriculo", "projetos", "viagens"],
  },
  quem: {
    botao: { en: "who are you?", pt: "quem é você?" },
    texto: {
      en: "I’m Victor, a network intern and Computer Science student from Porto Velho, Brazil. I got curious about what runs behind the screen, and now I like fixing logs nobody reads and alerts nobody trusts.",
      pt: "Sou o Victor, estagiário de redes e estudante de Ciência da Computação em Porto Velho. Fiquei curioso com o que roda atrás da tela, e hoje gosto de resolver log que ninguém lê e alerta em que ninguém confia.",
    },
    forte: "who are you, who is victor, about you, about yourself, about victor, introduce yourself, your background, your story, quem e voce, quem e victor, quem e o victor, quem e vc, sobre voce, sobre vc, se apresent*, sua historia, quem esta falando, designer, developer, engineer, desenvolvedor, engenheiro, why did you choose, voce escolheu",
    fraco: "who, about, victor, quem, sobre, background, bio",
    segue: ["trabalho", "projetos", "skills", "local"],
  },
  trabalho: {
    botao: { en: "where do you work?", pt: "onde você trabalha?" },
    texto: {
      en: "Since August 2026 I’m a network intern at SEDUC-RO, the Rondônia State Department of Education. I work with observability, support and labs.",
      pt: "Desde agosto de 2026 sou estagiário de redes na SEDUC-RO, a Secretaria de Educação de Rondônia. Trabalho com observabilidade, suporte e laboratórios.",
    },
    nome: "seduc*", forte: "work at, where do you work, your job, current job, your role, experience, internship, intern, company, trabalha, trabalhou, trabalhando, trabalho atual, emprego atual, experiencia*, estagi*, empresa, cargo, faz da vida, what do you do",
    fraco: "work, job, trabalh*, emprego",
    acoes: ["curriculo", "linkedin"], segue: ["observabilidade", "skills", "disponivel"],
  },
  disponivel: {
    botao: { en: "are you open to work?", pt: "está aberto a vagas?" },
    texto: {
      en: "Yes, I’m open to cloud roles. I’m also finishing Computer Science, until 2028, so tell me about the schedule and the team. Email is the best way.",
      pt: "Sim, estou aberto a vagas de cloud. Também estou terminando Ciência da Computação, até 2028, então me conta do horário e da equipe. O melhor caminho é o e-mail.",
    },
    nome: "hire, hiring, freela*, recruit*, recrut*", forte: "open to work, open to, available, availability, opportunit*, position, vacanc*, disponivel, disponibilidade, contrat*, vaga, vagas, oportunidade*, aberto a, looking for, job offer, procurando emprego, remote*, remoto",
    acoes: ["email", "curriculo", "linkedin"], segue: ["cloud", "skills", "ingles"],
  },
  projetos: {
    botao: { en: "what have you built?", pt: "o que você já fez?" },
    texto: {
      en: "Mostly things that show what a network is doing. radar enchant maps live server traffic, qiq-wire reads packets by hand and redes lab teaches 49 protocols. There are also cicle and pangiz, on the product side.",
      pt: "Quase tudo que fiz mostra o que a rede está fazendo. O radar enchant mapeia o tráfego do servidor ao vivo, o qiq-wire lê pacotes à mão e o redes lab ensina 49 protocolos. Tem também o cicle e o pangiz, mais para produto.",
    },
    forte: "project*, projet*, portfolio, portifolio, built, build, shipped, case study, case studies, trabalhos, your work, ja fez, ja criou, construiu, desenvolveu, you made, achievement*, conquista*",
    fraco: "made, create*, fez, criou, show me, mostra",
    acoes: ["trabalhos", "github"], segue: ["recomenda", "radar", "qiq", "redes"],
  },
  recomenda: {
    botao: { en: "which one should I see first?", pt: "qual eu vejo primeiro?" },
    texto: {
      en: "It depends on what you like. For something live, open radar enchant. For low level networking, qiq-wire. For studying, redes lab. If you care more about product, go with cicle.",
      pt: "Depende do que você curte. Para ver algo ao vivo, abre o radar enchant. Para rede em baixo nível, o qiq-wire. Para estudar, o redes lab. Se você liga mais para produto, vai de cicle.",
    },
    nome: "recommend*, recomend*, suggest*, suger*, indica", forte: "see first, start with, favorite, favourite, best project, most proud, proudest, vejo primeiro, ver primeiro, comeco por, por onde comec*, favorito, preferido, melhor projeto, mais orgulh*, what should i",
    fraco: "first, best, primeiro, melhor",
    segue: ["radar", "qiq", "redes", "cicle"],
  },
  radar: projeto("radar", {
    nome: "radar*, enchant", forte: "globe, globo, ssh, attack*, ataque*, invas*, break in, loki, live traffic, trafego", segue: ["observabilidade", "qiq", "firewall"],
  }),
  qiq: projeto("qiq", {
    nome: "qiq*, sniffer", forte: "packet*, pacote*, raw socket*, wireshark, parser*, ethernet", segue: ["redes", "radar", "skills"],
  }),
  redes: projeto("redes", {
    nome: "redes lab, network topology", forte: "protocol*, vlan*, topolog*, study site, site de estudo*", segue: ["qiq", "estudos", "firewall"],
  }),
  cicle: projeto("cicle", {
    nome: "cicle, cycle", forte: "waste, recycl*, residuo*, lixo, recicla*, computer vision, visao computacional, camera, accessib*, acessib*", segue: ["pangiz", "projetos", "site"],
  }),
  pangiz: projeto("pangiz", {
    nome: "pangiz", forte: "finance*, financ*, invest*, money app, dinheiro", segue: ["cicle", "stack", "projetos"],
  }),
  observabilidade: projeto("observability", {
    nome: "observab*, grafana, elasticsearch, elastic, kibana", forte: "log, logs, monitor*, dashboard*, alert*", segue: ["radar", "cloud", "firewall"],
  }),
  firewall: projeto("firewall", {
    nome: "firewall*, vpn, vpns", forte: "tunnel*, tunel, tuneis, ipsec", segue: ["observabilidade", "estudando", "radar"],
  }),
  experimentos: projeto("experiments", {
    nome: "pirarara, catfish, manta, arraia, mascot*", forte: "experiment*, for fun, por diversao, hobby, hobbies, 3d", segue: ["site", "viagens", "projetos"],
  }),
  skills: {
    botao: { en: "what are you good at?", pt: "no que você é bom?" },
    texto: {
      en: "Hands-on: log stacks, firewall policy, VPN, reading packets and containers with Docker. On the network side, TCP/IP, subnetting, DNS, DHCP and TLS. I’m still learning cloud, hyperconvergence, orchestration and security.",
      pt: "Na prática: stack de logs, política de firewall, VPN, leitura de pacotes e containers com Docker. Em redes, TCP/IP, sub-redes, DNS, DHCP e TLS. Ainda estou estudando cloud, hiperconvergência, orquestração e segurança.",
    },
    nome: "tcp*, dns, dhcp, tls, subnet*, sub rede*", forte: "skill*, experience with, experiencia com, habilidade*, good at, strength*, strong at, know how, what do you know, o que voce sabe, o que vc sabe, voce e bom, vc e bom, pontos fortes, competencia*, network*, rede, redes, infra*",
    acoes: ["curriculo"], segue: ["stack", "observabilidade", "estudando"],
  },
  stack: {
    botao: { en: "what tools do you use?", pt: "quais ferramentas você usa?" },
    texto: {
      en: "For logs, Grafana, Elasticsearch, Loki and Azure. For servers, Linux, Docker, nginx and Apache. For code, Python, TypeScript, React, Next.js and PostgreSQL, always with Git.",
      pt: "Para logs, Grafana, Elasticsearch, Loki e Azure. Nos servidores, Linux, Docker, nginx e Apache. No código, Python, TypeScript, React, Next.js e PostgreSQL, sempre com Git.",
    },
    nome: "docker*, linux, ubuntu, windows, nginx, apache, traefik, python, typescript, react, next js, nextjs, postgres*, tailwind, container*, git",
    forte: "stack, tool*, ferramenta*, tecnologia*, technolog*, program*, language do you code, linguage*, coding, code in, framework*, codigo, software",
    acoes: ["github"], segue: ["qiq", "pangiz", "cloud"],
  },
  cloud: {
    botao: { en: "why cloud?", pt: "por que cloud?" },
    texto: {
      en: "It’s where I’m heading. I come from networks and logs, and cloud is where both meet. I’m starting with Azure, which I already use in the log stack.",
      pt: "É para onde estou indo. Venho de redes e logs, e em cloud os dois se encontram. Estou começando pela Azure, que já uso na stack de logs.",
    },
    nome: "cloud, azure, aws, gcp, google cloud, nuvem", forte: "devops, sre",
    segue: ["estudando", "observabilidade", "disponivel"],
  },
  estudando: {
    botao: { en: "what are you learning now?", pt: "o que você está estudando?" },
    texto: {
      en: "Cloud first, starting with Azure. Next to it, the basics of hyperconvergence, orchestration (running many servers as one) and cybersecurity, the other side of the firewall.",
      pt: "Cloud em primeiro lugar, começando pela Azure. Junto com isso, o básico de hiperconvergência, orquestração (vários servidores como se fossem um) e cibersegurança, o outro lado do firewall.",
    },
    nome: "kubernetes, k8s, hci, hyperconverg*, hiperconverg*, orchestrat*, orquestra*, cyber*, ciber*", forte: "learning, aprendendo, estudando, security, seguranca, next step*, proximo passo, proximos passos, goal*, objetivo*, future, futuro",
    segue: ["cloud", "estudos", "redes"],
  },
  estudos: {
    botao: { en: "what do you study?", pt: "o que você cursa?" },
    texto: {
      en: "Computer Science at Afya São Lucas, in Porto Velho. I started in 2025, I’m about halfway through, and I finish in 2028.",
      pt: "Ciência da Computação na Afya São Lucas, em Porto Velho. Comecei em 2025, estou mais ou menos na metade e termino em 2028.",
    },
    nome: "afya, sao lucas", forte: "university, college, degree, education, school, graduat*, you study, computer science, faculdade, universidade, curso, cursa, formacao, formad*, graduacao, formatura, ciencia da computacao, voce estuda, been studying, semestre",
    fraco: "study, estuda",
    segue: ["estudando", "ingles", "trabalho"],
  },
  ingles: {
    botao: { en: "how is your English?", pt: "como é seu inglês?" },
    texto: {
      en: "B2 on Cambridge Linguaskill, with an average of 173 and C1 in listening. The certificate is available on request. Portuguese is my native language.",
      pt: "B2 no Cambridge Linguaskill, com média 173 e C1 em listening. O certificado eu mando sob pedido. Português é minha língua nativa.",
    },
    nome: "english, ingles, cambridge, linguaskill", forte: "certificat*, certificad*, idioma*, portuguese, portugues, speak, you fluent, fluente, spanish, espanhol",
    acoes: ["email"], segue: ["curriculo", "disponivel", "estudos"],
  },
  curriculo: {
    botao: { en: "can I see your resume?", pt: "posso ver seu currículo?" },
    texto: { en: "Sure, it’s one page, in PDF.", pt: "Claro, é uma página, em PDF." },
    nome: "resume, cv, curriculo, curriculum, pdf",
    acoes: ["curriculo", "linkedin"], segue: ["trabalho", "skills", "contato"],
  },
  contato: {
    botao: { en: "how do I reach you?", pt: "como falo com você?" },
    texto: { en: "Email is the best way. I’m also on LinkedIn, GitHub and Instagram.", pt: "O melhor caminho é o e-mail. Também estou no LinkedIn, no GitHub e no Instagram." },
    nome: "linkedin, github, instagram, insta, quero um site, minha empresa, need a site, need a website, my company, my business, orcamento, quote", forte: "email, e mail, mail, contact*, contat*, reach you, reach out, get in touch, talk to you, message you, falo com, falar com, te chamo, meeting, call you, send you, conversar, reuniao, social media, redes sociais, whatsapp, telegram",
    acoes: ["email", "linkedin", "github", "instagram"], segue: ["curriculo", "disponivel", "projetos"],
  },
  local: {
    botao: { en: "where are you based?", pt: "onde você mora?" },
    texto: {
      en: "Porto Velho, capital of Rondônia, in the Brazilian Amazon. The three water towers in the footer are a city landmark. We’re at UTC−4.",
      pt: "Porto Velho, capital de Rondônia. As três caixas d’água no rodapé são um símbolo da cidade. Aqui é UTC−4, uma hora a menos que Brasília.",
    },
    nome: "porto velho, rondonia, water tower*, caixa* d agua, caixas dagua", forte: "where are you, based, live in, you live, located, location, city, timezone, time zone, brazil, onde mora, voce mora, onde voce e, onde vc, onde fica, cidade, fuso, brasil, de onde",
    segue: ["quem", "viagens", "trabalho"],
  },
  site: {
    botao: { en: "how did you make this site?", pt: "como você fez este site?" },
    texto: {
      en: "React, TypeScript, Tailwind and Vite, with three.js for the 3D journal, built together with Claude Code. The town in the footer is pixel art, and the birds fly if you bother them.",
      pt: "React, TypeScript, Tailwind e Vite, com three.js no journal em 3D, feito junto com o Claude Code. A cidade do rodapé é em pixel art, e os pássaros voam se você mexer com eles.",
    },
    nome: "claude*, three js, threejs, pixel art, arte", forte: "this site, this website, this page, your site, your website, este site, esse site, seu site, esta pagina, essa pagina, birds, passaros, town, art, desenhou",
    acoes: ["github"], segue: ["experimentos", "viagens", "bot"],
  },
  viagens: {
    botao: { en: "what’s in trips?", pt: "o que tem em trips?" },
    texto: {
      en: "A 3D travel journal you can open and flip, with a jade pendant hanging from it. The pages are still samples; the real trips come next.",
      pt: "Um journal de viagens em 3D que dá para abrir e folhear, com um pingente de jade pendurado. As páginas ainda são de exemplo; as viagens de verdade vêm depois.",
    },
    nome: "trip, trips, travel*, viage*, viaj*, journal, pendant, pingente, jade", acoes: ["trips"], segue: ["local", "experimentos", "site"],
  },
  bot: {
    botao: { en: "am I talking to an AI?", pt: "estou falando com uma IA?" },
    texto: {
      en: "No, and it’s not me live either. These are ready-made answers, picked by the words in your question. Nothing you type leaves this page unless you send the email.",
      pt: "Não, e também não sou eu ao vivo. São respostas prontas, escolhidas pelas palavras da sua pergunta. Nada do que você digita sai desta página, a não ser que você mande o e-mail.",
    },
    nome: "chatbot, chatgpt, gpt, bot, robot, robo", forte: "ai, ia, artificial intelligence, inteligencia artificial, are you real, real person, are you human, voce e real, pessoa de verdade, humano, privacy, privacidade, this chat, esse chat, este chat",
    acoes: ["email"], segue: ["site", "quem", "contato"],
  },
  particular: {
    botao: { en: "personal details", pt: "dados pessoais" },
    texto: { en: "I’d rather not put that on a public page. Send me an email and we can talk about it.", pt: "Isso eu prefiro não deixar numa página pública. Me manda um e-mail e a gente conversa." },
    nome: "salary, salario, pretensao, how old, quantos anos, idade, phone, telefone, celular, cpf, girlfriend, boyfriend, namorad*, casado, married, home address, endereco", forte: "birthday, aniversario, your age, rate, charge, price, pricing, quanto cobra, quanto custa, preco",
    acoes: ["email"], segue: ["disponivel", "curriculo", "quem"],
  },
}

/** Os três botões que abrem a conversa. */
export const INICIO = ["projetos", "skills", "disponivel"]

/** Quando os próximos assuntos acabam, as sugestões saem daqui. */
export const RESERVA = ["projetos", "trabalho", "skills", "disponivel", "curriculo", "recomenda", "cloud", "site", "viagens", "local", "contato"]

/** Pedido de "mais": continua no assunto anterior. */
export const MAIS = "more, tell me more, more details, go on, and then, continue, link, mais, fala mais, conta mais, me conta mais, mais detalhes, continua, e depois"

/** Palavras que só servem para saber em que língua veio a pergunta. */
export const PISTAS: Record<Lang, string> = {
  en: "the, you, your, what, how, where, who, is, are, do, does, did, can, i, with, have, which, why, when, about, tell, me, my, and, of, to, hi, hello, hey, thanks, any",
  pt: "o, os, as, voce, vc, seu, sua, seus, suas, que, como, onde, quem, e, sao, faz, fez, posso, eu, com, tem, qual, quais, por, quando, sobre, conta, meu, um, uma, do, da, de, no, na, para, pra, oi, ola, obrigado, valeu, esta, ja, quero, quanto, quantos, seria, sabe, trabalha, projetos, mora",
}
