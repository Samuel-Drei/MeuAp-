const APARTMENTS = [
  {
    id: "002",
    name: "Ref. 002 — Loft Filadélfia",
    bairro: "Centro",
    address: "Ao lado da UTFPR",
    lat: -23.18742308661421,
    lng: -50.65778225935246,
    rent: 900,
    condo: 70,
    utilities_estimate: null,
    area: 24,
    rooms: "1 quarto",
    parking: null,
    furnished: true,
    photos: [
      "apartaments/02/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvMDQvMDQ1MjQ5MDA0ODg1NzA5LmpwZw.jpg",
      "apartaments/02/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvMDQvMDQ5Mjc5NzIxODI1OTM1LmpwZw.jpg",
      "apartaments/02/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvMDQvMDQwMjIyMTIyMTA4MzYyLmpwZw.jpg",
      "apartaments/02/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvMDQvMDQwMjUyNjAwMzQ5MjU0LmpwZw.jpg",
      "apartaments/02/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvMDQvMDQxMjE1MDAxNTQwMTA2LmpwZw.jpg"
    ],
    pros: [
      "Ao lado da UTFPR — melhor localização",
      "Próximo à Academia Bem-Estar",
      "Menor total de todos: R$ 970/mês",
      "Ar-condicionado",
      "Varanda",
      "Cozinha planejada com bancada em granito",
      "Geladeira Frost Free inclusa"
    ],
    cons: [
      "24 m² — espaço reduzido",
      "Sem vaga de garagem",
      "Sem área de serviço (confirmar)",
      "Andar superior sem cama nem mobília — precisa mobiliar",
      "Sem mesa de estudos",
      "Cozinha pequena"
    ],
    score: null,
    priority: "high",
    notes: "Loft com cooktop, cozinha planejada, bancada em granito e geladeira Frost Free. Ar-condicionado e varanda.",
    whatsapp: null,
    visits: []
  },
  {
    id: "003",
    name: "Ref. 003 — Flat Village",
    bairro: "Centro",
    address: "Endereço a confirmar",
    lat: -23.187659909568143,
    lng: -50.65616841058161,
    rent: 1000,
    condo: 150,
    utilities_estimate: null,
    area: 25,
    rooms: "1 quarto",
    parking: null,
    furnished: true,
    photos: [
      "apartaments/03/1.jpg",
      "apartaments/03/2.jpg",
      "apartaments/03/3.jpg",
      "apartaments/03/4.jpg",
      "apartaments/03/5.jpg"
    ],
    pros: [
      "100 metros da UTFPR — a pé",
      "Menor custo total entre os aptos (R$ 1.150/mês)",
      "Mesa de estudos inclusa",
      "Lavanderia com tanque e varal",
      "Armários embutidos + guarda-roupas"
    ],
    cons: [
      "Cama de solteiro",
      "25 m² — espaço reduzido",
      "Sem vaga de garagem",
      "Sem máquina de lavar",
      "Sem ar-condicionado"
    ],
    score: null,
    priority: "high",
    notes: "Kitnet com cooktop 2 bocas, depurador de ar, geladeira, mesa de estudos, painel de cabeceira, cortina, banheiro completo (box + espelho). Portaria.",
    whatsapp: null,
    visits: []
  },
  {
    id: "004",
    name: "Ref. 004 — The Place Santos Dumont",
    bairro: "Centro",
    address: "Av. Santos Dumont, 505, apto 37",
    lat: -23.185180648574807,
    lng: -50.65497555341476,
    rent: 1400,
    condo: 250,
    utilities_estimate: 80,   // estimativa luz + gás (água inclusa no cond.)
    area: null,
    rooms: "1 quarto",
    parking: null,
    furnished: true,
    photos: [
      "apartaments/04/01.avif",
      "apartaments/04/02.avif",
      "apartaments/04/32b00e_c0c2cced41ab4dcda84e06c937ead7d4~mv2.avif",
      "apartaments/04/32b00e_c52960f775ec488787bfca7f61ece85b~mv2.avif",
      "apartaments/04/32b00e_d7767ad271874a12a7f6d5de6d2b82eb~mv2.avif"
    ],
    pros: [
      "Mobiliado com eletrodomésticos",
      "Condomínio inclui água e internet",
      "Elevador",
      "Área de serviço"
    ],
    cons: [],
    score: null,
    priority: "high",
    notes: "Flat — Sala, cozinha, quarto, banheiro e área de serviço.",
    whatsapp: null,
    visits: [
      // { date: "2025-06-01", rating: 8, comment: "Apartamento bem iluminado, porteiro simpático." }
    ]
  },
  {
    id: "005",
    name: "Ref. 005 — Concept Santos Dumont",
    bairro: "Centro",
    address: "Av. Santos Dumont, s/n — Concept Santos Dumont",
    lat: -23.18708390790109,
    lng: -50.654828951460345,
    rent: 1250,
    condo: 200,
    area: 25,
    rooms: "Kitnet",
    parking: null,
    furnished: true,
    photos: [
      "apartaments/05/01.webp",
      "apartaments/05/02.webp",
      "apartaments/05/03.webp",
      "apartaments/05/04.png"
    ],
    pros: [
      "Totalmente mobiliado (smart TV, cama casal, sofá cama, AC)",
      "Cozinha planejada completa",
      "Lava e seca Samsung na área de serviço",
      "Água e internet inclusos no condomínio",
      "IPTU zero"
    ],
    cons: [
      "Sem quarto separado (kitnet)",
      "25 m² — espaço reduzido"
    ],
    score: null,
    priority: "high",
    notes: "Kitnet — fogão elétrico, micro-ondas, refrigerador frost free, armário embutido.",
    whatsapp: null,
    visits: []
  },
  {
    id: "006",
    name: "Ref. 006 — Evolution Home",
    bairro: "Centro",
    address: "Endereço a confirmar",
    lat: -23.18600739039906,
    lng: -50.65394774202168,
    rent: 1300,
    condo: 250,
    area: 23,
    rooms: "Kitnet",
    parking: null,
    furnished: true,
    photos: [
      "apartaments/06/01.webp",
      "apartaments/06/02.webp",
      "apartaments/06/03.webp",
      "apartaments/06/04.webp"
    ],
    pros: [
      "100 metros da UTFPR — a pé",
      "Primeira locação — tudo novo",
      "Cooktop de indução",
      "AC, micro-ondas, geladeira e máquina de lavar inclusos",
      "Armários planejados em todo o ap",
      "Elevador",
      "Área de serviço própria"
    ],
    cons: [
      "23 m² — espaço reduzido",
      "Sem vaga de garagem"
    ],
    score: null,
    priority: "high",
    notes: "Kitnet nova, nunca alugada. Localização excepcional: 100 m da UTFPR. Flat completo: cozinha, quarto, banheiro e área de serviço.",
    whatsapp: null,
    visits: []
  },
  {
    id: "007",
    name: "Ref. 007 — Studio Setor 03",
    bairro: "Setor 03",
    address: "Ao lado da UTFPR — Setor 03",
    lat: -23.18757146317452,
    lng: -50.657529652284644,
    rent: 990,
    condo: 210,
    utilities_estimate: null,
    area: 25,
    rooms: "Studio",
    parking: null,
    furnished: false,
    photos: [
      "apartaments/01/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvMTIvMTI2NTQ0MzU0NTcwNTg1LmpwZw.jpg",
      "apartaments/01/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvMTgvMTg3NTkzNzE0MTU0NzUzLmpwZw.jpg",
      "apartaments/01/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvNTMvNTM2NTQ3MzU5NDgyNDY4LmpwZw.jpg",
      "apartaments/01/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvODAvODAxNTExNTkxNTI3MDM4LmpwZw.jpg",
      "apartaments/01/aHR0cHM6Ly9pbWcub2x4LmNvbS5ici9pbWFnZXMvODcvODc1NTQ1NDcyNjAzMjY5LmpwZw.jpg"
    ],
    pros: [
      "Ao lado da UTFPR",
      "Imóvel novo",
      "Ar-condicionado",
      "Cozinha com armários planejados e bancada em granito",
      "Geladeira Frost Free inclusa",
      "Fogão incluso",
      "Área de serviço / Lavanderia",
      "Quarto e banheiro privativos"
    ],
    cons: [
      "Sem cama",
      "Sem móveis — precisa mobiliar (exceto cozinha)",
      "25 m² — espaço reduzido",
      "Sem vaga de garagem"
    ],
    score: null,
    priority: "high",
    notes: "Studio novo ao lado da UTFPR. Cozinha com armários planejados, fogão, geladeira Frost Free e bancada em granito. AC, quarto e banheiro privativos, lavanderia. Sem cama nem mobília — precisa mobiliar.",
    whatsapp: null,
    visits: []
  },
  // Adicione mais apartamentos aqui seguindo o mesmo formato.
  // Dica: lat/lng → Google Maps → clique direito → "Copiar coordenadas"
];

