"use strict";
// Módulos novos: menu, parceiros (material e locadora), pedidos e currículo.
// Usa funções do script.js (porId, mostrarTela, mensagem, telefoneBrasileiro...).
// Todo acesso a dados passa por ler2/gravar2: é aqui que entraria um back-end.
const K2 = {
  carrinhos: "bicoCerto.v2.carrinhos",
  pedidos: "bicoCerto.v2.pedidos",
  curriculos: "bicoCerto.v2.curriculos"
};
const moeda = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function ler2(chave, padrao) {
  try {
    const valor = localStorage.getItem(chave);
    return valor ? JSON.parse(valor) : padrao;
  } catch { return padrao; }
}

function gravar2(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); return true; }
  catch { mensagem("Não foi possível salvar neste navegador."); return false; }
}

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function botao(texto, rotulo, classe, acao) {
  const b = el("button", classe, texto);
  b.type = "button";
  if (rotulo) b.setAttribute("aria-label", rotulo);
  b.addEventListener("click", acao);
  return b;
}

let tipoLista = "material";
let parceiroAtual = null;

// ---------- Menu ----------
function atualizarMenu() {
  const menu = porId("menu");
  menu.hidden = !usuario;
  if (!usuario) return;

  porId("menu-curriculo").hidden = usuario.perfil !== "prestador";
  porId("menu-inicio").textContent = usuario.perfil === "prestador" ? "Meus serviços" : "Profissionais";

  const tipo = parceiroAtual?.tipo || (tipoLista === "material" ? "material" : "locadora");
  const secao = {
    "tela-catalogo": "inicio", "tela-prestador": "inicio", "tela-detalhes": "inicio",
    "tela-parceiros": tipoLista === "material" ? "materiais" : "locadoras",
    "tela-parceiro": tipo === "material" ? "materiais" : "locadoras",
    "tela-pedidos": "pedidos", "tela-curriculo": "curriculo"
  }[telaAtual];

  for (const b of menu.querySelectorAll("button")) {
    if (b.dataset.tela === secao) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
}

function ir(destino) {
  if (destino === "inicio") abrirInicio();
  else if (destino === "pedidos") abrirPedidos();
  else if (destino === "curriculo") abrirCurriculo();
  else abrirParceiros(destino === "materiais" ? "material" : "locadora");
}

// ---------- Parceiros ----------
function abrirParceiros(tipo) {
  tipoLista = tipo;
  parceiroAtual = null;
  mostrarTela("tela-parceiros");
  porId("parceiros-titulo").textContent =
    tipo === "material" ? "Lojas de material de construção" : "Locadoras de equipamentos";

  const cartoes = parceiros.filter((p) => p.tipo === tipo).map((p) => {
    const c = el("article", "cartao");
    const topo = el("div", "topo-cartao");
    topo.append(el("span", "etiqueta", "Parceiro"));
    if (p.exemplo) topo.append(el("small", "disponibilidade", "Exemplo"));
    const acoes = el("div", "acoes-cartao");
    acoes.append(botao("Ver catálogo →", "", "primario", () => abrirParceiro(p.id)));
    c.append(topo, el("h2", "", p.nome), el("p", "texto-suave", `${p.cidade} · ${p.horario}`),
      el("p", "servicos-cartao", p.entrega ? "Faz entrega" : "Somente retirada"), acoes);
    return c;
  });
  porId("lista-parceiros").replaceChildren(...cartoes);
}

function abrirParceiro(id) {
  parceiroAtual = parceiros.find((p) => p.id === id);
  if (!parceiroAtual) return abrirInicio();

  const locadora = parceiroAtual.tipo === "locadora";
  mostrarTela("tela-parceiro");
  porId("par-nome").textContent = parceiroAtual.nome;
  porId("par-info").textContent =
    `${parceiroAtual.cidade} · ${parceiroAtual.horario} · ${parceiroAtual.entrega ? "Faz entrega" : "Somente retirada"}`;

  const f = porId("form-pedido");
  f.elements.modo.querySelector("[value=entrega]").hidden = !parceiroAtual.entrega;
  f.elements.modo.value = "retirada";
  f.elements.nome.value = f.elements.nome.value || usuario.nome;
  f.elements.inicio.required = locadora;
  porId("campos-locacao").hidden = !locadora;
  porId("campo-endereco").hidden = true;

  const cartoes = itens.filter((i) => i.parceiroId === id).map((item) => {
    const c = el("article", "cartao");
    const preco = locadora
      ? `${moeda(item.preco)}/dia` + (item.semanal ? ` · ${moeda(item.semanal)}/semana` : "")
      : `${moeda(item.preco)}/${item.un}`;
    const qtd = el("input");
    Object.assign(qtd, { type: "number", min: 1, max: 999, value: 1 });
    qtd.setAttribute("aria-label", `Quantidade de ${item.nome}`);
    const acoes = el("div", "acoes-cartao");
    acoes.append(qtd, botao("Adicionar", "", "secundario", () => {
      const n = Math.min(999, Math.max(1, Math.floor(Number(qtd.value)) || 1));
      const carrinho = lerCarrinho();
      carrinho[item.id] = Math.min(999, (carrinho[item.id] || 0) + n);
      salvarCarrinho(carrinho);
      renderCarrinho();
    }));
    c.append(el("h2", "", item.nome), el("strong", "preco", preco), acoes);
    return c;
  });
  porId("itens-parceiro").replaceChildren(...cartoes);
  renderCarrinho();
}

// ---------- Carrinho ----------
const chaveCarrinho = () => `${usuario.id}|${parceiroAtual.id}`;
const lerCarrinho = () => ler2(K2.carrinhos, {})[chaveCarrinho()] || {};

function salvarCarrinho(carrinho) {
  const todos = ler2(K2.carrinhos, {});
  if (Object.keys(carrinho).length) todos[chaveCarrinho()] = carrinho;
  else delete todos[chaveCarrinho()];
  gravar2(K2.carrinhos, todos);
}

const diasPedido = () => Math.min(365, Math.max(1, Math.floor(Number(porId("form-pedido").elements.dias.value)) || 1));

// Locadora: usa o preço semanal quando houver; material: preço × quantidade.
function custoItem(item, qtd, dias) {
  if (parceiroAtual.tipo !== "locadora") return item.preco * qtd;
  const semanas = item.semanal ? Math.floor(dias / 7) : 0;
  return qtd * (semanas * (item.semanal || 0) + (dias - semanas * 7) * item.preco);
}

function renderCarrinho() {
  const carrinho = lerCarrinho();
  const dias = diasPedido();
  let total = 0, caucao = 0;
  const linhas = [];

  for (const [id, qtd] of Object.entries(carrinho)) {
    const item = itens.find((i) => i.id === id);
    if (!item) continue;
    const sub = custoItem(item, qtd, dias);
    total += sub;
    caucao += (item.caucao || 0) * qtd;

    const mudar = (n) => { if (n < 1) delete carrinho[id]; else carrinho[id] = Math.min(999, n); salvarCarrinho(carrinho); renderCarrinho(); };
    const linha = el("li", "linha-carrinho");
    const ctrl = el("div", "acoes-cartao");
    ctrl.append(botao("−", `Diminuir ${item.nome}`, "secundario", () => mudar(qtd - 1)),
      el("span", "", String(qtd)),
      botao("+", `Aumentar ${item.nome}`, "secundario", () => mudar(qtd + 1)),
      botao("Remover", `Remover ${item.nome}`, "secundario", () => mudar(0)));
    linha.append(el("span", "", item.nome), el("strong", "", moeda(sub)), ctrl);
    linhas.push(linha);
  }

  porId("carrinho").replaceChildren(...linhas);
  porId("carrinho-vazio").hidden = linhas.length > 0;
  porId("carrinho-total").textContent = linhas.length ? `Total estimado: ${moeda(total)}` : "";
  porId("carrinho-caucao").textContent = caucao ? `Caução informada: ${moeda(caucao)} (confirme as condições com a locadora).` : "";
}

// ---------- Pedido e WhatsApp ----------
function enviarPedido(evento) {
  evento.preventDefault();
  const f = evento.currentTarget;
  const d = new FormData(f);
  const carrinho = lerCarrinho();
  const locadora = parceiroAtual.tipo === "locadora";

  try {
    if (!Object.keys(carrinho).length) throw new Error("Adicione pelo menos um item ao pedido.");
    const entrega = d.get("modo") === "entrega";
    const endereco = String(d.get("endereco")).trim();
    if (entrega && !endereco) throw new Error("Informe o endereço de entrega.");
    const telefone = telefoneBrasileiro(String(d.get("telefone")));
    const dias = diasPedido();

    let inicio = "";
    if (locadora) {
      const data = new Date(String(d.get("inicio")) + "T00:00");
      const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
      if (isNaN(data) || data < hoje) throw new Error("Escolha uma data de início de hoje em diante.");
      inicio = data.toLocaleDateString("pt-BR");
    }

    const pedidos = ler2(K2.pedidos, []);
    const numero = `BC-${new Date().getFullYear()}-${String(pedidos.length + 1).padStart(4, "0")}`;
    let total = 0, n = 0;
    const linhas = [`*Pedido ${numero} - Bico Certo*`, `Olá, ${parceiroAtual.nome}! Gostaria de ${locadora ? "alugar" : "comprar"}:`, ""];

    for (const [id, qtd] of Object.entries(carrinho)) {
      const item = itens.find((i) => i.id === id);
      if (!item) continue;
      const sub = custoItem(item, qtd, dias);
      total += sub;
      linhas.push(`${++n}. ${item.nome} - ${qtd} ${locadora ? "un" : item.un} - ${moeda(sub)}`);
    }

    linhas.push("", `*Total estimado:* ${moeda(total)}`);
    if (locadora) linhas.push(`*Período:* a partir de ${inicio}, por ${dias} dia(s)`);
    linhas.push(`*Recebimento:* ${entrega ? "Entrega em " + endereco : "Retirada na loja"}`,
      `*Cliente:* ${String(d.get("nome")).trim()} - ${telefone}`);
    const obs = String(d.get("obs")).trim();
    if (obs) linhas.push(`*Obs.:* ${obs}`);
    linhas.push("", "_Valores estimados. Peço confirmar preço e disponibilidade._");

    const texto = linhas.join("\n");
    if (texto.length > 1800) throw new Error("Pedido muito grande para o WhatsApp. Divida em dois pedidos.");

    pedidos.unshift({
      id: numero, usuarioId: usuario.id, parceiroId: parceiroAtual.id, parceiroNome: parceiroAtual.nome,
      data: new Date().toLocaleDateString("pt-BR"), total, texto, itens: carrinho, status: "Enviado ao WhatsApp"
    });
    if (!gravar2(K2.pedidos, pedidos)) return;

    salvarCarrinho({});
    f.reset();
    renderCarrinho();
    window.open(linkPedido(parceiroAtual, texto), "_blank", "noopener,noreferrer");
    mensagem(`Pedido ${numero} enviado ao WhatsApp. Preço, estoque e pagamento são confirmados diretamente com o parceiro.`);
  } catch (erro) {
    mensagem(erro.message);
  }
}

const linkPedido = (parceiro, texto) => `https://wa.me/${parceiro.telefone}?text=${encodeURIComponent(texto)}`;

// ---------- Meus pedidos ----------
function abrirPedidos() {
  mostrarTela("tela-pedidos");
  const meus = ler2(K2.pedidos, []).filter((p) => p.usuarioId === usuario.id);
  porId("pedidos-vazio").hidden = meus.length > 0;

  porId("lista-pedidos").replaceChildren(...meus.map((p) => {
    const c = el("article", "cartao");
    const status = el("select");
    status.setAttribute("aria-label", `Status do pedido ${p.id}`);
    for (const s of ["Enviado ao WhatsApp", "Confirmado pela loja", "Concluído", "Cancelado"]) status.add(new Option(s, s));
    status.value = p.status;
    status.addEventListener("change", () => {
      const todos = ler2(K2.pedidos, []);
      const alvo = todos.find((x) => x.id === p.id);
      if (alvo) { alvo.status = status.value; gravar2(K2.pedidos, todos); }
    });

    const acoes = el("div", "acoes-cartao");
    const parceiro = parceiros.find((x) => x.id === p.parceiroId);
    if (parceiro) {
      acoes.append(
        botao("Abrir WhatsApp", "", "whatsapp", () => window.open(linkPedido(parceiro, p.texto), "_blank", "noopener,noreferrer")),
        botao("Pedir de novo", "", "secundario", () => {
          const todos = ler2(K2.carrinhos, {});
          todos[`${usuario.id}|${p.parceiroId}`] = p.itens;
          gravar2(K2.carrinhos, todos);
          abrirParceiro(p.parceiroId);
        }));
    }
    c.append(el("strong", "", p.id), el("h2", "", p.parceiroNome),
      el("p", "texto-suave", `${p.data} · ${moeda(p.total)}`), status, acoes);
    return c;
  }));
}

// ---------- Currículo ----------
function adicionarExperiencia(x = {}) {
  const bloco = el("div", "bloco-exp");
  const campo = (classe, rotulo, valor, tag = "input") => {
    const l = el("label", "", rotulo);
    const i = el(tag, classe);
    i.maxLength = tag === "input" ? 80 : 300;
    i.value = valor || "";
    l.append(i);
    return l;
  };
  bloco.append(campo("x-funcao", "Função", x.funcao), campo("x-empresa", "Empresa ou cliente", x.empresa),
    campo("x-periodo", "Período (ex.: 2021 a 2024)", x.periodo), campo("x-descricao", "O que você fazia", x.descricao, "textarea"),
    botao("Remover experiência", "", "secundario", () => { bloco.remove(); atualizarFolha(); }));
  porId("lista-exp").append(bloco);
}

function lerCurriculoForm() {
  const f = porId("form-curriculo").elements;
  const valor = (c) => f[c].value.trim();
  return {
    donoId: usuario.id, nome: valor("nome"), profissao: valor("profissao"), cidade: valor("cidade"),
    telefone: valor("telefone"), email: valor("email"), objetivo: valor("objetivo"),
    formacao: valor("formacao"), habilidades: valor("habilidades"), publico: f.publico.checked,
    experiencias: [...porId("lista-exp").children].map((b) => ({
      funcao: b.querySelector(".x-funcao").value.trim(), empresa: b.querySelector(".x-empresa").value.trim(),
      periodo: b.querySelector(".x-periodo").value.trim(), descricao: b.querySelector(".x-descricao").value.trim()
    })).filter((x) => x.funcao || x.empresa)
  };
}

// completo = true no PDF do dono; no perfil público não mostra telefone nem e-mail.
function montarFolha(cv, destino, completo) {
  const nos = [];
  if (completo) {
    nos.push(el("h2", "", cv.nome || "Seu nome"));
    nos.push(el("p", "", [cv.profissao, cv.cidade, cv.telefone, cv.email].filter(Boolean).join(" · ")));
  }
  if (cv.objetivo) nos.push(el("h3", "", "Objetivo"), el("p", "", cv.objetivo));
  if (cv.experiencias?.length) {
    nos.push(el("h3", "", "Experiência"));
    for (const x of cv.experiencias) {
      nos.push(el("p", "negrito", [x.funcao, x.empresa].filter(Boolean).join(" – ") + (x.periodo ? ` (${x.periodo})` : "")));
      if (x.descricao) nos.push(el("p", "", x.descricao));
    }
  }
  const cursos = (cv.formacao || "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (cursos.length) {
    nos.push(el("h3", "", "Formação e cursos"));
    const ul = el("ul");
    ul.append(...cursos.map((c) => el("li", "", c)));
    nos.push(ul);
  }
  const habs = (cv.habilidades || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (habs.length) nos.push(el("h3", "", "Habilidades"), el("p", "", habs.join(" · ")));
  destino.replaceChildren(...nos);
}

const atualizarFolha = () => montarFolha(lerCurriculoForm(), porId("folha"), true);

function abrirCurriculo() {
  mostrarTela("tela-curriculo");
  const f = porId("form-curriculo");
  const select = f.elements.profissao;
  if (select.options.length < 2) for (const c of categorias) select.add(new Option(c, c));

  const cv = ler2(K2.curriculos, []).find((c) => c.donoId === usuario.id) || {};
  for (const c of ["nome", "cidade", "telefone", "email", "profissao", "objetivo", "formacao", "habilidades"]) {
    f.elements[c].value = cv[c] ?? (c === "nome" ? usuario.nome : c === "email" ? usuario.email : "");
  }
  f.elements.publico.checked = !!cv.publico;
  porId("lista-exp").replaceChildren();
  (cv.experiencias?.length ? cv.experiencias : [{}]).forEach(adicionarExperiencia);
  atualizarFolha();
}

function salvarCurriculo(evento) {
  evento.preventDefault();
  const cv = lerCurriculoForm();
  if (cv.telefone) {
    try { telefoneBrasileiro(cv.telefone); }
    catch (erro) { return mensagem(erro.message); }
  }
  const todos = ler2(K2.curriculos, []).filter((c) => c.donoId !== usuario.id);
  todos.push(cv);
  if (gravar2(K2.curriculos, todos)) mensagem("Currículo salvo.");
}

function compartilharCurriculo() {
  const cv = lerCurriculoForm();
  const texto = [`*${cv.nome}* - ${cv.profissao || "Prestador de serviços"} (${cv.cidade || "cidade a informar"})`,
    cv.objetivo, cv.habilidades && `Habilidades: ${cv.habilidades}`, "Currículo feito no Bico Certo"].filter(Boolean).join("\n");
  window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener,noreferrer");
}

// Chamado pelo script.js ao abrir a ficha de um profissional.
function curriculoPublico(anuncio) {
  const alvo = porId("det-curriculo");
  alvo.replaceChildren();
  const cv = ler2(K2.curriculos, []).find((c) => c.donoId === anuncio.donoId && c.publico);
  alvo.hidden = !cv;
  if (!cv) return;
  montarFolha(cv, alvo, false);
  alvo.prepend(el("h2", "", "Currículo"));
}

// ---------- Ligações ----------
porId("menu").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) ir(b.dataset.tela);
});
porId("voltar-parceiros").addEventListener("click", () => abrirParceiros(tipoLista));
porId("form-pedido").addEventListener("submit", enviarPedido);
porId("form-pedido").elements.dias.addEventListener("input", renderCarrinho);
porId("form-pedido").elements.modo.addEventListener("change", (e) => {
  porId("campo-endereco").hidden = e.target.value !== "entrega";
});
porId("form-curriculo").addEventListener("submit", salvarCurriculo);
porId("form-curriculo").addEventListener("input", atualizarFolha);
porId("add-exp").addEventListener("click", () => adicionarExperiencia());
porId("imprimir-cv").addEventListener("click", () => window.print());
porId("zap-cv").addEventListener("click", compartilharCurriculo);
atualizarMenu();
