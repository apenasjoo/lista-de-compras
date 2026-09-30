import { useEffect, useState } from "react";
import { entrarAnonimo } from "./firebase";
import TelaInicial from "./TelaInicial";
import TelaLista from "./TelaLista";
import { aoEnter } from "./utils";

function TelaNome({ onSalvar }) {
  const [valor, setValor] = useState("");
  return (
    <div className="tela">
      <h1>🛒 Lista de Compras</h1>
      <div className="cartao">
        <p>Como você quer ser chamado? Seu nome aparece nos avisos para quem usa a lista com você.</p>
        <input
          placeholder="Seu nome"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          onKeyDown={aoEnter(() => valor.trim() && onSalvar(valor.trim()))}
          enterKeyHint="go"
        />
        <button
          className="grande"
          onClick={() => valor.trim() && onSalvar(valor.trim())}
        >
          Continuar
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [erro, setErro] = useState("");
  const [nome, setNome] = useState(localStorage.getItem("nome") || "");
  const [listaAberta, setListaAberta] = useState(null);

  useEffect(() => {
    entrarAnonimo()
      .then(setUsuario)
      .catch(() =>
        setErro("Não consegui conectar. Confira a internet e se o login Anônimo está ativado no Firebase.")
      );
  }, []);

  function salvarNome(n) {
    localStorage.setItem("nome", n);
    setNome(n);
  }

  if (erro) return <div className="tela"><p className="erro">{erro}</p></div>;
  if (!usuario) return <div className="tela"><p>Conectando…</p></div>;
  if (!nome) return <TelaNome onSalvar={salvarNome} />;

  if (listaAberta) {
    return (
      <TelaLista
        lista={listaAberta}
        usuario={usuario}
        meuNome={nome}
        onVoltar={() => setListaAberta(null)}
      />
    );
  }

  return (
    <TelaInicial
      usuario={usuario}
      nome={nome}
      onAbrir={setListaAberta}
      onTrocarNome={() => {
        localStorage.removeItem("nome");
        setNome("");
      }}
    />
  );
}