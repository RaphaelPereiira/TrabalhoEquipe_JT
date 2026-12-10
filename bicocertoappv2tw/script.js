"use strict";

const porId = (id) => document.getElementById(id);

const CHAVES = {
  contas: "bicoCerto.v1.contas",
  anuncios: "bicoCerto.v1.anuncios",
  avaliacoes: "bicoCerto.v1.avaliacoes",
  sessao: "bicoCerto.v1.sessao"
};

const categorias = [
  "Descarregador", "Pedreiro", "Encanador", "Pintor", "Servente"
];

const nomesDosPerfis = {
  contratante: "Contratante",
  prestador: "Prestador"
};

// Profissionais que já aparecem no catálogo inicial.
const exemplos = [
  {
    id: "ex-1", nome: "João Carlos", profissao: "Descarregador",
    cidade: "Aracaju", preco: "R$ 150/dia", idade: 34, experiencia: 8,
    telefone: "5579999990001", disponibilidade: "Disponível hoje",
    descricao: "Profissional ágil e cuidadoso, com experiência em descarga de materiais pesados e organização de canteiros de obra.",
    servicos: ["Descarga de cimento", "Mudanças", "Organização de materiais"]
  },
  {
    id: "ex-2", nome: "Marcos Oliveira", profissao: "Pedreiro",
    cidade: "Nossa Senhora do Socorro", preco: "R$ 220/dia", idade: 42,
    experiencia: 17, telefone: "5579999990002",
    disponibilidade: "Disponível esta semana",
    descricao: "Pedreiro especializado em reformas residenciais, com acabamento caprichado e compromisso com o prazo combinado.",
    servicos: ["Reformas", "Alvenaria", "Pisos e revestimentos"]
  },
  {
    id: "ex-3", nome: "Rafael Santos", profissao: "Encanador",
    cidade: "Aracaju", preco: "R$ 250/dia", idade: 29, experiencia: 7,
    telefone: "5579999990003", disponibilidade: "Disponível amanhã",
    descricao: "Atendimento residencial para instalações e reparos hidráulicos, com diagnóstico claro antes do serviço.",
    servicos: ["Instalações hidráulicas", "Caça-vazamento", "Troca de torneiras"]
  },
  {
    id: "ex-4", nome: "Paulo Henrique", profissao: "Servente",
    cidade: "São Cristóvão", preco: "R$ 100/dia", idade: 26, experiencia: 4,
    telefone: "5579999990004", disponibilidade: "Disponível hoje",
    descricao: "Ajudante de obra responsável, pontual e acostumado a apoiar equipes em serviços de pequeno e médio porte.",
    servicos: ["Preparo de massa", "Limpeza de obra", "Apoio em alvenaria"]
  },
  {
    id: "ex-5", nome: "André Luiz", profissao: "Pintor",
    cidade: "Aracaju", preco: "R$ 1.800/empreitada", idade: 38, experiencia: 12,
    telefone: "5579999990005", disponibilidade: "Agenda a partir de segunda",
    descricao: "Pintor residencial com foco em preparação de paredes, pintura interna e entrega de ambientes limpos e bem acabados.",
    servicos: ["Pintura interna", "Massa corrida", "Texturas"]
  },
  {
    id: "ex-6", nome: "Carlos Eduardo", profissao: "Pedreiro",
    cidade: "Barra dos Coqueiros", preco: "R$ 240/dia", idade: 45,
    experiencia: 21, telefone: "5579999990006",
    disponibilidade: "Disponível em 3 dias",
    descricao: "Profissional experiente em construção e reforma, do levantamento de paredes aos acabamentos finais.",
    servicos: ["Construção", "Reboco", "Contrapiso"]
  }
];

