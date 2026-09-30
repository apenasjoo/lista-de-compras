import { useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { aoEnter } from "./utils";

const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function gerarChave() {
  const numeros = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(numeros, (n) => LETRAS[n % LETRAS.length]).join("");
}

function lerListas() {
  try {
    return JSON.parse(localStorage.getItem("minhasListas")) || [];
  } catch {
    return [];
  }
}

export default function TelaInicial({ usuario, nome, onAbrir, onTrocarNome }) {
  const [listas, setListas] = useState(lerListas());
  const [nomeLista, setNomeLista] = useState("");
  const [tipo, setTipo] = useState("publica");
  const [chave, setChave] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  // Se a pessoa chegou por um link com ?chave=XXXX, entra direto
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("chave");
    if (c) {
      window.history.replaceState({}, "", "/");
      entrar(c);
    }
  }, []);

  function guardar(lista) {
    const novas = [lista, ...lerListas().filter((l) => l.id !== lista.id)];
    localStorage.setItem("minhasListas", JSON.stringify(novas));
    setListas(novas);
  }

  function esquecer(id) {
    const novas = lerListas().filter((l) => l.id !== id);
    localStorage.setItem("minhasListas", JSON.stringify(novas));
    setListas(novas);
  }

  async function criar() {
    if (!nomeLista.trim()) return setErro("Dê um nome para a lista.");
    setOcupado(true);
    setErro("");
    try {
      const id = gerarChave();
      await setDoc(doc(db, "listas", id), {
        nome: nomeLista.trim(),
        tipo,
        donoId: usuario.uid,
        criadaEm: serverTimestamp(),
      });
      const lista = { id, nome: nomeLista.trim(), tipo };
      guardar(lista);
      onAbrir(lista);
    } catch {
      setErro("Não consegui criar a lista. Confira as Regras de Segurança no Firebase.");
    }
    setOcupado(false);
  }

  async function entrar(codigo) {
    const id = (codigo || chave).trim().toUpperCase();
    if (!id) return setErro("Digite a chave de acesso.");
    setOcupado(true);
    setErro("");
    try {
      const snap = await getDoc(doc(db, "listas", id));
      if (!snap.exists()) throw new Error("nao existe");
      const dados = snap.data();
      const lista = { id, nome: dados.nome, tipo: dados.tipo };
      guardar(lista);
      onAbrir(lista);
    } catch {
      setErro("Chave inválida, ou a lista é privada.");
    }
    setOcupado(false);
  }

  return (
    <div className="tela">
      <div className="linha" style={{ justifyContent: "space-between" }}>
        <h1>🛒 Olá, {nome}!</h1>
        <button className="sec pequeno" onClick={onTrocarNome}>Trocar nome</button>
      </div>

      {erro && <p className="erro">{erro}</p>}

      <h2>Minhas listas</h2>
      {listas.length === 0 && <p className="suave">Você ainda não tem listas. Crie uma abaixo 👇</p>}
      {listas.map((l) => (
        <div key={l.id} className="item">
          <button className="sec" style={{ flex: 1, textAlign: "left" }} onClick={() => onAbrir(l)}>
            {l.tipo === "privada" ? "🔒" : "👥"} {l.nome}
          </button>
          <button className="perigo pequeno" onClick={() => esquecer(l.id)} title="Tirar da minha tela">
            ✕
          </button>
        </div>
      ))}

      <div className="cartao">
        <h2>Criar nova lista</h2>
        <input
          placeholder="Nome (ex.: Mercado do mês)"
          value={nomeLista}
          onChange={(e) => setNomeLista(e.target.value)}
          onKeyDown={aoEnter(criar)}
          enterKeyHint="go"
        />
        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="publica">👥 Pública (quem tiver a chave entra)</option>
          <option value="privada">🔒 Privada (só eu)</option>
        </select>
        <button className="grande" disabled={ocupado} onClick={criar}>
          Criar lista
        </button>
      </div>

      <div className="cartao">
        <h2>Entrar com uma chave</h2>
        <input
          placeholder="Chave de acesso (ex.: K7M2XQ9A)"
          value={chave}
          autoCapitalize="characters"
          onChange={(e) => setChave(e.target.value)}
          onKeyDown={aoEnter(() => entrar())}
          enterKeyHint="go"
        />
                <button className="grande" disabled={ocupado} onClick={() => entrar()}>
          Entrar na lista
        </button>
      </div>

      <p className="suave" style={{ textAlign: "center", fontSize: 13 }}>
        Versão: {3.1}
      </p>
    </div>
  );
}