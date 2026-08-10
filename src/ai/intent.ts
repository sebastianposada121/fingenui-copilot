export type Intent = 'transaction' | 'financial_impact' | 'shopping_list' | 'financial_report';

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractAmount(prompt: string): number | null {
  const n = normalize(prompt);

  const currencyMatch = n.match(
    /\$\s*(\d+(?:[.,]\d{1,2})?)|(\d+(?:[.,]\d{1,2})?)\s*(dolares|pesos|euros|dls|usd)\b/
  );
  if (currencyMatch) return toNumber(currencyMatch[1] ?? currencyMatch[2]);

  const keywordMatch = n.match(/(?:por|con|de|hasta|presupuesto|maximo)\s+(\d+(?:[.,]\d{1,2})?)/);
  if (keywordMatch) return toNumber(keywordMatch[1]);

  const allNumbers = [...n.matchAll(/(\d+(?:[.,]\d{1,2})?)/g)].map((match) => match[1]);
  if (allNumbers.length > 0) return toNumber(allNumbers[allNumbers.length - 1]);
  return null;
}

function toNumber(raw: string): number | null {
  const value = parseFloat(raw.replace(',', '.'));
  if (Number.isNaN(value)) return null;
  return value;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const hasWord = (text: string, word: string) =>
  new RegExp(`(?:^|[^\\p{L}])${escapeRe(word)}(?:$|[^\\p{L}])`, 'u').test(text);

const matchesPhrase = (text: string, phrase: string) =>
  phrase.includes(' ') ? text.includes(phrase) : hasWord(text, phrase);

const TRANSACTION_STRONG = [
  'gaste',
  'gastamos',
  'pague',
  'pagamos',
  'compre',
  'compraron',
  'me costo',
  'transferi',
  'deposite',
  'abone',
  'debo',
  'deuda',
  'recibi',
  'recibire',
  'pagaron',
  'registra',
  'registrar',
  'registre',
  'sueldo',
  'nomina',
  'salario',
  'ingreso',
  'ingresaron',
  'depositaron',
  'me entraron',
];

const TRANSACTION_WEAK = ['gasto', 'gastar', 'pago', 'pagar', 'compra', 'factura'];

const INCOME_WORDS = [
  'sueldo',
  'nomina',
  'salario',
  'ingreso',
  'ingresaron',
  'depositaron',
  'recibi',
  'recibire',
  'pagaron',
  'me entraron',
  'me pagaron',
];

const IMPACT_WORDS = [
  'puedo comprar',
  'puedo pagar',
  'puedo costear',
  'me alcanza',
  'me alcanzaria',
  'alcanza para',
  'conviene',
  'conveniente',
  'es viable',
  'viable',
  'es prudente',
  'prudente',
  'como afecta',
  'cuanto afecta',
  'cuanto me afecta',
  'afectaria',
  'impacto',
  'merece la pena',
  'deberia comprar',
  'debo comprar',
  'me conviene',
  'cuanto cuesta',
  'cuanto vale',
  'cuesta',
  'es caro',
  'muy caro',
  'comprarlo',
];

const PRODUCT_BUY_WORDS = ['comprar', 'comprarlo', 'cuesta', 'cuanto cuesta', 'cuanto vale', 'adquirir'];

const DESIRE_BUY_PHRASES = [
  'quiero comprar',
  'quisiera comprar',
  'me gustaria comprar',
  'me gustaria adquirir',
  'quiero adquirir',
  'puedo comprar',
  'puedo adquirir',
  'puedo pagar',
  'estoy pensando en comprar',
  'voy a comprar',
  'pienso comprar',
  'quiero darme',
  'me voy a comprar',
];

const PRODUCT_WORDS = [
  'amazon',
  'laptop',
  'iphone',
  'ipad',
  'celular',
  'telefono',
  'smartphone',
  'tv',
  'television',
  'consola',
  'playstation',
  'xbox',
  'tenis',
  'zapatos',
  'ropa',
  'nevera',
  'lavadora',
  'carro',
  'moto',
  'boleta',
  'viaje',
  'cafetera',
  'aire',
];

const LIST_WORDS = [
  'lista',
  'lista de compras',
  'cena',
  'mercado',
  'supermercado',
  'ingredientes',
  'checklist',
  'mandado',
  'para la cena',
  'compras para',
  'super',
];

const REPORT_WORDS = [
  'reporte',
  'resumen',
  'dashboard',
  'analisis',
  'analitica',
  'por categoria',
  'gastos por categoria',
  'situacion financiera',
  'estado financiero',
  'como voy',
  'cuanto gasto',
  'cuanto estoy gastando',
  'en que gasto',
  'donde gasto',
  'mis gastos',
  'balance general',
  'recomendaciones',
  'ahorro',
  'insight',
];

export function classifyIntent(prompt: string): Intent {
  const norm = normalize(prompt);
  const lower = prompt.toLowerCase();
  const isQuestion = lower.includes('?') || lower.includes('¿');
  const amount = extractAmount(prompt);

  let tx = 0;
  let strongTx = 0;
  let imp = 0;
  let list = 0;
  let rep = 0;

  for (const w of TRANSACTION_STRONG) if (matchesPhrase(norm, w)) {
    tx += 2;
    strongTx += 2;
  }
  for (const w of TRANSACTION_WEAK) if (matchesPhrase(norm, w)) tx += 1;
  if (amount !== null && tx > 0) tx += 1;

  for (const p of IMPACT_WORDS) if (matchesPhrase(norm, p)) imp += 2;
  for (const p of DESIRE_BUY_PHRASES) if (matchesPhrase(norm, p)) imp += 2;
  if (amount !== null && PRODUCT_BUY_WORDS.some((w) => matchesPhrase(norm, w))) imp += 2;
  if (strongTx === 0 && PRODUCT_BUY_WORDS.some((w) => matchesPhrase(norm, w)) && PRODUCT_WORDS.some((w) => matchesPhrase(norm, w))) imp += 2;
  if (isQuestion && PRODUCT_WORDS.some((w) => matchesPhrase(norm, w))) imp += 1;
  if (isQuestion) imp += 1;

  for (const w of LIST_WORDS) if (matchesPhrase(norm, w)) list += 1.5;
  for (const w of REPORT_WORDS) if (matchesPhrase(norm, w)) rep += 1.5;

  if (imp > 0 && imp >= tx) return 'financial_impact';
  if (tx > 0 && tx >= list) return 'transaction';
  if (list > 0) return 'shopping_list';
  if (rep > 0) return 'financial_report';
  return 'financial_report';
}

export function isIncomeIntent(prompt: string): boolean {
  const norm = normalize(prompt);
  return INCOME_WORDS.some((w) => matchesPhrase(norm, w));
}

export function detectCategory(prompt: string): string {
  const norm = normalize(prompt);
  if (
    ['pantalon', 'pantalones', 'tenis', 'zapatos', 'zapatilla', 'zapatillas', 'ropa', 'camiseta', 'camisa', 'blusa', 'vestido', 'falda', 'chaqueta', 'abrigo', 'sueter', 'jean', 'gorra', 'bolso'].some((w) =>
      matchesPhrase(norm, w)
    )
  ) {
    return 'Ropa';
  }
  if (
    ['nevera', 'refrigerador', 'refrigeradora', 'lavadora', 'secadora', 'microondas', 'estufa', 'horno', 'aspiradora', 'licuadora', 'cafetera', 'electrodomestico', 'electrodomesticos'].some((w) =>
      matchesPhrase(norm, w)
    )
  ) {
    return 'Electrodomésticos';
  }
  if (
    ['laptop', 'portatil', 'computador', 'computadora', 'iphone', 'ipad', 'celular', 'smartphone', 'tablet', 'tv', 'television', 'monitor', 'consola', 'playstation', 'xbox', 'audifonos', 'parlante', 'mouse', 'teclado', 'tecnologia'].some((w) =>
      matchesPhrase(norm, w)
    )
  ) {
    return 'Tecnología';
  }
  if (
    ['libro', 'libros', 'colegio', 'escuela', 'universidad', 'curso', 'cursos', 'matricula', 'mensualidad', 'estudios', 'beca', 'capacitacion', 'tutoria'].some((w) =>
      matchesPhrase(norm, w)
    )
  ) {
    return 'Educación';
  }
  if (
    ['mueble', 'muebles', 'sofa', 'cama', 'lampara', 'cortinas', 'decoracion', 'sabanas', 'vajilla', 'toalla', 'silla', 'escritorio', 'hogar'].some((w) =>
      matchesPhrase(norm, w)
    )
  ) {
    return 'Hogar';
  }
  if (
    ['perro', 'perros', 'gato', 'gatos', 'mascota', 'mascotas', 'veterinario', 'croqueta', 'croquetas', 'correa', 'vacunas', 'arenero'].some((w) =>
      matchesPhrase(norm, w)
    )
  ) {
    return 'Mascotas';
  }
  if (
    ['supermercado', 'super', 'mercado', 'restaurante', 'cena', 'almuerzo', 'comida', 'cafe', 'cafeteria', 'verduras', 'panaderia', 'fruta', 'frutas', 'carne', 'pollo', 'pan', 'queso', 'despensa'].some((w) =>
      matchesPhrase(norm, w)
    )
  ) {
    return 'Alimentos';
  }
  if (
    ['amazon', 'regalo', 'regalos', 'tienda', 'tiendas', 'compra', 'compras', 'marketplace', 'retail'].some((w) => matchesPhrase(norm, w))
  ) {
    return 'Compras';
  }
  if (['arriendo', 'renta', 'hipoteca', 'apartamento', 'cuota de vivienda'].some((w) => matchesPhrase(norm, w))) {
    return 'Vivienda';
  }
  if (
    ['servicio', 'internet', 'luz', 'agua', 'gas', 'telefono', 'suscripcion', 'suscripciones', 'netflix', 'spotify', 'cloud', 'plan movil', 'factura'].some((w) =>
      matchesPhrase(norm, w)
    )
  ) {
    return 'Servicios';
  }
  if (['uber', 'taxi', 'transporte', 'bus', 'gasolina', 'parqueadero', 'parqueo', 'bicicleta'].some((w) => matchesPhrase(norm, w))) {
    return 'Transporte';
  }
  if (['cine', 'concierto', 'viaje', 'hotel', 'salida', 'videojuego', 'videojuegos', 'streaming', 'bar', 'discoteca'].some((w) => matchesPhrase(norm, w))) {
    return 'Ocio';
  }
  if (['farmacia', 'medico', 'medicina', 'hospital', 'salud', 'doctor', 'gimnasio'].some((w) => matchesPhrase(norm, w))) {
    return 'Salud';
  }
  return 'Otros';
}