const avaliacoesIniciais = [
  {
    anuncioId: "ex-1", autor: "Fernanda Lima", nota: 5,
    comentario: "Muito pontual e cuidadoso com os materiais. Recomendo o trabalho.",
    data: "12/03/2026"
  },
  {
    anuncioId: "ex-2", autor: "Roberto Alves", nota: 5,
    comentario: "A reforma ficou ótima e foi entregue no prazo combinado.",
    data: "08/03/2026"
  },
  {
    anuncioId: "ex-2", autor: "Luciana Souza", nota: 4,
    comentario: "Bom atendimento e acabamento muito bem feito.",
    data: "27/02/2026"
  },
  {
    anuncioId: "ex-3", autor: "Maria Clara", nota: 5,
    comentario: "Resolveu o vazamento rapidamente e explicou todo o serviço.",
    data: "02/03/2026"
  }
];

let usuario = null;
let criandoConta = false;
let categoriaAtiva = "Todas";
let anuncioAberto = null;
let telaAtual = "tela-acesso";

// Leitura e gravação dos dados da demonstração no navegador.
function lerLista(chave) {
  const valor = localStorage.getItem(chave);
  if (valor === null) return [];

  let lista;
  try { lista = JSON.parse(valor); }
  catch { throw new Error("Os dados salvos neste navegador estão corrompidos. Limpe os dados do site para continuar."); }
  if (!Array.isArray(lista)) {
    throw new Error("Não foi possível ler os dados salvos neste navegador.");
  }
  return lista;
}

function salvarLista(chave, lista) {
  localStorage.setItem(chave, JSON.stringify(lista));
}

function todosOsAnuncios() {
  return [...lerLista(CHAVES.anuncios), ...exemplos];
}

function mensagem(texto = "") {
  const elemento = porId("mensagem");
  elemento.textContent = texto;
  elemento.hidden = !texto;

  if (texto) elemento.scrollIntoView({ block: "nearest" });
}

function mostrarTela(id) {
  for (const tela of document.querySelectorAll("main > section")) {
    tela.hidden = tela.id !== id;
  }

  telaAtual = id;
  porId("barra-conta").hidden = !usuario;
  porId("identificacao").textContent = usuario
    ? `${usuario.nome} · ${nomesDosPerfis[usuario.perfil]}`
    : "";

  mensagem();
  if (typeof atualizarMenu === "function") atualizarMenu();
  window.scrollTo(0, 0);
}

function configurarAcesso(cadastro) {
  criandoConta = cadastro;
  porId("campo-nome").hidden = !cadastro;
  porId("nome").required = cadastro;
  porId("titulo-acesso").textContent = cadastro
    ? "Criar uma conta"
    : "Entrar no Bico Certo";

  porId("confirmar-acesso").textContent = cadastro ? "Cadastrar e entrar" : "Entrar";
  porId("alternar-acesso").textContent = cadastro ? "Já tenho uma conta" : "Criar uma conta";
  porId("senha").minLength = cadastro ? 8 : 1;
  porId("senha").placeholder = cadastro ? "Pelo menos 8 caracteres" : "Digite sua senha";
  porId("senha").autocomplete = cadastro ? "new-password" : "current-password";
  mensagem();
}

// Gera uma representação da senha para conferir o login local.
function hexadecimal(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function derivarSenha(senha, sal) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Abra o projeto pelo Live Server em localhost para usar o login.");
  }

  const codificador = new TextEncoder();
  const chave = await crypto.subtle.importKey(
    "raw", codificador.encode(senha), "PBKDF2", false, ["deriveBits"]
  );

  const resultado = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: codificador.encode(sal),
      iterations: 150000
    },
    chave,
    256
  );

  return hexadecimal(new Uint8Array(resultado));
}

