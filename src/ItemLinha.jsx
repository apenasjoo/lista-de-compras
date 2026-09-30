import { useEffect, useState } from "react";
import { PERECIVEIS } from "./catalogo";
import {
  aoEnter, formatarQtd, formatarReal, mediaPreco, paraNumero,
  precoBase, rotuloPreco, totalDoItem, totalPorBase,
} from "./utils";

const LIMITE_FREQUENCIA = 3; // quantas compras em 30 dias acende o selo 🌱

function textoPreco(preco) {
  return preco != null ? String(preco).replace(".", ",") : "";
}

// Campo de preço: Enter = salva e coloca no carrinho. Sair do campo = só salva.
function CampoPreco({ item, onSalvar }) {
  const [texto, setTexto] = useState(textoPreco(item.preco));

  useEffect(() => {
    setTexto(textoPreco(item.preco));
  }, [item.preco]);

  return (
    <input
      inputMode="decimal"
      enterKeyHint="done"
      placeholder={rotuloPreco(item.unidade)}
      value={texto}
      onChange={(e) => setTexto(e.target.value)}
      onBlur={() => onSalvar(item, paraNumero(texto), false)}
      onKeyDown={aoEnter(() => onSalvar(item, paraNumero(texto), true))}
    />
  );
}

export default function ItemLinha({
  item, categoria, registro, frequencia,
  onAlternar, onApagar, onSalvarPreco, onResponsavel,
}) {
  const base = precoBase(item);
  const media = mediaPreco(registro);
  const historico = registro?.historico || [];
  const ultimo = historico.length ? historico[historico.length - 1].p : null;

  // Compara o preço digitado agora com o da última compra
  const variacao = base != null && ultimo ? ((base - ultimo) / ultimo) * 100 : null;

  const mostrarSelo = PERECIVEIS.includes(categoria) && frequencia >= LIMITE_FREQUENCIA;

  return (
    <div className={"prod" + (item.comprado ? " comprado" : "")}>
      <div className="prod-topo">
        <button className="check" onClick={() => onAlternar(item)}>✓</button>
        <span className="emoji">{item.emoji}</span>
        <div className="info">
          <div className="nome">{item.nome}</div>
          <div className="detalhe">
            {formatarQtd(item.quantidade, item.unidade)} · {item.por}
          </div>
        </div>
        <button className="perigo pequeno" onClick={() => onApagar(item)}>🗑</button>
      </div>

      <div className="prod-baixo">
        <CampoPreco item={item} onSalvar={onSalvarPreco} />
        <button className="sec pequeno" onClick={() => onResponsavel(item)}>
          👤 {item.responsavel || "Sem responsável"}
        </button>
      </div>

      <div className="prod-notas">
        {item.preco != null && (
          <span className="nota">Total: {formatarReal(totalDoItem(item))}</span>
        )}
        {item.preco == null && media != null && (
          <span className="nota">≈ {formatarReal(totalPorBase(item, media))} (média)</span>
        )}
        {variacao != null && variacao > 1 && (
          <span className="nota sobe">▲ {Math.round(variacao)}% mais caro que da última vez</span>
        )}
        {variacao != null && variacao < -1 && (
          <span className="nota desce">▼ {Math.abs(Math.round(variacao))}% mais barato que da última vez</span>
        )}
        {mostrarSelo && (
          <span className="nota selo">
            🌱 Comprado {frequencia}x em 30 dias. Veja se ainda tem em casa!
          </span>
        )}
      </div>
    </div>
  );
}