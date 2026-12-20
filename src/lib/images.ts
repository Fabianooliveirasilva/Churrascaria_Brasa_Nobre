export type ImageCredit = {
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
};
export type SiteImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit?: ImageCredit;
};

export const FOOD_IMAGES: SiteImage[] = [
  {
    src: "/images/picanha-na-chama.jpeg",
    alt: "Peça de carne alta grelhando sobre chamas",
    width: 1408,
    height: 768,
  },
  {
    src: "/images/picanha-fatiada.jpeg",
    alt: "Picanha fatiada ao ponto sobre tábua de madeira, com vinagrete",
    width: 1024,
    height: 1024,
  },
  {
    src: "/images/espetos-na-brasa.jpeg",
    alt: "Dois cortes de picanha no espeto sobre o fogo",
    width: 780,
    height: 438,
  },
  {
    src: "/images/picanha-no-espeto.jpeg",
    alt: "Picanha enrolada no espeto acima do carvão em brasa",
    width: 800,
    height: 800,
  },
  {
    src: "/images/espetos-sobre-brasas.jpeg",
    alt: "Três peças de picanha no espeto assando sobre brasas",
    width: 1200,
    height: 669,
  },
  {
    src: "/images/pratos/costela.jpeg",
    alt: "Costela bovina assando na grelha",
    width: 960,
    height: 720,
    credit: {
      author: "Gatorfan252525",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Beef_ribs_on_a_smoker_grill.jpg",
    },
  },
  {
    src: "/images/pratos/linguica-artesanal.jpeg",
    alt: "Linguiças douradas na chapa",
    width: 960,
    height: 640,
    credit: {
      author: "Adrian Scottow from London, England",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      source: "https://commons.wikimedia.org/wiki/File:Sausages_on_a_Grill.jpg",
    },
  },
  {
    src: "/images/pratos/frango-na-brasa.jpeg",
    alt: "Carne de frango marinada na grelha",
    width: 960,
    height: 640,
    credit: {
      author: "TurnOnTheNight",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Grilled_Chicken_Thigh_at_2026_BIFC_20260905151916.jpg",
    },
  },
  {
    src: "/images/pratos/farofa-da-casa.jpeg",
    alt: "Farofa dourada em tigela branca",
    width: 960,
    height: 830,
    credit: {
      author: "Melsj",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      source: "https://commons.wikimedia.org/wiki/File:Farofa_de_cebola.jpg",
    },
  },
  {
    src: "/images/pratos/mandioca-frita.jpeg",
    alt: "Palitos de mandioca frita em prato branco",
    width: 960,
    height: 720,
    credit: {
      author: "Horacio Cambeiro",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Mandioca_frita_en_restaurante_de_Argentina.jpg",
    },
  },
  {
    src: "/images/pratos/queijo-coalho.jpeg",
    alt: "Fatias de queijo grelhando",
    width: 960,
    height: 679,
    credit: {
      author: "MTur Destinos",
      license: "Public domain",
      licenseUrl: "",
      source:
        "https://commons.wikimedia.org/wiki/File:BRUNO_LIMA_GASTRONOMIA_QUEIJO_COALHO_GRAVAT%C3%81_PE_(26033995167).jpg",
    },
  },
  {
    src: "/images/pratos/pudim.jpeg",
    alt: "Fatia de pudim de leite com calda",
    width: 960,
    height: 720,
    credit: {
      author: "Marcelo Träsel from Porto Alegre, Brasil",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Pudim_de_leite_(3544231461).jpg",
    },
  },
  {
    src: "/images/pratos/refrigerante.jpeg",
    alt: "Copo de refrigerante com gelo e limão",
    width: 960,
    height: 744,
    credit: {
      author: "pic_p_ter",
      license: "Public domain",
      licenseUrl: "",
      source: "https://commons.wikimedia.org/wiki/File:Glass_cola.jpg",
    },
  },
  {
    src: "/images/pratos/agua.jpeg",
    alt: "Copo de água",
    width: 960,
    height: 641,
    credit: {
      author: "Kirt Cathey from Shibuya, Tokyo, Japan",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Ice_water_(11462178684).jpg",
    },
  },
  {
    src: "/images/pratos/arroz-biro-biro.jpeg",
    alt: "Arroz com bacon e cheiro-verde na frigideira",
    width: 960,
    height: 720,
    credit: {
      author: "Cesar Vieira",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      source: "https://commons.wikimedia.org/w/index.php?curid=145267916",
    },
  },
  {
    src: "/images/pratos/pao-de-alho.jpeg",
    alt: "Fatias de pão de alho douradas",
    width: 960,
    height: 720,
    credit: {
      author: "avlxyz",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
      source: "https://www.flickr.com/photos/10559879@N00/815661431",
    },
  },
  {
    src: "/images/pratos/vinagrete.jpeg",
    alt: "Vinagrete de tomate e cebola em pote",
    width: 960,
    height: 720,
    credit: {
      author: "El Gran Dee",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
      source: "https://www.flickr.com/photos/13275668@N07/1899440395",
    },
  },
  {
    src: "/images/pratos/salada-verde.jpeg",
    alt: "Salada de folhas, tomate e cebola",
    width: 960,
    height: 717,
    credit: {
      author: "Tamorlan",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Ensalada_-_Lechuga_(2011).JPG",
    },
  },
  {
    src: "/images/pratos/abacaxi-na-brasa.jpeg",
    alt: "Fatia de abacaxi grelhado",
    width: 403,
    height: 352,
    credit: {
      author: "Zainakil",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Assorted_Indian_Barbecue.jpg",
    },
  },
  {
    src: "/images/pratos/suco-natural.jpeg",
    alt: "Copo de suco de laranja ao lado de uma laranja",
    width: 960,
    height: 640,
    credit: {
      author: "Yuri Samoilov",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Orange_Juice_(13638538444).jpg",
    },
  },
];

