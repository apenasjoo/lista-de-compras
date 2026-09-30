// Funções de ajuda usadas em várias telas

// Faz um campo de texto executar uma ação quando aperta Enter
export const aoEnter = (acao) => (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    acao();
  }
};

export function formatarReal(n) {
  return (n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarQtd(q, u) {
  return u === "Unitário" ? `${q} un.` : `${q} ${u}`;
}

// Transforma "12,50" ou "1.250,00" ou "12.5" em número. Devolve null se estiver vazio/inválido.
export function paraNumero(texto) {
  let s = String(texto).trim().replace(/[^\d.,]/g, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = parseFloat(s);
  return isNaN(n) || n < 0 ? null : n;
}

// "Maçã Verde" -> "maca-verde" (serve para comparar nomes sem se preocupar com acento)
export function slug(nome) {
  return String(nome)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Gramas é convertido para KG para comparar preços de forma justa
export function unidadeBase(unidade) {
  return unidade === "Gramas" ? "KG" : unidade;
}

// Texto que aparece dentro do campo de preço
export function rotuloPreco(unidade) {
  return {
    Unitário: "R$ por un.",
    KG: "R$ por KG",
    Litros: "R$ por litro",
    Gramas: "R$ do pacote",
  }[unidade];
}

// Quanto custa a linha inteira do item.
// Unitário/KG/Litros: preço × quantidade. Gramas: o preço digitado já é do pacote todo.
export function totalDoItem(item) {
  if (item.preco == null) return 0;
  return item.unidade === "Gramas" ? item.preco : item.preco * item.quantidade;
}

// Preço "por unidade-base" (por un., por KG ou por litro). Serve para comparar compras diferentes.
export function precoBase(item) {
  if (item.preco == null) return null;
  return item.unidade === "Gramas" ? item.preco / (item.quantidade / 1000) : item.preco;
}

// Faz o caminho contrário: dado um preço-base, calcula o total da linha
export function totalPorBase(item, base) {
  return item.unidade === "Gramas" ? base * (item.quantidade / 1000) : base * item.quantidade;
}

// Identificador do produto no histórico de preços (ex.: "arroz__KG")
export function chavePreco(nome, unidade) {
  return `${slug(nome)}__${unidadeBase(unidade)}`;
}

// Média dos últimos 5 preços pagos
export function mediaPreco(registro) {
  if (!registro || !registro.historico || registro.historico.length === 0) return null;
  const ultimos = registro.historico.slice(-5);
  return ultimos.reduce((soma, h) => soma + h.p, 0) / ultimos.length;
}

// Notificação do celular (só funciona se a pessoa permitiu)
export async function notificar(titulo, corpo) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(titulo, { body: corpo, icon: "/icon-192.png", tag: "lista-compras" });
      return;
    }
  } catch {
    /* tenta o jeito simples abaixo */
  }
  try {
    new Notification(titulo, { body: corpo, icon: "/icon-192.png" });
  } catch {
    /* sem notificação neste aparelho */
  }
}