const UTFPR = {
  lat: -23.186088807849636,
  lng: -50.65571032635674,
  name: "UTFPR Cornélio Procópio"
};

// Mercados — coordenadas extraídas dos URLs do Google Maps (precisão ~1 m)
const SUPERMARKETS = [
  // ── Supermercados de médio/grande porte ──────────────────────────────────
  { name: "Amigão Supermercados 2",    address: "R. Benjamin Constant, 669",      lat: -23.1784184, lng: -50.648259   },
  { name: "Amigão Supermercados 1",    address: "R. Paraíba, 433",                lat: -23.1839114, lng: -50.6493077  },
  { name: "Molini's Independência",    address: "R. Tiradentes, 19",              lat: -23.1798743, lng: -50.6580979  },
  { name: "Molini's Av. São Paulo",    address: "Av. São Paulo, 779",             lat: -23.187411,  lng: -50.650048   },
  { name: "Molini's Rocha Pombo",      address: "R. Rocha Pombo, 690",            lat: -23.1878885, lng: -50.6457146  },
  { name: "Center Supermercados",      address: "Av. Bento Ferraz de Campos, 534",lat: -23.1754321, lng: -50.6369355  },
  { name: "Supermercado Baggio",       address: "Av. Barão do Rio Branco, 695",   lat: -23.1805401, lng: -50.6635933  },
  { name: "Supermercado Correia",      address: "R. Pernambuco, 553",             lat: -23.1728773, lng: -50.6466527  },
  { name: "Supermercado Bom Pastor",   address: "R. Wilsom de Barros Gati, 213",  lat: -23.165801,  lng: -50.6712841  },
  { name: "Supermercado Walder",       address: "R. Eduardo Cacionali, 29",       lat: -23.1655466, lng: -50.6711372  },
  { name: "Supermercado Mariano",      address: "Av. Dom Pedro, 1410",            lat: -23.1752841, lng: -50.6281891  },
  // ── Mercados e mercearias ────────────────────────────────────────────────
  { name: "Box Atacadista",            address: "Av. Paraíso, 639",               lat: -23.1790161, lng: -50.6402816  },
  { name: "Save&Go Fast Market",       address: "R. Santos Dumont, 505",  note: "24h", lat: -23.1850702, lng: -50.6548571  },
  { name: "M&R Supermercado",          address: "R. Edgard da Silva Mattos",      lat: -23.1778257, lng: -50.6516214  },
  { name: "Mercado Dudany",            address: "R. Edgard da Silva Mattos, 59",  lat: -23.1777313, lng: -50.6514726  },
  { name: "Vila Mercado",              address: "R. José Alfredo de Carvalho, 531",lat: -23.1766899, lng: -50.6639128  },
  { name: "Mercado Santa Rosa",        address: "R. dos Bandeirantes, 1160",      lat: -23.1840756, lng: -50.6603745  },
  { name: "Mercearia Alvorada",        address: "Av. São Paulo, 876",             lat: -23.1882082, lng: -50.6502305  },
  { name: "Empório Baruk",             address: "Av. Mal. Deodoro, 756",          lat: -23.1802544, lng: -50.655266   },
  { name: "Super Util",                address: "R. Rocha Pombo",                 lat: -23.1880542, lng: -50.6453172  },
  { name: "Mercado Municipal",         address: "R. Alagoas, 38",                 lat: -23.1849638, lng: -50.6514567  },
  // ── Mini mercados ────────────────────────────────────────────────────────
  { name: "Míni Mercado Paraná",       address: "R. Ismalda Bueno de Oliveira",   lat: -23.1933989, lng: -50.6771455  },
  { name: "Mini Mercado Tiãozinho",    address: "R. Francisco Fachini, 397",      lat: -23.1725649, lng: -50.662144   },
  { name: "Mini Mercado São Paulo",    address: "Av. XV de Novembro, 820",        lat: -23.1857238, lng: -50.6485578  },
  { name: "Mini Mercado Primavera",    address: "Av. Tomás Pelegrini, 765",       lat: -23.1810308, lng: -50.6680876  },
  { name: "Minimercado Santa Terezinha", address: "R. Prof. Auxêncio Bonfim, 90", lat: -23.1914114, lng: -50.6431266  },
  // ── Hortifruti e especialidades ──────────────────────────────────────────
  { name: "Quitanda Avenida",          address: "Av. XV de Novembro, 1114",       lat: -23.1884136, lng: -50.6482598  },
  { name: "Shopping das Verduras",     address: "Av. Nossa Sra. do Rocio, 810",   lat: -23.1825112, lng: -50.6551702  },
  // ── Padaria ──────────────────────────────────────────────────────────────
  { name: "Padoka Cornélio Procópio",  address: "Av. Nossa Sra. do Rocio, 1001",  lat: -23.1829472, lng: -50.6571381  },
];

