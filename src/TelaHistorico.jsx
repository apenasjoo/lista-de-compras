import { formatarQtd, formatarReal } from "./utils";

const NOME_UNIDADE = { Unitário: "un.", KG: "KG", Litros: "litro" };

function dataBR(ts) {
  const ms = ts?.toMillis ? ts.toMillis() : Date.now();
  return new Date(ms).toLocaleDateString("pt-BR");
}

export default function TelaHistorico({ lista, precos, compras, onVoltar }) {
  const produtos = Object.values(precos)
    .filter((p) => p.historico && p.historico.length > 0)
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <div className="tela">
      <button className="sec pequeno" onClick={onVoltar}>← Voltar para a lista</button>
      <h1>📊 Histórico de {lista.nome}</h1>

      <h2>Comparador de preços</h2>
      {produtos.length === 0 && (
        <p className="suave">
          Ainda não há preços guardados. Digite os preços no mercado e toque em “Finalizar compra”.
        </p>
      )}
      {produtos.map((p) => {
        const h = p.historico;
        const ultimo = h[h.length - 1].p;
        const anterior = h.length > 1 ? h[h.length - 2].p : null;
        const variacao = anterior ? ((ultimo - anterior) / anterior) * 100 : null;
        const menor = Math.min(...h.map((x) => x.p));
        const un = NOME_UNIDADE[p.unidadeBase] || p.unidadeBase;

        return (
          <details key={p.nome + p.unidadeBase} className="cartao">
            <summary style={{ cursor: "pointer" }}>
              <strong>{p.nome}</strong> · {formatarReal(ultimo)}/{un}{" "}
              {variacao != null && variacao > 1 && (
                <span className="nota sobe">▲ {Math.round(variacao)}%</span>
              )}
              {variacao != null && variacao < -1 && (
                <span className="nota desce">▼ {Math.abs(Math.round(variacao))}%</span>
              )}
            </summary>
            <p className="suave" style={{ marginBottom: 4 }}>
              Menor preço já pago: {formatarReal(menor)}/{un}
            </p>
            {[...h].reverse().map((x) => (
              <div key={x.d} className="suave">
                {new Date(x.d).toLocaleDateString("pt-BR")}: {formatarReal(x.p)}/{un}
              </div>
            ))}
          </details>
        );
      })}

      <h2 style={{ marginTop: 28 }}>Compras anteriores</h2>
      {compras.length === 0 && <p className="suave">Nenhuma compra finalizada ainda.</p>}
      {compras.map((c) => (
        <details key={c.id} className="cartao">
          <summary style={{ cursor: "pointer" }}>
            <strong>{dataBR(c.criadaEm)}</strong> · {formatarReal(c.total)} · {c.por}{" "}
            {c.orcamento > 0 && c.total <= c.orcamento && <span title="Dentro do orçamento">🌱</span>}
          </summary>
          {c.itens.map((i, n) => (
            <div key={n} className="suave">
              {i.emoji} {i.nome} ({formatarQtd(i.quantidade, i.unidade)}) — {formatarReal(i.total)}
            </div>
          ))}
        </details>
      ))}
    </div>
  );
}