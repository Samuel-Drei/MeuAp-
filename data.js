const APARTMENTS = [
  {
    id: "004",
    name: "Ref. 004",
    bairro: "Centro",
    address: "Av. Santos Dumont, 505, apto 37",
    lat: -23.185180648574807,
    lng: -50.65497555341476,
    rent: 1400,
    condo: 250,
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
    notes: "Flat — Sala, cozinha, quarto, banheiro e área de serviço."
  },
  {
    id: "005",
    name: "Ref. 005",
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
    notes: "Kitnet — fogão elétrico, micro-ondas, refrigerador frost free, armário embutido."
  },
  {
    id: "006",
    name: "Ref. 006",
    bairro: "Centro",
    address: "A 100 m da UTFPR — endereço a confirmar",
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
    notes: "Kitnet nova, nunca alugada. Localização excepcional: 100 m da UTFPR. Flat completo: cozinha, quarto, banheiro e área de serviço."
  },
  // Adicione mais apartamentos aqui seguindo o mesmo formato.
  // Dica: lat/lng → Google Maps → clique direito → "Copiar coordenadas"
];

const UTFPR = {
  lat: -23.186088807849636,
  lng: -50.65571032635674,
  name: "UTFPR Cornélio Procópio"
};