export const ROOM_IMAGES: SiteImage[] = [
  {
    src: "/images/salao-01.jpeg",
    alt: "Salão com mesas postas e bufê central",
    width: 1280,
    height: 727,
  },
  {
    src: "/images/salao-02.jpeg",
    alt: "Cabines estofadas em verde com mesas de madeira",
    width: 768,
    height: 491,
  },
  {
    src: "/images/salao-03.jpeg",
    alt: "Salão amplo com luminárias esféricas e plantas",
    width: 1600,
    height: 900,
  },
  {
    src: "/images/salao-04.jpeg",
    alt: "Salão com parede de tijolos e luminárias pendentes",
    width: 1280,
    height: 853,
  },
  {
    src: "/images/salao-05.jpeg",
    alt: "Balcão com cadeiras verdes e iluminação âmbar",
    width: 1200,
    height: 801,
  },
  {
    src: "/images/salao-06.jpeg",
    alt: "Salão com sofás listrados e luminárias suspensas",
    width: 980,
    height: 588,
  },
  {
    src: "/images/salao-07.jpeg",
    alt: "Mesas compridas sob fios de luz e painéis de madeira",
    width: 500,
    height: 400,
  },
  {
    src: "/images/salao-08.jpeg",
    alt: "Salão com jardineira central e mesas postas",
    width: 1920,
    height: 1152,
  },
  {
    src: "/images/salao-09.jpeg",
    alt: "Mesas redondas com arranjos de capim seco",
    width: 1019,
    height: 768,
  },
  {
    src: "/images/salao-10.jpeg",
    alt: "Salão elegante com paredes vermelhas e teto alto",
    width: 1080,
    height: 704,
  },
  {
    src: "/images/salao-11.jpeg",
    alt: "Mesas e sofás de couro entre plantas tropicais",
    width: 1200,
    height: 800,
  },
  {
    src: "/images/salao-12.jpeg",
    alt: "Canto reservado com sofás e cortina metálica",
    width: 1561,
    height: 1080,
  },
  {
    src: "/images/salao-13.jpeg",
    alt: "Salão com adega de vinhos e sofás de couro",
    width: 1000,
    height: 666,
  },
];

export function findImage(src: string): SiteImage | undefined {
  return [...FOOD_IMAGES, ...ROOM_IMAGES].find((image) => image.src === src);
}
