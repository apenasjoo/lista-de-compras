export const UNIDADES = ["Unitário", "KG", "Gramas", "Litros"];

// A ordem aqui é a ordem dos corredores no mercado
export const CATEGORIAS = [
  { nome: "Hortifruti", emoji: "🥬" },
  { nome: "Padaria", emoji: "🍞" },
  { nome: "Açougue e Peixes", emoji: "🥩" },
  { nome: "Frios e Laticínios", emoji: "🧀" },
  { nome: "Mercearia", emoji: "🍚" },
  { nome: "Bebidas", emoji: "🥤" },
  { nome: "Limpeza", emoji: "🧼" },
  { nome: "Higiene", emoji: "🧴" },
  { nome: "Outros", emoji: "📦" },
];

// Categorias de produtos que estragam (usadas no selo de compra consciente)
export const PERECIVEIS = ["Hortifruti", "Padaria", "Açougue e Peixes", "Frios e Laticínios"];

// Ícones para escolher quando você cadastra um produto novo
export const EMOJIS_NOVOS = [
  "🛒", "🍎", "🍌", "🍊", "🍇", "🍓", "🥕", "🥦", "🥬", "🍅",
  "🥔", "🍞", "🥩", "🍗", "🐟", "🍤", "🧀", "🥛", "🥚", "🍚",
  "🍝", "🍫", "🥤", "🍺", "🧼", "🧴", "🧻", "🐶",
];

const H = "Hortifruti", P = "Padaria", A = "Açougue e Peixes", F = "Frios e Laticínios";
const M = "Mercearia", B = "Bebidas", L = "Limpeza", G = "Higiene", O = "Outros";

