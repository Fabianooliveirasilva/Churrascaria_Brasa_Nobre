export type SiteImage = { src: string; alt: string; width: number; height: number };

export const FOOD_IMAGES: SiteImage[] = [
  { src: "/images/picanha-na-chama.jpeg", alt: "Peça de carne alta grelhando sobre chamas", width: 1408, height: 768 },
  { src: "/images/picanha-fatiada.jpeg", alt: "Picanha fatiada ao ponto sobre tábua de madeira, com vinagrete", width: 1024, height: 1024 },
  { src: "/images/espetos-na-brasa.jpeg", alt: "Dois cortes de picanha no espeto sobre o fogo", width: 780, height: 438 },
  { src: "/images/picanha-no-espeto.jpeg", alt: "Picanha enrolada no espeto acima do carvão em brasa", width: 800, height: 800 },
  { src: "/images/espetos-sobre-brasas.jpeg", alt: "Três peças de picanha no espeto assando sobre brasas", width: 1200, height: 669 },
];

export const ROOM_IMAGES: SiteImage[] = [
  { src: "/images/salao-01.jpeg", alt: "Salão com mesas postas e bufê central", width: 1280, height: 727 },
  { src: "/images/salao-02.jpeg", alt: "Cabines estofadas em verde com mesas de madeira", width: 768, height: 491 },
  { src: "/images/salao-03.jpeg", alt: "Salão amplo com luminárias esféricas e plantas", width: 1600, height: 900 },
  { src: "/images/salao-04.jpeg", alt: "Salão com parede de tijolos e luminárias pendentes", width: 1280, height: 853 },
  { src: "/images/salao-05.jpeg", alt: "Balcão com cadeiras verdes e iluminação âmbar", width: 1200, height: 801 },
  { src: "/images/salao-06.jpeg", alt: "Salão com sofás listrados e luminárias suspensas", width: 980, height: 588 },
  { src: "/images/salao-07.jpeg", alt: "Mesas compridas sob fios de luz e painéis de madeira", width: 500, height: 400 },
  { src: "/images/salao-08.jpeg", alt: "Salão com jardineira central e mesas postas", width: 1920, height: 1152 },
  { src: "/images/salao-09.jpeg", alt: "Mesas redondas com arranjos de capim seco", width: 1019, height: 768 },
  { src: "/images/salao-10.jpeg", alt: "Salão elegante com paredes vermelhas e teto alto", width: 1080, height: 704 },
  { src: "/images/salao-11.jpeg", alt: "Mesas e sofás de couro entre plantas tropicais", width: 1200, height: 800 },
  { src: "/images/salao-12.jpeg", alt: "Canto reservado com sofás e cortina metálica", width: 1561, height: 1080 },
  { src: "/images/salao-13.jpeg", alt: "Salão com adega de vinhos e sofás de couro", width: 1000, height: 666 },
];

export function findImage(src: string): SiteImage | undefined {
  return [...FOOD_IMAGES, ...ROOM_IMAGES].find((image) => image.src === src);
}