async function processarAcesso(evento) {
  evento.preventDefault();

  const formulario = evento.currentTarget;
  const dados = new FormData(formulario);
  const email = dados.get("email").trim().toLowerCase();
  const senha = dados.get("senha");
  const perfil = dados.get("perfil");
  const cadastro = criandoConta;

  porId("confirmar-acesso").disabled = true;
  porId("alternar-acesso").disabled = true;

  try {
    let conta;

    if (cadastro) {
      const nome = dados.get("nome").trim();
      if (!nome) throw new Error("Informe seu nome completo.");

      const sal = hexadecimal(crypto.getRandomValues(new Uint8Array(16)));
      const senhaDerivada = await derivarSenha(senha, sal);
      const contas = lerLista(CHAVES.contas);

      if (contas.some((item) => item.email === email)) {
        throw new Error("Este e-mail já está cadastrado. Use a opção Entrar.");
      }

      conta = { id: crypto.randomUUID(), nome, email, perfil, sal, senhaDerivada };
      contas.push(conta);
      salvarLista(CHAVES.contas, contas);
    } else {
      conta = lerLista(CHAVES.contas).find(
        (item) => item.email === email && item.perfil === perfil
      );

      if (!conta || await derivarSenha(senha, conta.sal) !== conta.senhaDerivada) {
        throw new Error("Confira o perfil selecionado, o e-mail e a senha.");
      }
    }

    sessionStorage.setItem(CHAVES.sessao, conta.id);
    usuario = conta;
    formulario.reset();
    abrirInicio();
  } catch (erro) {
    mensagem(erro.message);
  } finally {
    porId("confirmar-acesso").disabled = false;
    porId("alternar-acesso").disabled = false;
  }
}

function abrirInicio() {
  anuncioAberto = null;

  if (!usuario) {
    configurarAcesso(false);
    mostrarTela("tela-acesso");
    return;
  }

  if (usuario.perfil === "prestador") {
    mostrarTela("tela-prestador");
    atualizarMeusServicos();
  } else {
    mostrarTela("tela-catalogo");
    atualizarCatalogo();
  }
}

function sair() {
  sessionStorage.removeItem(CHAVES.sessao);
  usuario = null;
  categoriaAtiva = "Todas";
  porId("busca").value = "";
  porId("form-acesso").reset();
  porId("form-servico").reset();
  porId("form-avaliacao").reset();
  abrirInicio();
}

function normalizarTexto(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function telefoneBrasileiro(valor) {
  const numeros = valor.replace(/\D/g, "");

  if (/^\d{10,11}$/.test(numeros)) return "55" + numeros;
  if (/^55\d{10,11}$/.test(numeros)) return numeros;

  throw new Error("Informe um WhatsApp brasileiro com DDD. Ex.: (79) 99999-1234.");
}

function linkWhatsapp(anuncio) {
  const texto = `Olá, ${anuncio.nome}! Encontrei seu serviço de ${anuncio.profissao} no Bico Certo.`;
  return `https://wa.me/${anuncio.telefone}?text=${encodeURIComponent(texto)}`;
}

function criarCartao(anuncio) {
  const modelo = porId("modelo-cartao").content;
  const cartao = modelo.firstElementChild.cloneNode(true);

  cartao.querySelector(".profissao").textContent = anuncio.profissao;
  cartao.querySelector(".disponibilidade").textContent = anuncio.disponibilidade;
  cartao.querySelector(".nome").textContent = anuncio.nome;
  cartao.querySelector(".cidade").textContent = anuncio.cidade;
  cartao.querySelector(".servicos-cartao").textContent = anuncio.servicos.join(" · ");
  cartao.querySelector(".preco").textContent = anuncio.preco;
  cartao.querySelector(".whatsapp").href = linkWhatsapp(anuncio);

  if (String(anuncio.id).startsWith("ex-")) {
    const selo = document.createElement("small");
    selo.className = "disponibilidade";
    selo.textContent = "Exemplo";
    cartao.querySelector(".topo-cartao").append(selo);
  }

  cartao.querySelector(".ver-perfil").addEventListener("click", () => {
    abrirDetalhes(anuncio.id);
  });

  return cartao;
}

function preencherCategorias() {
  const filtros = porId("filtros");
  const select = porId("profissao");

  for (const categoria of ["Todas", ...categorias]) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "filtro";
    botao.textContent = categoria;
    botao.dataset.categoria = categoria;

    botao.addEventListener("click", () => {
      categoriaAtiva = categoria;
      atualizarCatalogo();
    });

    filtros.append(botao);

    if (categoria !== "Todas") {
      select.add(new Option(categoria, categoria));
    }
  }
}

