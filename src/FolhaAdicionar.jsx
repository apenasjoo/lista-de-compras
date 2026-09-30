import { useState } from "react";
import { UNIDADES, CATEGORIAS, EMOJIS_NOVOS } from "./catalogo";
import { aoEnter, formatarQtd, slug } from "./utils";

const PASSO = { Unitário: 1, KG: 0.5, Litros: 0.5, Gramas: 100 };
const PADRAO = { Unitário: 1, KG: 1, Litros: 1, Gramas: 500 };

export default function FolhaAdicionar({ catalogo, onAdicionar, onFechar }) {
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState("Todas");
  const [unidade, setUnidade] = useState("Unitário");
  const [quantidade, setQuantidade] = useState(1);
  const [emoji, setEmoji] = useState("🛒");
  const [categoria, setCategoria] = useState("Outros");

  const busca = slug(texto);
  const nomeFinal = texto.trim();
  const existente = catalogo.find((i) => slug(i.nome) === busca);

  const sugestoes = catalogo
    .filter(
      (i) =>
        (filtro === "Todas" || i.categoria === filtro) && slug(i.nome).includes(busca)
    )
    .slice(0, filtro === "Todas" ? 12 : 60);

  // Quando o nome digitado é de um produto que já existe, já ajusta a unidade
  function digitar(valor) {
    setTexto(valor);
    const ex = catalogo.find((i) => slug(i.nome) === slug(valor));
    if (ex) {
      setUnidade(ex.unidade);
      setQuantidade(PADRAO[ex.unidade]);
    }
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

  function confirmar() {
    if (!nomeFinal) return;
    onAdicionar({ nomeItem: nomeFinal, unidade, quantidade, emoji, categoria });
  }

  return (
    <div className="folha-fundo" onClick={onFechar}>
      <div className="folha" onClick={(e) => e.stopPropagation()}>
        <h2>Adicionar item</h2>
        <input
          placeholder="Digite ou escolha um produto"
          value={texto}
          onChange={(e) => digitar(e.target.value)}
          onKeyDown={aoEnter(confirmar)}
          enterKeyHint="done"
          autoFocus
        />

        <div className="chips rolagem">
          <button
            className={"chip" + (filtro === "Todas" ? " ativo" : "")}
            onClick={() => setFiltro("Todas")}
          >
            Todas
          </button>
          {CATEGORIAS.map((c) => (
            <button
              key={c.nome}
              className={"chip" + (filtro === c.nome ? " ativo" : "")}
              onClick={() => setFiltro(c.nome)}
            >
              {c.emoji} {c.nome}
            </button>
          ))}
        </div>

        <div className="chips">
          {sugestoes.map((i) => (
            <button key={i.nome} className="chip" onClick={() => digitar(i.nome)}>
              {i.emoji} {i.nome}
            </button>
          ))}
        </div>

        {nomeFinal && !existente && (
          <div className="cartao novo-produto">
            <p style={{ marginTop: 0 }}>
              <strong>Produto novo!</strong> Escolha o ícone e o corredor:
            </p>
            <div className="chips emojis">
              {EMOJIS_NOVOS.map((e) => (
                <button
                  key={e}
                  className={e === emoji ? "ativo" : ""}
                  onClick={() => setEmoji(e)}
                >
                  {e}
                </button>
              ))}
            </div>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              {CATEGORIAS.map((c) => (
                <option key={c.nome} value={c.nome}>
                  {c.emoji} {c.nome}
                </option>
              ))}
            </select>
          </div>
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

        <button className="grande" disabled={!nomeFinal} onClick={confirmar}>
          Adicionar à lista
        </button>
      </div>
    </div>
  );
}