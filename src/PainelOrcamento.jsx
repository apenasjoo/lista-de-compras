import { useEffect, useState } from "react";
import { aoEnter, formatarReal, paraNumero } from "./utils";

export default function PainelOrcamento({
  orcamento,
  totalCarrinho,
  estimado,
  semEstimativa,
  onSalvar,
}) {
  const [texto, setTexto] = useState("");

  useEffect(() => {
    setTexto(orcamento ? String(orcamento).replace(".", ",") : "");
  }, [orcamento]);

  const pct = orcamento ? (totalCarrinho / orcamento) * 100 : 0;
  const faixa = pct >= 100 ? "estourou" : pct >= 80 ? "atencao" : "";

  function salvar() {
    onSalvar(paraNumero(texto));
  }

  return (
    <div className="cartao">
      <h2>💰 Orçamento</h2>
      <input
        className="sem-margem"
        inputMode="decimal"
        enterKeyHint="done"
        placeholder="Teto de gastos (R$) — ex.: 500"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={salvar}
        onKeyDown={aoEnter(salvar)}
      />

      {orcamento > 0 && (
        <>
          <div className={"barra " + faixa}>
            <div style={{ width: Math.min(pct, 100) + "%" }} />
          </div>
          <p className={"msg-orc " + faixa}>
            {faixa === "estourou" && `🚨 Passou do teto em ${formatarReal(totalCarrinho - orcamento)}!`}
            {faixa === "atencao" && `⚠️ Atenção: já usou ${Math.round(pct)}% do orçamento.`}
            {faixa === "" && `Ainda sobram ${formatarReal(orcamento - totalCarrinho)} (${Math.round(pct)}% usado).`}
          </p>
        </>
      )}

      <p style={{ margin: "8px 0 0" }}>
        🛒 No carrinho: <strong>{formatarReal(totalCarrinho)}</strong>
        {orcamento > 0 && <> de {formatarReal(orcamento)}</>}
      </p>
      <p style={{ margin: "4px 0 0" }}>
        📋 Estimativa da lista: <strong>{formatarReal(estimado)}</strong>
      </p>
      {semEstimativa > 0 && (
        <p className="suave" style={{ margin: "4px 0 0", fontSize: 14 }}>
          {semEstimativa} {semEstimativa === 1 ? "item ainda não tem" : "itens ainda não têm"} preço nem histórico.
        </p>
      )}
    </div>
  );
}