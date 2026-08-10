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

export function parseCopNumber(value: string): number | null {
  let s = value.trim().replace(/[$€£\s']/g, '');
  if (s.length === 0) return null;
  if (s.includes('.') && s.includes(',')) {
    s =
      s.lastIndexOf(',') > s.lastIndexOf('.')
        ? s.replace(/\./g, '').replace(',', '.')
        : s.replace(/,/g, '');
  } else if (s.includes(',')) {
    const after = s.split(',').pop() ?? '';
    s = /^\d{1,2}$/.test(after) ? s.replace(',', '.') : s.replace(/,/g, '');
  } else if (s.includes('.')) {
    const after = s.split('.').pop() ?? '';
    if (/^\d{3}$/.test(after)) s = s.replace(/\./g, '');
  }
  const n = Number(s);
  return Number.isNaN(n) ? null : n;
}

const SCALES: Record<string, number> = {
  mil: 1000,
  millon: 1e6,
  millones: 1e6,
  millardo: 1e9,
  millardos: 1e9,
  billon: 1e12,
  billones: 1e12,
  lucas: 1000,
  palos: 1e6,
  millo: 1e6,
  millos: 1e6,
};

const NUMBER_WORDS: Record<string, number> = {
  cero: 0,
  un: 1,
  uno: 1,
  una: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
  diez: 10,
  once: 11,
  doce: 12,
  trece: 13,
  catorce: 14,
  quince: 15,
  dieciseis: 16,
  diecisiete: 17,
  dieciocho: 18,
  diecinueve: 19,
  veinte: 20,
  veintiun: 21,
  veintiuno: 21,
  veintidos: 22,
  veintitres: 23,
  veinticuatro: 24,
  veinticinco: 25,
  veintiseis: 26,
  veintisiete: 27,
  veintiocho: 28,
  veintinueve: 29,
  treinta: 30,
  cuarenta: 40,
  cincuenta: 50,
  sesenta: 60,
  setenta: 70,
  ochenta: 80,
  noventa: 90,
  cien: 100,
  ciento: 100,
  doscientos: 200,
  trescientos: 300,
  cuatrocientos: 400,
  quinientos: 500,
  seiscientos: 600,
  setecientos: 700,
  ochocientos: 800,
  novecientos: 900,
  ...SCALES,
};

function parseNumberWords(tokens: string[]): number | null {
  let last: number | null = null;
  let i = 0;
  while (i < tokens.length) {
    if (tokens[i] === 'y' || !(tokens[i] in NUMBER_WORDS)) {
      i++;
      continue;
    }
    const run: number[] = [];
    while (i < tokens.length && (tokens[i] === 'y' || tokens[i] in NUMBER_WORDS)) {
      if (tokens[i] !== 'y') run.push(NUMBER_WORDS[tokens[i]]);
      i++;
    }
    if (run.length === 0) continue;
    let total = 0;
    let acc = 0;
    for (const v of run) {
      if (v >= 1000) {
        acc = (acc || 1) * v;
        total += acc;
        acc = 0;
      } else {
        acc += v;
      }
    }
    const value = total + acc;
    const hasScale = run.some((v) => v >= 1000);
    if (value > 0 && (hasScale || value >= 100)) last = value;
  }
  return last;
}

export function extractAmount(prompt: string): number | null {
  const raw = prompt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s.,'$-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const numPart = String.raw`\d+(?:[.,']\d+)*`;
  const moneyRe = new RegExp(
    String.raw`(?:\$\s*)?(${numPart})(\s*(?:mil|millon|millones|millardo|millardos|billon|billones|lucas|palos|millo|millos))?(?:\s*(?:pesos|dolares|euros|dls|usd|cop))?\b`,
    'g'
  );

  let last: number | null = null;
  for (const match of raw.matchAll(moneyRe)) {
    const num = match[1];
    const unit = (match[2] ?? '').trim();
    const parsed = parseCopNumber(num);
    if (parsed === null) continue;
    last = unit ? parsed * (SCALES[unit] ?? 1) : parsed;
  }
  if (last !== null) return last;

  const n = normalize(prompt);
  return parseNumberWords(n.split(' ').filter(Boolean));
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