function atualizarCatalogo() {
  const termo = normalizarTexto(porId("busca").value.trim());

  const encontrados = todosOsAnuncios().filter((anuncio) => {
    const categoriaCorreta =
      categoriaAtiva === "Todas" || anuncio.profissao === categoriaAtiva;

    const texto = normalizarTexto([
      anuncio.nome, anuncio.profissao, anuncio.cidade, ...anuncio.servicos
    ].join(" "));

    return categoriaCorreta && texto.includes(termo);
  });

  for (const botao of porId("filtros").children) {
    botao.setAttribute("aria-pressed", String(botao.dataset.categoria === categoriaAtiva));
  }

  const total = encontrados.length;
  porId("quantidade").textContent =
    total === 1 ? "1 profissional encontrado" : total ? `${total} profissionais encontrados` : "";

  porId("lista-profissionais").replaceChildren(...encontrados.map(criarCartao));
  porId("busca-vazia").hidden = total > 0;
}

function atualizarMeusServicos() {
  const meus = lerLista(CHAVES.anuncios).filter(
    (anuncio) => anuncio.donoId === usuario.id
  );

  porId("prestador-vazio").hidden = meus.length > 0;
  porId("meus-servicos").replaceChildren(...meus.map(criarCartao));
}

function publicarServico(evento) {
  evento.preventDefault();
  if (usuario?.perfil !== "prestador") return;

  const formulario = evento.currentTarget;
  const dados = new FormData(formulario);
  const texto = (campo) => String(dados.get(campo)).trim();

  try {
    const servicos = texto("servicos").split(",")
      .map((servico) => servico.trim())
      .filter(Boolean);

    if (!servicos.length) throw new Error("Informe pelo menos um serviço oferecido.");

    const anuncio = {
      id: crypto.randomUUID(),
      donoId: usuario.id,
      nome: usuario.nome,
      profissao: texto("profissao"),
      cidade: texto("cidade"),
      preco: texto("preco"),
      idade: Number(dados.get("idade")),
      experiencia: Number(dados.get("experiencia")),
      telefone: telefoneBrasileiro(texto("telefone")),
      disponibilidade: texto("disponibilidade"),
      descricao: texto("descricao"),
      servicos
    };

    if (!anuncio.cidade || !anuncio.preco || !anuncio.disponibilidade || !anuncio.descricao) {
      throw new Error("Preencha os campos do serviço antes de publicar.");
    }

    const anuncios = lerLista(CHAVES.anuncios);
    anuncios.unshift(anuncio);
    salvarLista(CHAVES.anuncios, anuncios);

    formulario.reset();
    atualizarMeusServicos();
    mensagem("Serviço publicado. Ele já está disponível no catálogo do contratante.");
  } catch (erro) {
    mensagem(erro.message);
  }
}

function abrirDetalhes(id) {
  const anuncio = todosOsAnuncios().find((item) => item.id === id);
  if (!anuncio) return abrirInicio();

  anuncioAberto = id;
  mostrarTela("tela-detalhes");

  porId("det-profissao").textContent =
    anuncio.profissao + (String(anuncio.id).startsWith("ex-") ? " · Exemplo" : "");
  porId("det-nome").textContent = anuncio.nome;
  porId("det-cidade").textContent = anuncio.cidade;
  porId("det-idade").textContent = `${anuncio.idade} anos`;
  porId("det-experiencia").textContent =
    anuncio.experiencia === 1 ? "1 ano" : `${anuncio.experiencia} anos`;

  porId("det-disponibilidade").textContent = anuncio.disponibilidade;
  porId("det-descricao").textContent = anuncio.descricao;
  porId("det-preco").textContent = anuncio.preco;
  porId("det-whatsapp").href = linkWhatsapp(anuncio);

  const itens = anuncio.servicos.map((servico) => {
    const item = document.createElement("li");
    item.textContent = servico;
    return item;
  });

  porId("det-servicos").replaceChildren(...itens);
  porId("form-avaliacao").reset();
  porId("form-avaliacao").hidden = usuario.perfil !== "contratante";
  atualizarAvaliacoes();
  if (typeof curriculoPublico === "function") curriculoPublico(anuncio);
}

