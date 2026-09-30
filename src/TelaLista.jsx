import { useEffect, useRef, useState } from "react";
import {
  collection, doc, addDoc, updateDoc, deleteDoc, writeBatch,
  onSnapshot, query, orderBy, limit, serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { CATALOGO_BASE, CATEGORIAS } from "./catalogo";
import {
  chavePreco, formatarQtd, formatarReal, mediaPreco, notificar,
  precoBase, slug, totalDoItem, totalPorBase, unidadeBase,
} from "./utils";
import FolhaAdicionar from "./FolhaAdicionar";
import PainelOrcamento from "./PainelOrcamento";
import ItemLinha from "./ItemLinha";
import TelaHistorico from "./TelaHistorico";

export default function TelaLista({ lista, usuario, meuNome, onVoltar }) {
  const [itens, setItens] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [custom, setCustom] = useState([]);
  const [precos, setPrecos] = useState({});
  const [compras, setCompras] = useState([]);
  const [dados, setDados] = useState({}); // orçamento e participantes
  const [avisos, setAvisos] = useState([]);
  const [aberta, setAberta] = useState(false);
  const [verHistorico, setVerHistorico] = useState(false);
  const [soMeus, setSoMeus] = useState(false);
  const [permissao, setPermissao] = useState(
    "Notification" in window ? Notification.permission : "indisponivel"
  );
  const faixaAnterior = useRef(0);

  const caminho = (...partes) => collection(db, "listas", lista.id, ...partes);
  const docItem = (id) => doc(db, "listas", lista.id, "itens", id);

  const catalogo = [...CATALOGO_BASE, ...custom];
  const categoriaDe = (item) =>
    item.categoria ||
    catalogo.find((c) => slug(c.nome) === slug(item.nome))?.categoria ||
    "Outros";

  function mostrarAviso(texto) {
    const id = Math.random();
    setAvisos((a) => [...a, { id, texto }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 4500);
  }

  // ---------- Ouvintes em tempo real ----------

  // Dados da lista (orçamento e participantes)
  useEffect(() => {
    return onSnapshot(doc(db, "listas", lista.id), (snap) => setDados(snap.data() || {}));
  }, [lista.id]);

  // Anota o meu nome como participante (para aparecer na escolha de responsável)
  useEffect(() => {
    updateDoc(doc(db, "listas", lista.id), {
      [`membros.${usuario.uid}`]: meuNome,
    }).catch(console.error);
  }, [lista.id, meuNome]);

  // Itens
  useEffect(() => {
    const q = query(caminho("itens"), orderBy("criadoEm", "asc"));
    return onSnapshot(q, (snap) =>
      setItens(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
  }, [lista.id]);

  // Produtos que eu mesmo cadastrei
  useEffect(() => {
    return onSnapshot(caminho("catalogo"), (snap) =>
      setCustom(snap.docs.map((d) => d.data()))
    );
  }, [lista.id]);

  // Histórico de preços
  useEffect(() => {
    return onSnapshot(caminho("precos"), (snap) =>
      setPrecos(Object.fromEntries(snap.docs.map((d) => [d.id, d.data()])))
    );
  }, [lista.id]);

  // Compras anteriores
  useEffect(() => {
    const q = query(caminho("compras"), orderBy("criadaEm", "desc"), limit(60));
    return onSnapshot(q, (snap) =>
      setCompras(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
  }, [lista.id]);

  // Avisos: o que os OUTROS fizeram
  useEffect(() => {
    const q = query(caminho("eventos"), orderBy("criadoEm", "desc"), limit(20));
    let primeira = true;
    return onSnapshot(q, (snap) => {
      setEventos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      if (primeira) {
        primeira = false; // não mostra avisos antigos ao abrir
        return;
      }
      snap.docChanges().forEach((mudanca) => {
        if (mudanca.type !== "added") return;
        const e = mudanca.doc.data();
        if (e.uid === usuario.uid) return;
        mostrarAviso(e.texto);
        navigator.vibrate?.(150);
        // Notificação no celular só para o que é importante
        if (document.hidden && (e.tipo === "ultima_hora" || e.tipo === "finalizou")) {
          notificar("🛒 " + lista.nome, e.texto);
        }
      });
    });
  }, [lista.id]);

  // ---------- Contas ----------

  const totalCarrinho = itens
    .filter((i) => i.comprado)
    .reduce((soma, i) => soma + totalDoItem(i), 0);

  let estimado = 0;
  let semEstimativa = 0;
  itens.forEach((i) => {
    if (i.preco != null) {
      estimado += totalDoItem(i);
    } else {
      const media = mediaPreco(precos[chavePreco(i.nome, i.unidade)]);
      if (media != null) estimado += totalPorBase(i, media);
      else semEstimativa += 1;
    }
  });

  // Selo consciente: quantas compras de cada produto nos últimos 30 dias
  const frequencia = {};
  const limite30dias = Date.now() - 30 * 24 * 60 * 60 * 1000;
  compras.forEach((c) => {
    const quando = c.criadaEm?.toMillis ? c.criadaEm.toMillis() : Date.now();
    if (quando < limite30dias) return;
    new Set(c.itens.map((i) => slug(i.nome))).forEach((chave) => {
      frequencia[chave] = (frequencia[chave] || 0) + 1;
    });
  });

  // Alerta quando o carrinho passa de 80% e de 100% do orçamento
  useEffect(() => {
    const orc = dados.orcamento;
    if (!orc) {
      faixaAnterior.current = 0;
      return;
    }
    const pct = (totalCarrinho / orc) * 100;
    const faixa = pct >= 100 ? 2 : pct >= 80 ? 1 : 0;
    if (faixa > faixaAnterior.current) {
      mostrarAviso(
        faixa === 2
          ? "🚨 Você passou do orçamento!"
          : "⚠️ Atenção: você já usou 80% do orçamento"
      );
      navigator.vibrate?.([200, 100, 200]);
    }
    faixaAnterior.current = faixa;
  }, [totalCarrinho, dados.orcamento]);

  const nomesMembros = [...new Set(Object.values(dados.membros || {}))];

  // ---------- Ações ----------

  function registrar(texto, tipo = "info") {
    addDoc(caminho("eventos"), {
      texto,
      tipo,
      uid: usuario.uid,
      criadoEm: serverTimestamp(),
    }).catch(console.error);
  }

  function adicionar({ nomeItem, unidade, quantidade, emoji, categoria }) {
    const existente = catalogo.find((c) => slug(c.nome) === slug(nomeItem));
    const nome = existente ? existente.nome : nomeItem;
    const ultimaHora = itens.some((i) => i.comprado); // alguém já está comprando

    addDoc(caminho("itens"), {
      nome,
      emoji: existente ? existente.emoji : emoji,
      categoria: existente ? existente.categoria : categoria,
      unidade,
      quantidade,
      preco: null,
      responsavel: "",
      comprado: false,
      por: meuNome,
      criadoEm: serverTimestamp(),
    }).catch(console.error);

    if (!existente) {
      addDoc(caminho("catalogo"), { nome, unidade, emoji, categoria }).catch(console.error);
    }

    registrar(
      `${meuNome} adicionou ${nome} (${formatarQtd(quantidade, unidade)})` +
        (ultimaHora ? " — item de última hora! 🚨" : ""),
      ultimaHora ? "ultima_hora" : "info"
    );
    setAberta(false);
  }

  function alternar(item) {
    updateDoc(docItem(item.id), { comprado: !item.comprado }).catch(console.error);
    if (!item.comprado) registrar(`${meuNome} colocou ${item.nome} no carrinho`);
  }

  function apagar(item) {
    deleteDoc(docItem(item.id)).catch(console.error);
    registrar(`${meuNome} apagou ${item.nome}`);
  }

  function salvarPreco(item, valor, marcar) {
    const mudancas = {};
    if (valor !== (item.preco ?? null)) mudancas.preco = valor;
    if (marcar && valor != null && !item.comprado) mudancas.comprado = true;
    if (Object.keys(mudancas).length === 0) return;

    updateDoc(docItem(item.id), mudancas).catch(console.error);
    if (mudancas.comprado) registrar(`${meuNome} colocou ${item.nome} no carrinho`);
  }

  // Cada toque passa o item para o próximo participante (e depois volta para "sem responsável")
  function trocarResponsavel(item) {
    const opcoes = ["", ...nomesMembros];
    const atual = opcoes.indexOf(item.responsavel || "");
    const proximo = opcoes[(atual + 1) % opcoes.length];
    updateDoc(docItem(item.id), { responsavel: proximo }).catch(console.error);
    registrar(
      proximo
        ? `${meuNome} passou ${item.nome} para ${proximo}`
        : `${meuNome} tirou o responsável de ${item.nome}`
    );
  }

  function salvarOrcamento(valor) {
    if (valor === (dados.orcamento ?? null)) return;
    updateDoc(doc(db, "listas", lista.id), { orcamento: valor }).catch(console.error);
    registrar(
      valor
        ? `${meuNome} definiu o orçamento em ${formatarReal(valor)}`
        : `${meuNome} removeu o orçamento`
    );
  }

  async function finalizarCompra() {
    const noCarrinho = itens.filter((i) => i.comprado);
    if (noCarrinho.length === 0) return;
    const total = totalCarrinho;

    const ok = window.confirm(
      `Finalizar a compra de ${formatarReal(total)}?\n\nOs itens do carrinho saem da lista e os preços ficam guardados no histórico.`
    );
    if (!ok) return;

    const batch = writeBatch(db); // "pacote" de alterações que acontecem todas juntas
    const agora = Date.now();

    // 1) Guarda o preço de cada item no histórico
    noCarrinho.forEach((i) => {
      const base = precoBase(i);
      if (base == null) return;
      const id = chavePreco(i.nome, i.unidade);
      const antigos = precos[id]?.historico || [];
      batch.set(doc(db, "listas", lista.id, "precos", id), {
        nome: i.nome,
        unidadeBase: unidadeBase(i.unidade),
        historico: [...antigos, { p: Math.round(base * 100) / 100, d: agora }].slice(-12),
      });
    });

    // 2) Registra a compra
    batch.set(doc(caminho("compras")), {
      criadaEm: serverTimestamp(),
      por: meuNome,
      total,
      orcamento: dados.orcamento ?? null,
      itens: noCarrinho.map((i) => ({
        nome: i.nome,
        emoji: i.emoji,
        categoria: categoriaDe(i),
        unidade: i.unidade,
        quantidade: i.quantidade,
        preco: i.preco ?? null,
        total: totalDoItem(i),
      })),
    });

    // 3) Tira os itens comprados da lista
    noCarrinho.forEach((i) => batch.delete(docItem(i.id)));

    // 4) Avisa todo mundo
    batch.set(doc(caminho("eventos")), {
      texto: `${meuNome} finalizou a compra: ${formatarReal(total)} 🎉`,
      tipo: "finalizou",
      uid: usuario.uid,
      criadoEm: serverTimestamp(),
    });

    try {
      await batch.commit();
      mostrarAviso("Compra finalizada! 🎉");
    } catch (erro) {
      console.error(erro);
      mostrarAviso("Não consegui finalizar. Tente de novo.");
    }
  }

  async function ativarAvisos() {
    const resposta = await Notification.requestPermission();
    setPermissao(resposta);
    if (resposta === "granted") {
      notificar("🔔 Avisos ativados", "Você será avisado de itens de última hora e compras finalizadas.");
    }
  }

  async function compartilhar() {
    const link = `${window.location.origin}/?chave=${lista.id}`;
    const texto = `Entre na minha lista "${lista.nome}": ${link}\nChave de acesso: ${lista.id}`;
    if (navigator.share) {
      try { await navigator.share({ text: texto }); } catch { /* cancelou */ }
    } else {
      await navigator.clipboard.writeText(texto);
      mostrarAviso("Link copiado! Cole no WhatsApp.");
    }
  }

  // ---------- Tela ----------

  if (verHistorico) {
    return (
      <TelaHistorico
        lista={lista}
        precos={precos}
        compras={compras}
        onVoltar={() => setVerHistorico(false)}
      />
    );
  }

  const visiveis = itens.filter((i) => !soMeus || i.responsavel === meuNome);
  const grupos = CATEGORIAS.map((c) => ({
    ...c,
    itens: visiveis
      .filter((i) => categoriaDe(i) === c.nome)
      .sort((a, b) => a.comprado - b.comprado), // os já comprados vão para o fim do corredor
  })).filter((g) => g.itens.length > 0);

  const comprados = itens.filter((i) => i.comprado).length;

  return (
    <div className="tela">
      <div className="toasts">
        {avisos.map((a) => (
          <div key={a.id} className="toast">🔔 {a.texto}</div>
        ))}
      </div>

      <button className="sec pequeno" onClick={onVoltar}>← Minhas listas</button>
      <h1>{lista.tipo === "privada" ? "🔒" : "👥"} {lista.nome}</h1>

      {lista.tipo === "publica" && (
        <div className="cartao">
          <p className="suave" style={{ margin: "0 0 8px" }}>Chave de acesso</p>
          <div className="linha">
            <strong className="chave">{lista.id}</strong>
            <button onClick={compartilhar}>Compartilhar</button>
          </div>
        </div>
      )}

      {permissao === "default" && (
        <button className="sec grande" style={{ marginBottom: 16 }} onClick={ativarAvisos}>
          🔔 Ativar avisos no celular
        </button>
      )}

      <PainelOrcamento
        orcamento={dados.orcamento || null}
        totalCarrinho={totalCarrinho}
        estimado={estimado}
        semEstimativa={semEstimativa}
        onSalvar={salvarOrcamento}
      />

      <div className="chips">
        <button className="chip" onClick={() => setVerHistorico(true)}>📊 Histórico e preços</button>
        <button
          className={"chip" + (soMeus ? " ativo" : "")}
          onClick={() => setSoMeus(!soMeus)}
        >
          👤 Só meus itens
        </button>
      </div>

      <p className="suave">{comprados} de {itens.length} no carrinho</p>
      {itens.length === 0 && <p className="suave">Lista vazia. Toque em “+ Adicionar item” 👇</p>}

      {grupos.map((g) => (
        <div key={g.nome}>
          <h3 className="corredor">
            <span className="corredor-nome">{g.emoji} {g.nome}</span>
            <span>{g.itens.length}</span>
          </h3>
          {g.itens.map((item) => (
            <ItemLinha
              key={item.id}
              item={item}
              categoria={g.nome}
              registro={precos[chavePreco(item.nome, item.unidade)]}
              frequencia={frequencia[slug(item.nome)] || 0}
              onAlternar={alternar}
              onApagar={apagar}
              onSalvarPreco={salvarPreco}
              onResponsavel={trocarResponsavel}
            />
          ))}
        </div>
      ))}

      {comprados > 0 && (
        <button className="grande" style={{ marginTop: 20 }} onClick={finalizarCompra}>
          ✅ Finalizar compra ({formatarReal(totalCarrinho)})
        </button>
      )}

      {eventos.length > 0 && (
        <details className="atividade">
          <summary>Atividade recente</summary>
          {eventos.slice(0, 8).map((e) => (
            <div key={e.id}>• {e.texto}</div>
          ))}
        </details>
      )}

      <button className="fab" onClick={() => setAberta(true)}>+ Adicionar item</button>

      {aberta && (
        <FolhaAdicionar
          catalogo={catalogo}
          onAdicionar={adicionar}
          onFechar={() => setAberta(false)}
        />
      )}
    </div>
  );
}