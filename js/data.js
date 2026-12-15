/* AETHERIS — catálogo
   Todas as fotografias: Unsplash (https://unsplash.com/license) — uso livre, servidas pela CDN oficial
   com formato/tamanho otimizados automaticamente (auto=format, w=…). */

const U = (id, w = 900, extra = '') =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=78${extra}`;

const srcset = (id, sizes = [480, 800, 1200, 1600]) =>
  sizes.map((w) => `${U(id, w)} ${w}w`).join(', ');

const SCENES = {
  hero: '1593640408182-31c70c8268f5',      // setup gamer premium
  heroAlt: '1542751371-adc38448a05e',      // setup escuro
  offers: '1511512578047-dfb367046420',    // sala gamer
  exp1: '1593062096033-9a26b09da705',      // mesa com notebook
  exp2: '1593305841991-05c297ba4575',      // estação com monitor
  exp3: '1598488035139-bdbb2231ce04',      // estúdio
  exp4: '1616588589676-62b3bd4ff6d2',      // quarto gamer
  manifesto: '1518770660439-4636190af475', // placa de circuito
  newsletter: '1511882150382-421056c89033',
};

const CATEGORIES = [
  { id: 'computadores', name: 'Computadores', tagline: 'PCs gamer, workstations e notebooks de alto desempenho.', img: '1547082299-de196ea013d6' },
  { id: 'teclados', name: 'Teclados', tagline: 'Mecânicos, customizados e silenciosos.', img: '1550009158-9ebf69173e03' },
  { id: 'mouses', name: 'Mouses', tagline: 'Precisão em cada clique.', img: '1563297007-0686b7003af7' },
  { id: 'fones', name: 'Fones', tagline: 'Headphones, headsets e true wireless. Som que você sente.', img: '1484704849700-f032a568e944' },
];

const PRODUCTS = [
  // ---------- Computadores
  { id: 'titan-rtx', name: 'PC Gamer Titan RTX', brand: 'Vortex', cat: 'computadores', price: 18999, old: 21499, rating: 4.9, reviews: 412, tags: ['popular', 'offer'],
    img: '1587202372634-32705e3bf49c',
    desc: 'Gabinete em vidro temperado com iluminação ARGB sincronizada, refrigeração otimizada e a combinação de processamento e gráficos para jogar em 4K sem concessões.',
    specs: { Processador: '16 núcleos / 5,7 GHz', Placa: 'GPU 24 GB GDDR6X', Memória: '64 GB DDR5 6000', Armazenamento: '2 TB NVMe Gen4', Fonte: '1000 W 80+ Gold' } },
  { id: 'hydra-liquid', name: 'PC Hydra Liquid Edition', brand: 'Vortex', cat: 'computadores', price: 24990, rating: 5.0, reviews: 128, tags: ['new'],
    img: '1555680202-c86f0e12f086',
    desc: 'Water cooling customizado em loop rígido, componentes premium e montagem artesanal. Uma peça de exposição com desempenho de estúdio.',
    specs: { Processador: '24 núcleos / 6,0 GHz', Placa: 'GPU 24 GB GDDR6X', Memória: '96 GB DDR5 6400', Armazenamento: '4 TB NVMe Gen5', Refrigeração: 'Loop customizado 420 mm' } },
  { id: 'nebula-setup', name: 'Setup Completo Nebula', brand: 'AETHERIS', cat: 'computadores', price: 32490, old: 35900, rating: 4.8, reviews: 76, tags: ['offer', 'popular'],
    img: '1598550476439-6847785fcea6',
    desc: 'O ecossistema completo: PC de alto desempenho, monitores, periféricos e iluminação ambiente calibrada. Chega montado e configurado.',
    specs: { Inclui: 'PC + 2 monitores + periféricos', Monitores: '27\" QHD 240 Hz', Iluminação: 'Kit ambiente RGB', Montagem: 'Instalação no local', Garantia: '3 anos' } },
  { id: 'studio-aio', name: 'Workstation All-in-One 27\"', brand: 'Lumen', cat: 'computadores', price: 15499, rating: 4.7, reviews: 203, tags: [],
    img: '1527443224154-c4a3942d3acf',
    desc: 'Tela 5K de bordas finas, corpo em alumínio de peça única e silêncio absoluto. Feita para criadores que valorizam espaço e elegância.',
    specs: { Tela: '27\" 5K, 600 nits', Processador: '12 núcleos', Memória: '32 GB unificada', Armazenamento: '1 TB SSD', Conexões: '4× Thunderbolt' } },
  { id: 'phantom-16', name: 'Notebook Gamer Phantom 16', brand: 'Vortex', cat: 'computadores', price: 16799, old: 18999, rating: 4.8, reviews: 341, tags: ['popular', 'offer'],
    img: '1603302576837-37561b2e2302',
    desc: 'Tela de 240 Hz, teclado RGB por tecla e chassi em alumínio usinado. Desempenho de desktop em 2,4 kg.',
    specs: { Tela: '16\" QHD+ 240 Hz', Processador: '14 núcleos / 5,4 GHz', Placa: 'GPU 12 GB', Memória: '32 GB DDR5', Bateria: '99 Wh' } },
  { id: 'air-13', name: 'Ultrabook Air 13', brand: 'Lumen', cat: 'computadores', price: 8999, rating: 4.9, reviews: 589, tags: ['popular'],
    img: '1611186871348-b1ce696e52c9',
    desc: 'Apenas 1,1 kg e 11 mm de espessura. Bateria para o dia inteiro e silêncio total, sem ventoinhas.',
    specs: { Tela: '13,6\" Liquid 500 nits', Processador: '8 núcleos eficientes', Memória: '16 GB', Armazenamento: '512 GB SSD', Bateria: 'Até 18 h' } },
  { id: 'pro-14', name: 'Notebook Pro 14 Creator', brand: 'Lumen', cat: 'computadores', price: 14290, rating: 4.9, reviews: 267, tags: ['new'],
    img: '1517336714731-489689fd1ca8',
    desc: 'Painel mini-LED com 1.600 nits de pico, cores calibradas de fábrica e desempenho para edição 8K.',
    specs: { Tela: '14,2\" mini-LED 120 Hz', Processador: '12 núcleos', Memória: '36 GB unificada', Armazenamento: '1 TB SSD', Bateria: 'Até 22 h' } },
  { id: 'business-15', name: 'Notebook Business 15', brand: 'Onyx', cat: 'computadores', price: 5499, old: 6299, rating: 4.6, reviews: 412, tags: ['offer'],
    img: '1588872657578-7efd1f1555ed',
    desc: 'Confiável, discreto e seguro. Leitor biométrico, webcam com obturador físico e teclado silencioso.',
    specs: { Tela: '15,6\" Full HD IPS', Processador: '10 núcleos', Memória: '16 GB DDR4', Armazenamento: '512 GB SSD', Segurança: 'TPM 2.0 + biometria' } },

  // ---------- Teclados
  { id: 'tkl-onyx', name: 'Teclado Mecânico Onyx TKL', brand: 'Onyx', cat: 'teclados', price: 899, old: 1099, rating: 4.8, reviews: 1543, tags: ['popular', 'offer'],
    img: '1618384887929-16ec33fab9ef',
    desc: 'Switches lineares lubrificados de fábrica, gaskets de silicone e corpo de alumínio. Som e toque refinados.',
    specs: { Layout: 'TKL ABNT2', Switches: 'Lineares 45 g', Conexão: 'USB-C / 2.4 GHz / BT', Corpo: 'Alumínio CNC', Bateria: '4.000 mAh' } },
  { id: 'keycap-artisan', name: 'Teclado Custom Artisan', brand: 'Onyx', cat: 'teclados', price: 1290, rating: 4.9, reviews: 287, tags: ['new'],
    img: '1595225476474-87563907a212',
    desc: 'Keycaps PBT double-shot, hot-swap e placa de latão. Um teclado para quem leva digitação a sério.',
    specs: { Layout: '75%', Switches: 'Hot-swap 5 pinos', Keycaps: 'PBT double-shot', Placa: 'Latão', Conexão: 'USB-C' } },
  { id: 'slim-wireless', name: 'Teclado Slim Wireless', brand: 'Lumen', cat: 'teclados', price: 649, old: 799, rating: 4.7, reviews: 1876, tags: ['offer'],
    img: '1587829741301-dc798b83add3',
    desc: 'Perfil baixo, teclas tesoura silenciosas e conexão com até 3 dispositivos. Elegância para a mesa de trabalho.',
    specs: { Layout: 'Full-size ABNT2', Mecanismo: 'Tesoura low-profile', Conexão: 'Bluetooth 5.1 / USB-C', Bateria: 'Até 3 meses', Peso: '460 g' } },
  { id: 'studio-compact', name: 'Teclado Studio Compact', brand: 'Lumen', cat: 'teclados', price: 999, rating: 4.8, reviews: 642, tags: ['new'],
    img: '1541140532154-b024d705b90a',
    desc: 'Corpo de alumínio de peça única, retroiluminação adaptativa e Touch ID. Discreto, preciso, silencioso.',
    specs: { Layout: 'Compacto ABNT2', Mecanismo: 'Tesoura 1 mm', Conexão: 'Bluetooth / USB-C', Iluminação: 'Adaptativa', Extra: 'Leitor biométrico' } },

  // ---------- Mouses
  { id: 'viper-rgb', name: 'Mouse Gamer Viper RGB', brand: 'Vortex', cat: 'mouses', price: 459, old: 599, rating: 4.7, reviews: 2210, tags: ['offer', 'popular', 'new'],
    img: '1629429408209-1f912961dbd8',
    desc: 'Sensor óptico de 26.000 DPI, 8 botões programáveis e iluminação RGB em 3 zonas.',
    specs: { Sensor: '26K DPI óptico', Peso: '78 g', Botões: '8 programáveis', Polling: '4.000 Hz', Cabo: 'Paracord' } },
  { id: 'pro-wireless', name: 'Mouse Pro Wireless Ultralight', brand: 'Vortex', cat: 'mouses', price: 799, rating: 4.9, reviews: 954, tags: ['new'],
    img: '1615663245857-ac93bb7c39e7',
    desc: 'Apenas 60 g, latência sub-1 ms e 90 horas de bateria. O padrão dos profissionais de eSports.',
    specs: { Sensor: '32K DPI', Peso: '60 g', Conexão: 'Wireless 2.4 GHz', Bateria: '90 h', Switches: 'Ópticos' } },
  { id: 'ergo-precision', name: 'Mouse Ergo Precision', brand: 'Helix', cat: 'mouses', price: 549, rating: 4.8, reviews: 2310, tags: ['popular'],
    img: '1527864550417-7fd91fc51a46',
    desc: 'Formato esculpido para a mão, scroll eletromagnético infinito e sensor que funciona até sobre vidro.',
    specs: { Sensor: '8K DPI Darkfield', Conexão: 'Bluetooth / receptor USB', Bateria: '70 dias', Botões: '7 programáveis', Scroll: 'Eletromagnético' } },
  { id: 'glide-white', name: 'Mouse Glide Ultralight White', brand: 'Onyx', cat: 'mouses', price: 389, old: 479, rating: 4.7, reviews: 1187, tags: ['offer', 'new'],
    img: '1527814050087-3793815479db',
    desc: '63 g, pés de PTFE puro e switches ópticos. Leve, rápido e pronto para partidas longas.',
    specs: { Sensor: '25K DPI', Peso: '63 g', Conexão: 'Wireless 2.4 GHz', Bateria: '70 h', Pés: 'PTFE 100%' } },

  { id: 'hive-ultralight', name: 'Mouse Hive Ultralight', brand: 'Vortex', cat: 'mouses', price: 529, rating: 4.8, reviews: 734, tags: ['new'],
    img: '1613141411244-0e4ac259d217',
    desc: 'Carcaça em colmeia de 52 g, cabo ultraflexível e sensor de 26K DPI. Velocidade sem fadiga.',
    specs: { Sensor: '26K DPI', Peso: '52 g', Conexão: 'USB-C paracord', Polling: '8.000 Hz', Switches: 'Ópticos 100M' } },
  { id: 'flow-workstation', name: 'Mouse Flow Workstation', brand: 'Lumen', cat: 'mouses', price: 699, old: 799, rating: 4.9, reviews: 2876, tags: ['offer', 'popular'],
    img: '1586349906319-48d20e9d17e5',
    desc: 'Ergonomia premium, roda de rolagem lateral e cliques silenciosos. Controle até 3 computadores.',
    specs: { Sensor: '8K DPI', Conexão: 'Bluetooth / receptor USB', Bateria: '70 dias', Cliques: 'Silenciosos', Extra: 'Rolagem lateral' } },
  // ---------- Fones
  { id: 'studio-anc', name: 'Headphone Studio ANC', brand: 'Helix', cat: 'fones', price: 2499, rating: 4.9, reviews: 1876, tags: ['popular', 'new'],
    img: '1599669454699-248893623440',
    desc: 'Cancelamento de ruído adaptativo, áudio espacial e drivers de 40 mm afinados por engenheiros de estúdio.',
    specs: { Drivers: '40 mm dinâmicos', ANC: 'Adaptativo', Bateria: '40 h', Conexão: 'Bluetooth 5.3 LE', Peso: '250 g' } },
  { id: 'wave-wireless', name: 'Headphone Wave Wireless', brand: 'Helix', cat: 'fones', price: 1799, old: 2199, rating: 4.8, reviews: 1324, tags: ['offer'],
    img: '1618366712010-f4ae9c647dcb',
    desc: 'Conforto para o dia todo com almofadas de espuma viscoelástica e 30 horas de reprodução.',
    specs: { Drivers: '30 mm', ANC: 'Sim', Bateria: '30 h', Conexão: 'Bluetooth 5.2', Dobrável: 'Sim' } },
  { id: 'pods-pro', name: 'Fones True Wireless Pods Pro', brand: 'Lumen', cat: 'fones', price: 1899, rating: 4.8, reviews: 3120, tags: ['popular'],
    img: '1572569511254-d8f925fe2cbb',
    desc: 'Cancelamento de ruído ativo, modo ambiente e estojo com carregamento sem fio.',
    specs: { ANC: 'Ativo', Bateria: '6 h (+24 h estojo)', Resistência: 'IP54', Conexão: 'Bluetooth 5.3', Áudio: 'Espacial' } },
  { id: 'onyx-headset', name: 'Headset Gamer Onyx 7.1', brand: 'Onyx', cat: 'fones', price: 999, old: 1299, rating: 4.7, reviews: 1543, tags: ['offer', 'popular'],
    img: '1546435770-a3e426bf472b',
    desc: 'Som surround 7.1, microfone removível com cancelamento de ruído e almofadas de espuma viscoelástica.',
    specs: { Drivers: '50 mm', Som: 'Surround 7.1', Microfone: 'Removível, cardioide', Conexão: 'USB / P2', Peso: '290 g' } },
  { id: 'pulse-color', name: 'Headphone Pulse Wireless', brand: 'Helix', cat: 'fones', price: 1299, rating: 4.8, reviews: 987, tags: ['new'],
    img: '1505740420928-5e560c06d30e',
    desc: 'Graves profundos, 50 horas de bateria e carregamento rápido: 10 minutos rendem 5 horas de música.',
    specs: { Drivers: '40 mm', Bateria: '50 h', Conexão: 'Bluetooth 5.3', Carregamento: 'USB-C rápido', Dobrável: 'Sim' } },
  { id: 'arc-monitor', name: 'Headphone Arc Studio Monitor', brand: 'Onyx', cat: 'fones', price: 1599, rating: 4.9, reviews: 412, tags: [],
    img: '1583394838336-acd977736f90',
    desc: 'Resposta plana de referência para mixagem e produção musical, com cabo destacável e conforto para longas sessões.',
    specs: { Drivers: '45 mm', Resposta: '15 Hz – 28 kHz', Impedância: '38 Ω', Cabo: 'Destacável 3 m', Tipo: 'Fechado' } },
  { id: 'buds-sport', name: 'Fones Buds Sport', brand: 'Helix', cat: 'fones', price: 699, old: 899, rating: 4.6, reviews: 2041, tags: ['offer'],
    img: '1606220588913-b3aacb4d2f46',
    desc: 'Encaixe seguro para treinos, resistência a suor e água e cancelamento de ruído ativo.',
    specs: { ANC: 'Ativo', Bateria: '8 h (+24 h estojo)', Resistência: 'IPX5', Conexão: 'Bluetooth 5.3', Modo: 'Ambiente' } },
];

const fmt = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || id;
const byId = (id) => PRODUCTS.find((p) => p.id === id);