// Farmácias — dados estáticos como fallback ao Overpass
// Descartados: Prosalvare (vet), Farmácia Cristo Rei/Vale Verde 2 (>8 km), NOSSA SENHORA DAS GRAÇAS (outra cidade),
//              entrada "Cornélio Procópio PR" (errada), Regifarma (sem coords), Ferreira&Floro/Santa Inês/V.A.Poleto (coords duplicadas)
const PHARMACIES = [
  // ── Redes / bem avaliadas ────────────────────────────────────────────────
  { name: "Droga Raia",               address: "Av. XV de Novembro, 628",          rating: 4, lat: -23.1839929, lng: -50.6487657 },
  { name: "Farmácias Nissei",         address: "Av. XV de Novembro, 349",          rating: 4.6, lat: -23.1815031, lng: -50.6478404 },
  { name: "Farmácias Nissei",         address: "R. Paraíba, 400",                  rating: 4.5, lat: -23.1839613, lng: -50.6497632 },
  { name: "Drogamais São José",       address: "Av. XV de Novembro, 119",          rating: 4.8, lat: -23.1781974, lng: -50.6471957 },
  { name: "Drogamais São Miguel",     address: "Av. Dom Pedro, 1038",              rating: 4.9, lat: -23.1754797, lng: -50.6314169 },
  { name: "Farmácia São João",        address: "Av. XV de Novembro, 1023",         rating: 4.9, lat: -23.1873412, lng: -50.6481283 },
  { name: "Masterfarma São João",     address: "Av. Mal. Deodoro, 67",             rating: 4.7, lat: -23.1800046, lng: -50.6482815 },
  // ── Farmácias independentes ──────────────────────────────────────────────
  { name: "Farmácia Vale Verde",      address: "Av. XV de Novembro, 255",          rating: 4.4, lat: -23.1807408, lng: -50.6475949 },
  { name: "Farmácia Preço Popular",   address: "Av. XV de Novembro, 26",           rating: 4.5, lat: -23.1786616, lng: -50.6473478 },
  { name: "G Farma Avenida",          address: "Av. XV de Novembro, 575",          rating: 5, lat: -23.1836131, lng: -50.6484716 },
  { name: "G Farma Avenida - L2",     address: "Av. Minas Gerais, 421",            rating: 4, lat: -23.1812577, lng: -50.6509447 },
  { name: "Farma Anchieta",           address: "R. Santa Catarina, 184",           rating: 5, lat: -23.180636,  lng: -50.6574118 },
  { name: "Farmácia Brasil",          address: "Av. Getúlio Vargas, 29",           rating: 4.5, lat: -23.1877845, lng: -50.6476511 },
  { name: "Farmácia Cornélio",        address: "Av. XV de Novembro, 75",           rating: 4, lat: -23.1746449, lng: -50.646065  },
  { name: "Farmácia Nipofarma",       address: "Av. XV de Novembro, 331",                       lat: -23.1784675, lng: -50.647264  },
  { name: "Farmácia Esperança",       address: "Av. XV de Novembro, 435",          rating: 4.9, lat: -23.1822717, lng: -50.6480973 },
  { name: "Farmácia Preço Baixo",     address: "R. Massud Amin, 271",                           lat: -23.182531,  lng: -50.6485128 },
  { name: "Farmácia Independência",   address: "Av. Barão do Rio Branco, 670",     rating: 4.8, lat: -23.1801033, lng: -50.6633609 },
  { name: "Farmácia Santa Catarina",  address: "Av. Minas Gerais, 355",                         lat: -23.1813319, lng: -50.6503788 },
  { name: "Farmácia Santa Terezinha", address: "Av. Mal. Deodoro, 543",                         lat: -23.1833271, lng: -50.6502978 },
  { name: "Farmácia Minas Gerais",    address: "Av. Minas Gerais",                 rating: 4.8, lat: -23.1809343, lng: -50.6497544 },
  { name: "Farmácia São José",        address: "R. dos Bandeirantes, 191",                      lat: -23.183314,  lng: -50.6502837 },
  { name: "Farmácia Saúde Farma",     address: "R. José Alfredo de Carvalho, 173",              lat: -23.1782916, lng: -50.6611427 },
  { name: "Rede Master Farma",        address: "Av. XV de Novembro, 565",                       lat: -23.1834586, lng: -50.6485058 },
  { name: "Pharmácia Cio da Terra",   address: "Av. XV de Novembro, 844",          rating: 4.5, lat: -23.185968,  lng: -50.648625  },
  { name: "Farmácia Santa Fé",        address: "Av. XV de Novembro, 865",                       lat: -23.1861058, lng: -50.6482112 },
  { name: "Farmácia Luiza",           address: "Av. Paraná, 390",                               lat: -23.1801105, lng: -50.6436502 },
  { name: "Farma Rei",                address: "Av. Minas Gerais",                              lat: -23.1811695, lng: -50.6540414 },
  { name: "Genérico Farmácia",        address: "R. Benjamin Constant, 307",                     lat: -23.1782251, lng: -50.6472113 },
  { name: "Farmácia Campos",          address: "Av. XV de Novembro, 486",                       lat: -23.1781954, lng: -50.6471357 },
  { name: "Farmácia Popular do Brasil",address: "R. Paraíba, 190",                              lat: -23.1818031, lng: -50.6501332 },
  { name: "Desconto Fácil",           address: "Av. XV de Novembro, 344",                       lat: -23.1814034, lng: -50.6481225 },
  { name: "Oscar Cassarotti",         address: "Av. Barão do Rio Branco, 674",                  lat: -23.1806649, lng: -50.6648001 },
  { name: "SIBIN Master Farma",       address: "R. Wilsom de Barros Gati, 150",    rating: 5, lat: -23.1663376, lng: -50.6714361 },
  { name: "Farmácia Bela Vista",      address: "Av. Bento Ferraz de Campos, 512",  rating: 3.7, lat: -23.1752931, lng: -50.6363949 },
  { name: "Farmácia dos Associados",  address: "R. Ibrahim Milhen Haddad, 5",                  lat: -23.197833,  lng: -50.6378804 },
  // ── Manipulação / Especialidades ─────────────────────────────────────────
  { name: "Londriformulas",           address: "Av. Minas Gerais, 431",            rating: 4.6, lat: -23.181307,  lng: -50.6511604 },
  { name: "Farmácia Homeopática Calêndula", address: "R. Colombo, 163",           rating: 4.7, lat: -23.181373,  lng: -50.6468398 },
];
