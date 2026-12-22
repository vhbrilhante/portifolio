/*
 * Confere se o chat acha a resposta certa: npm run test:chat
 * Pergunta nova que falhou no site? Coloque aqui e ajuste as palavras em
 * src/town/chat/respostas.ts.
 */
import { createServer } from "vite"

const CASOS = {
  oi: ["hi", "Olá!", "oi, tudo bem?", "hey there"],
  obrigado: ["thanks!", "valeu", "muito obrigado"],
  quem: ["are you a designer?", "por que você escolheu redes?", "who are you?", "Quem é você?", "tell me about yourself", "me fala sobre você"],
  trabalho: ["where do you work?", "onde você trabalha?", "what's your experience?", "o que você faz na seduc?", "what do you do?"],
  disponivel: ["What kind of work are you looking for?", "faz freela?", "posso te contratar?", "are you open to work?", "can I hire you?", "está disponível?", "tenho uma vaga pra você", "do you work remotely?", "are you looking for a job?"],
  projetos: ["what's your biggest achievement?", "quero ver seus projetos de rede", "what's a cool thing you made?", "what have you built?", "What have you shipped?", "quais são seus projetos?", "me mostra seus trabalhos", "show me your projcts"],
  recomenda: ["what's the project you're most proud of?", "which project should I see first?", "qual projeto você recomenda?", "what's your favorite project?", "por onde começo?"],
  radar: ["what is radar enchant?", "o que é o radar?", "do you have something about ssh attacks?"],
  qiq: ["how does qiq-wire work?", "você já fez um sniffer?", "can you read packets?"],
  redes: ["what is redes lab?", "me fala do redes lab", "which protocols do you cover?"],
  cicle: ["what is cicle?", "o projeto de lixo"],
  pangiz: ["pangiz", "o app de finanças"],
  observabilidade: ["do you know grafana?", "você mexe com logs?", "tell me about observability", "observabilidde"],
  firewall: ["have you worked with firewalls?", "já configurou vpn?"],
  experimentos: ["what do you do for fun?", "e a pirarara?"],
  skills: ["você tem experiência com redes?", "what do you like about networking?", "what are your skills?", "no que você é bom?", "o que você sabe fazer?", "do you know tcp/ip?"],
  stack: ["what's your stack?", "sabe python?", "do you use docker?", "quais ferramentas você usa?", "você programa em quê?"],
  cloud: ["why cloud?", "você conhece aws?", "do you know Azure?"],
  estudando: ["what are you learning?", "do you know kubernetes?", "e segurança?"],
  estudos: ["How long have you been studying?", "what do you study?", "qual faculdade você faz?", "quando você se forma? qual curso?", "where did you go to college?"],
  ingles: ["how is your English?", "você fala inglês?", "do you speak portuguese?"],
  curriculo: ["can I see your resume?", "me manda o currículo", "oi, você tem currículo?", "cv?"],
  contato: ["How can I send you a message?", "quero um site pra minha empresa", "bom dia, vi seu perfil e queria conversar", "como te encontro no insta", "how do I contact you?", "qual seu email?", "como falo com você?", "do you have linkedin?"],
  local: ["where are you based?", "onde você mora?", "what's your timezone?", "de onde você é?"],
  site: ["quem fez a arte da cidade?", "I love your site", "how did you make this site?", "como fez esse site?", "did you use claude?"],
  viagens: ["what's in trips?", "você gosta de viajar?"],
  bot: ["is this an AI?", "isso é um robô?", "are you a bot?"],
  particular: ["how much do you charge?", "how old are you?", "qual sua pretensão salarial? salário", "what's your phone number?", "quanto cobra?"],
  mais: ["tell me more", "conta mais", "tem link?"],
  null: ["Have you used Terraform?", "do you have a blog?", "qual o clima hoje?", "does it work?", "do you know java?", "asdfgh", "what's the capital of France?", "você gosta de pizza?", "???", "can you write a poem?", "qual o sentido da vida?"],
}
const LINGUA = [["quais são seus projetos?", "en", "pt"], ["what is your stack?", "pt", "en"], ["pangiz", "pt", "pt"], ["pangiz", "en", "en"], ["voce sabe python", "en", "pt"]]

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true } })
let erros = 0, total = 0
const confere = (nome, veio, quer) => { total++; if (veio !== quer) { erros++; console.log(`✗ ${nome}: veio ${veio}, era ${quer}`) } }
try {
  const { assunto, lingua, sugestoes } = await vite.ssrLoadModule("/src/town/chat/motor.ts")
  const { ASSUNTOS, INICIO, RESERVA } = await vite.ssrLoadModule("/src/town/chat/respostas.ts")
  for (const [id, perguntas] of Object.entries(CASOS)) for (const p of perguntas) confere(p, String(assunto(p)), id)
  for (const [p, padrao, quer] of LINGUA) confere(`língua de "${p}"`, lingua(p, padrao), quer)
  // o texto do botão precisa levar ao próprio assunto, e toda sugestão precisa existir
  for (const id of [...INICIO, ...RESERVA, ...Object.values(ASSUNTOS).flatMap((a) => a.segue)]) confere(`assunto ${id}`, id in ASSUNTOS, true)
  for (const [id, a] of Object.entries(ASSUNTOS)) if (id !== "particular" && id !== "oi") for (const l of ["en", "pt"]) confere(`botão "${a.botao[l]}"`, assunto(a.botao[l]), id)
  confere("sem repetir sugestão", sugestoes("radar", new Set(["qiq"])).includes("qiq"), false)
  confere("tudo visto", sugestoes("radar", new Set(Object.keys(ASSUNTOS))).length, 0)
} finally { await vite.close() }
console.log(`${total - erros} de ${total} certas`)
process.exit(erros ? 1 : 0)