export const CATALOGO_BASE = [
  // Frutas
  { nome: "Banana", emoji: "🍌", unidade: "KG", categoria: H },
  { nome: "Maçã", emoji: "🍎", unidade: "KG", categoria: H },
  { nome: "Laranja", emoji: "🍊", unidade: "KG", categoria: H },
  { nome: "Uva", emoji: "🍇", unidade: "KG", categoria: H },
  { nome: "Melancia", emoji: "🍉", unidade: "Unitário", categoria: H },
  { nome: "Morango", emoji: "🍓", unidade: "Gramas", categoria: H },
  { nome: "Abacaxi", emoji: "🍍", unidade: "Unitário", categoria: H },
  { nome: "Manga", emoji: "🥭", unidade: "KG", categoria: H },
  { nome: "Limão", emoji: "🍋", unidade: "KG", categoria: H },
  { nome: "Pera", emoji: "🍐", unidade: "KG", categoria: H },
  { nome: "Pêssego", emoji: "🍑", unidade: "KG", categoria: H },
  { nome: "Kiwi", emoji: "🥝", unidade: "Unitário", categoria: H },
  { nome: "Melão", emoji: "🍈", unidade: "Unitário", categoria: H },
  { nome: "Coco", emoji: "🥥", unidade: "Unitário", categoria: H },
  { nome: "Abacate", emoji: "🥑", unidade: "KG", categoria: H },
  // Legumes e verduras
  { nome: "Tomate", emoji: "🍅", unidade: "KG", categoria: H },
  { nome: "Cebola", emoji: "🧅", unidade: "KG", categoria: H },
  { nome: "Batata", emoji: "🥔", unidade: "KG", categoria: H },
  { nome: "Cenoura", emoji: "🥕", unidade: "KG", categoria: H },
  { nome: "Alho", emoji: "🧄", unidade: "Gramas", categoria: H },
  { nome: "Alface", emoji: "🥬", unidade: "Unitário", categoria: H },
  { nome: "Brócolis", emoji: "🥦", unidade: "Unitário", categoria: H },
  { nome: "Pepino", emoji: "🥒", unidade: "KG", categoria: H },
  { nome: "Milho", emoji: "🌽", unidade: "Unitário", categoria: H },
  { nome: "Berinjela", emoji: "🍆", unidade: "KG", categoria: H },
  { nome: "Pimentão", emoji: "🫑", unidade: "KG", categoria: H },
  { nome: "Cogumelo", emoji: "🍄", unidade: "Gramas", categoria: H },
  // Padaria
  { nome: "Pão", emoji: "🍞", unidade: "Unitário", categoria: P },
  { nome: "Pão de forma", emoji: "🍞", unidade: "Unitário", categoria: P },
  { nome: "Croissant", emoji: "🥐", unidade: "Unitário", categoria: P },
  { nome: "Bolo", emoji: "🍰", unidade: "Unitário", categoria: P },
  // Açougue e peixes
  { nome: "Carne", emoji: "🥩", unidade: "KG", categoria: A },
  { nome: "Frango", emoji: "🍗", unidade: "KG", categoria: A },
  { nome: "Linguiça", emoji: "🌭", unidade: "KG", categoria: A },
  { nome: "Bacon", emoji: "🥓", unidade: "Gramas", categoria: A },
  { nome: "Tilápia", emoji: "🐟", unidade: "KG", categoria: A },
  { nome: "Salmão", emoji: "🐟", unidade: "KG", categoria: A },
  { nome: "Sardinha", emoji: "🐟", unidade: "KG", categoria: A },
  { nome: "Camarão", emoji: "🍤", unidade: "KG", categoria: A },
  { nome: "Lula", emoji: "🦑", unidade: "KG", categoria: A },
  // Frios e laticínios
  { nome: "Leite", emoji: "🥛", unidade: "Litros", categoria: F },
  { nome: "Queijo", emoji: "🧀", unidade: "Gramas", categoria: F },
  { nome: "Presunto", emoji: "🍖", unidade: "Gramas", categoria: F },
  { nome: "Manteiga", emoji: "🧈", unidade: "Unitário", categoria: F },
  { nome: "Iogurte", emoji: "🥣", unidade: "Unitário", categoria: F },
  { nome: "Ovos", emoji: "🥚", unidade: "Unitário", categoria: F },
  { nome: "Creme de leite", emoji: "🥫", unidade: "Unitário", categoria: F },
  // Mercearia
  { nome: "Arroz", emoji: "🍚", unidade: "KG", categoria: M },
  { nome: "Feijão", emoji: "🫘", unidade: "KG", categoria: M },
  { nome: "Açúcar", emoji: "🍬", unidade: "KG", categoria: M },
  { nome: "Café", emoji: "☕", unidade: "Gramas", categoria: M },
  { nome: "Óleo", emoji: "🛢️", unidade: "Unitário", categoria: M },
  { nome: "Macarrão", emoji: "🍝", unidade: "Gramas", categoria: M },
  { nome: "Farinha", emoji: "🌾", unidade: "KG", categoria: M },
  { nome: "Sal", emoji: "🧂", unidade: "KG", categoria: M },
  { nome: "Molho de tomate", emoji: "🥫", unidade: "Unitário", categoria: M },
  { nome: "Atum em lata", emoji: "🥫", unidade: "Unitário", categoria: M },
  { nome: "Bolacha", emoji: "🍪", unidade: "Unitário", categoria: M },
  { nome: "Cereal", emoji: "🥣", unidade: "Unitário", categoria: M },
  { nome: "Chocolate", emoji: "🍫", unidade: "Unitário", categoria: M },
  { nome: "Pipoca", emoji: "🍿", unidade: "Unitário", categoria: M },
  // Bebidas
  { nome: "Refrigerante", emoji: "🥤", unidade: "Litros", categoria: B },
  { nome: "Suco", emoji: "🧃", unidade: "Litros", categoria: B },
  { nome: "Água", emoji: "💧", unidade: "Litros", categoria: B },
  { nome: "Cerveja", emoji: "🍺", unidade: "Unitário", categoria: B },
  { nome: "Vinho", emoji: "🍷", unidade: "Unitário", categoria: B },
  { nome: "Chá", emoji: "🍵", unidade: "Unitário", categoria: B },
  // Limpeza
  { nome: "Sabão em pó", emoji: "🧼", unidade: "Unitário", categoria: L },
  { nome: "Detergente", emoji: "🧽", unidade: "Unitário", categoria: L },
  { nome: "Desinfetante", emoji: "🧴", unidade: "Unitário", categoria: L },
  { nome: "Água sanitária", emoji: "🧴", unidade: "Unitário", categoria: L },
  { nome: "Amaciante", emoji: "🧺", unidade: "Unitário", categoria: L },
  { nome: "Esponja", emoji: "🧽", unidade: "Unitário", categoria: L },
  { nome: "Saco de lixo", emoji: "🗑️", unidade: "Unitário", categoria: L },
  // Higiene
  { nome: "Papel higiênico", emoji: "🧻", unidade: "Unitário", categoria: G },
  { nome: "Sabonete", emoji: "🧼", unidade: "Unitário", categoria: G },
  { nome: "Shampoo", emoji: "🧴", unidade: "Unitário", categoria: G },
  { nome: "Creme dental", emoji: "🪥", unidade: "Unitário", categoria: G },
  { nome: "Desodorante", emoji: "🧴", unidade: "Unitário", categoria: G },
  { nome: "Fralda", emoji: "👶", unidade: "Unitário", categoria: G },
  // Outros
  { nome: "Pilha", emoji: "🔋", unidade: "Unitário", categoria: O },
  { nome: "Lâmpada", emoji: "💡", unidade: "Unitário", categoria: O },
  { nome: "Ração", emoji: "🐶", unidade: "KG", categoria: O },
  { nome: "Gelo", emoji: "🧊", unidade: "Unitário", categoria: O },
];