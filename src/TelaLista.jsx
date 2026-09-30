import { useEffect, useState } from "react";
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, limit, serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { CATALOGO_BASE, UNIDADES } from "./catalogo";

const PASSO = { Unitário: 1, KG: 0.5, Litros: 0.5, Gramas: 100 };
const PADRAO = { Unitário: 1, KG: 1, Litros: 1, Gramas: 500 };

function formatarQtd(q, u) {
  return u === "Unitário" ? `${q} un.` : `${q} ${u}`;
}

function FolhaAdicionar({ catalogo, onAdicionar, onFechar }) {
  const [texto, setTexto] = useState("");
  const [unidade, setUnidade] = useState("Unitário");
  const [quantidade, setQuantidade] = useState(1);

  const busca = texto.trim().toLowerCase();
  const sugestoes = catalogo
    .filter((i) => i.nome.toLowerCase().includes(busca))
    .slice(0, 12);

  function escolher(item) {
    setTexto(item.nome);
    setUnidade(item.unidade);
    setQuantidade(PADRAO[item.unidade]);
  }

  function mudarUnidade(u) {
    setUnidade(u);
    setQuantidade(PADRAO[u]);
  }

  function mudarQtd(sinal) {
    const passo = PASSO[unidade];
    const nova = Math.round((quantidade + sinal * passo) * 100) / 100;
    setQuantidade(Math.max(passo, nova));
  }

  const nomeFinal = texto.trim();

  return (
    <div className="folha-fundo" onClick={onFechar}>
      <div className="folha" onClick={(e) => e.stopPropagation()}>
        <h2>Adicionar item</h2>
        <input
          placeholder="Digite ou escolha um produto"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          autoFocus
        />
        <div className="chips">
          {sugestoes.map((i) => (
            <button key={i.nome} className="chip" onClick={() => escolher(i)}>
              {i.emoji} {i.nome}
            </button>
          ))}
        </div>
        {nomeFinal && sugestoes.length === 0 && (
          <p className="suave">Produto novo! Ele será salvo no catálogo da lista.</p>
        )}

        <div className="chips">
          {UNIDADES.map((u) => (
            <button
              key={u}
              className={"chip" + (u === unidade ? " ativo" : "")}
              onClick={() => mudarUnidade(u)}
            >
              {u}
            </button>
          ))}
        </div>

        <div className="linha" style={{ justifyContent: "center", marginBottom: 16 }}>
          <button className="sec redondo" onClick={() => mudarQtd(-1)}>−</button>
          <strong style={{ fontSize: 24, minWidth: 110, textAlign: "center" }}>
            {formatarQtd(quantidade, unidade)}
          </strong>
          <button className="sec redondo" onClick={() => mudarQtd(1)}>+</button>
        </div>

        <button
          className="grande"
          disabled={!nomeFinal}
          onClick={() => onAdicionar({ nomeItem: nomeFinal, unidade, quantidade })}
        >
          Adicionar à lista
        </button>
      </div>
    </div>
  );
}

export default function TelaLista({ lista, usuario, meuNome, onVoltar }) {
  const [itens, setItens] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [custom, setCustom] = useState([]);
  const [avisos, setAvisos] = useState([]);
  const [aberta, setAberta] = useState(false);

  const caminho = (...partes) => collection(db, "listas", lista.id, ...partes);
  const catalogo = [...CATALOGO_BASE, ...custom.map((c) => ({ emoji: "🛒", ...c }))];

  function mostrarAviso(texto) {
    const id = Math.random();
    setAvisos((a) => [...a, { id, texto }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 4500);
  }

  // Itens em tempo real
  useEffect(() => {
    const q = query(caminho("itens"), orderBy("criadoEm", "asc"));
    return onSnapshot(q, (snap) =>
      setItens(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
  }, [lista.id]);

  // Catálogo personalizado em tempo real
  useEffect(() => {
    return onSnapshot(caminho("catalogo"), (snap) =>
      setCustom(snap.docs.map((d) => d.data()))
    );
  }, [lista.id]);

  // Avisos em tempo real (o que os OUTROS fizeram)
  useEffect(() => {
    const q = query(caminho("eventos"), orderBy("criadoEm", "desc"), limit(20));
    let primeira = true;
    return onSnapshot(q, (snap) => {
      setEventos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      if (primeira) {
        primeira = false; // não mostra avisos antigos ao abrir a lista
        return;
      }
      snap.docChanges().forEach((mudanca) => {
        if (mudanca.type === "added") {
          const e = mudanca.doc.data();
          if (e.uid !== usuario.uid) mostrarAviso(e.texto);
        }
      });
    });
  }, [lista.id]);

  function registrar(texto) {
    addDoc(caminho("eventos"), {
      texto,
      uid: usuario.uid,
      criadoEm: serverTimestamp(),
    }).catch(console.error);
  }

  function adicionar({ nomeItem, unidade, quantidade }) {
    const existente = catalogo.find(
      (c) => c.nome.toLowerCase() === nomeItem.toLowerCase()
    );
    addDoc(caminho("itens"), {
      nome: nomeItem,
      emoji: existente ? existente.emoji : "🛒",
      unidade,
      quantidade,
      comprado: false,
      por: meuNome,
      criadoEm: serverTimestamp(),
    }).catch(console.error);

    if (!existente) {
      addDoc(caminho("catalogo"), { nome: nomeItem, unidade, emoji: "🛒" }).catch(console.error);
    }
    registrar(`${meuNome} adicionou ${nomeItem} (${formatarQtd(quantidade, unidade)})`);
    setAberta(false);
  }

  function alternar(item) {
    updateDoc(doc(db, "listas", lista.id, "itens", item.id), {
      comprado: !item.comprado,
    }).catch(console.error);
    if (!item.comprado) registrar(`${meuNome} marcou ${item.nome} como comprado`);
  }

  function apagar(item) {
    deleteDoc(doc(db, "listas", lista.id, "itens", item.id)).catch(console.error);
    registrar(`${meuNome} apagou ${item.nome}`);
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

  const ordenados = [...itens].sort((a, b) => a.comprado - b.comprado);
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

      <p className="suave">{comprados} de {itens.length} comprados</p>

      {itens.length === 0 && <p className="suave">Lista vazia. Toque em “+ Adicionar item” 👇</p>}

      {ordenados.map((item) => (
        <div key={item.id} className={"item" + (item.comprado ? " comprado" : "")}>
          <button className="check" onClick={() => alternar(item)}>✓</button>
          <span className="emoji">{item.emoji}</span>
          <div className="info">
            <div className="nome">{item.nome}</div>
            <div className="detalhe">
              {formatarQtd(item.quantidade, item.unidade)} · {item.por}
            </div>
          </div>
          <button className="perigo pequeno" onClick={() => apagar(item)}>🗑</button>
        </div>
      ))}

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