function atualizarAvaliacoes() {
  const avaliacoes = [
    ...lerLista(CHAVES.avaliacoes), ...avaliacoesIniciais
  ].filter((item) => item.anuncioId === anuncioAberto);

  const total = avaliacoes.length;
  const soma = avaliacoes.reduce((resultado, item) => resultado + item.nota, 0);
  const media = total ? (soma / total).toLocaleString("pt-BR", {
    minimumFractionDigits: 1, maximumFractionDigits: 1
  }) : "";

  porId("resumo-avaliacoes").textContent = total
    ? `${media} de 5 · ${total} ${total === 1 ? "avaliação" : "avaliações"}`
    : "Este profissional ainda não recebeu avaliações.";

  const elementos = avaliacoes.map((item) => {
    const modelo = porId("modelo-avaliacao").content;
    const elemento = modelo.firstElementChild.cloneNode(true);

    elemento.querySelector(".autor").textContent = item.autor;
    elemento.querySelector(".data").textContent = item.data;
    elemento.querySelector(".comentario").textContent = item.comentario;

    const estrelas = elemento.querySelector(".estrelas");
    estrelas.textContent = "★".repeat(item.nota) + "☆".repeat(5 - item.nota);
    estrelas.setAttribute("aria-label", `${item.nota} de 5 estrelas`);

    return elemento;
  });

  porId("lista-avaliacoes").replaceChildren(...elementos);
}

function publicarAvaliacao(evento) {
  evento.preventDefault();
  if (usuario?.perfil !== "contratante" || !anuncioAberto) return;

  const formulario = evento.currentTarget;
  const dados = new FormData(formulario);
  const comentario = dados.get("comentario").trim();

  if (!comentario) return mensagem("Escreva seu comentário antes de publicar.");

  try {
    // Uma avaliação por contratante em cada anúncio: a nova substitui a antiga.
    const avaliacoes = lerLista(CHAVES.avaliacoes).filter(
      (item) => !(item.anuncioId === anuncioAberto && item.autorId === usuario.id)
    );

    avaliacoes.unshift({
      anuncioId: anuncioAberto,
      autorId: usuario.id,
      autor: usuario.nome,
      nota: Number(dados.get("nota")),
      comentario,
      data: new Date().toLocaleDateString("pt-BR")
    });

    salvarLista(CHAVES.avaliacoes, avaliacoes);
    formulario.reset();
    atualizarAvaliacoes();
    mensagem("Avaliação publicada.");
  } catch (erro) {
    mensagem(erro.message);
  }
}

// Ligação entre os elementos do HTML e as funções do JavaScript.
porId("form-acesso").addEventListener("submit", processarAcesso);
porId("form-servico").addEventListener("submit", publicarServico);
porId("form-avaliacao").addEventListener("submit", publicarAvaliacao);
porId("sair").addEventListener("click", sair);
porId("voltar").addEventListener("click", abrirInicio);
porId("busca").addEventListener("input", atualizarCatalogo);

porId("alternar-acesso").addEventListener("click", () => {
  configurarAcesso(!criandoConta);
});

porId("limpar-busca").addEventListener("click", () => {
  porId("busca").value = "";
  categoriaAtiva = "Todas";
  atualizarCatalogo();
});

// Atualiza a tela se outra aba do mesmo navegador publicar um serviço.
window.addEventListener("storage", (evento) => {
  if (!usuario) return;

  if (evento.key === CHAVES.anuncios && telaAtual === "tela-catalogo") {
    atualizarCatalogo();
  }

  if (evento.key === CHAVES.anuncios && telaAtual === "tela-prestador") {
    atualizarMeusServicos();
  }

  if (evento.key === CHAVES.avaliacoes && telaAtual === "tela-detalhes") {
    atualizarAvaliacoes();
  }
});

function iniciar() {
  preencherCategorias();

  try {
    const idSalvo = sessionStorage.getItem(CHAVES.sessao);
    if (idSalvo) {
      usuario = lerLista(CHAVES.contas).find((conta) => conta.id === idSalvo) || null;
    }
    abrirInicio();
  } catch (erro) {
    mostrarTela("tela-acesso");
    mensagem(erro.message);
  }
}

iniciar();