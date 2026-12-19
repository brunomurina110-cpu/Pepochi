/**
 * ============================================================
 *  PEPOCHI · CONFIGURACIÓN Y RESTAURANTES
 *  Editá este archivo si querés sumar tu WhatsApp o cambiar
 *  algún texto o restaurante.
 * ============================================================
 */

window.PEPOCHI_CONFIG = {
  // Nombre o apodo que aparece en la portada
  recipientName: "Pepochi",

  // Título y bajada de la pantalla de bienvenida
  welcomeEyebrow: "UNA INVITACIÓN PARA VOS",
  welcomeTitle: "Elegí dónde cenamos esta noche",
  welcomeSubtitle:
    "Armé esta pequeña selección de lugares lindos de Buenos Aires para que elijas los que más te tienten y dejemos el veredicto final en manos del azar.",

  // Tu número de WhatsApp con código de país, SIN "+" ni espacios ni guiones.
  // Ejemplo Argentina: "5491123456789"
  // Si lo dejás vacío (""), WhatsApp abre la app para que ella elija tu chat.
  whatsappPhone: "5491125448300",

  // Plantilla del mensaje de WhatsApp ({nombre} y {barrio} se completan solos)
  whatsappMessage:
    "¡Ya giré la ruleta! ✨ Salió *{nombre}* ({barrio}). ¡Vamos a comer acá! 🍷🍽️",
};

/**
 * LISTA DE RESTAURANTES (9 lugares reales de Buenos Aires)
 * Las fotos están guardadas localmente en la carpeta ./fotos/
 */
window.PEPOCHI_RESTAURANTS = [
  {
    id: "evelia",
    name: "Evelia",
    cuisine: "Ítalo-argentina artesanal",
    neighborhood: "Núñez · Campos Salles 1712",
    price: "$$$",
    vibe: "Cálido · Velas",
    description:
      "El homenaje de Máximo Togni a su abuela: salón íntimo de estética setentosa, cocina vidriada a la vista y pastas hechas desde cero con ingredientes impecables.",
    highlight:
      "Agnolotti de carne con crema de parmesano, milanesa de lomo y el famoso helado de sambayón.",
    photos: [
      {
        url: "./fotos/evelia-1.jpg",
        caption: "Salón cálido de doble altura y madera natural",
      },
      {
        url: "./fotos/evelia-2.jpg",
        caption: "Mesas a la luz de las velas y barra íntima",
      },
      {
        url: "./fotos/evelia-3.jpg",
        caption: "Pastas frescas hechas a mano cada día",
      },
    ],
  },
  {
    id: "atte-pizzeria",
    name: "Atte. Pizzería",
    cuisine: "Pizzería napolitana",
    neighborhood: "Palermo Hollywood · El Salvador 6016",
    price: "$$",
    vibe: "Horno a leña · Patio",
    description:
      "Masa madre de larga fermentación, bordes aireados y crocantes salidos de horno napolitano a leña, en una casona reciclada con onda y patio súper lindo.",
    highlight:
      "Pizza de pistacho y mortadela, la de gírgolas y el arancino de hongos con aceite de trufa.",
    photos: [
      {
        url: "./fotos/atte-1.jpg",
        caption: "La fachada iluminada en Palermo Hollywood",
      },
      {
        url: "./fotos/atte-2.jpg",
        caption: "Mantel a cuadros, pizzas recién salidas y vino",
      },
      {
        url: "./fotos/atte-3.jpg",
        caption: "Bordes aireados estilo napolitano contemporáneo",
      },
    ],
  },
  {
    id: "ahora",
    name: "Ahora",
    cuisine: "Comfort food de autor",
    neighborhood: "Coghlan · Núñez 3802",
    price: "$$",
    vibe: "Vinilos · Descontracturado",
    description:
      "Platos abundantes, caseros y con alma de hogar en un local cálido lleno de discos de vinilo, buena música, libros y un patio súper agradable.",
    highlight:
      "Su famosa milanesa de ojo de bife con fideos, el pastel de papas y el goulash con spaetzle.",
    photos: [
      {
        url: "./fotos/ahora-1.jpg",
        caption: "Salón cálido con vinilos, libros y luz natural",
      },
      {
        url: "./fotos/ahora-2.jpg",
        caption: "La icónica milanesa con fideos de la casa",
      },
      {
        url: "./fotos/ahora-3.jpg",
        caption: "Goulash casero con spaetzle bien reconfortante",
      },
    ],
  },
  {
    id: "casa-parra",
    name: "Casa Parra",
    cuisine: "Cocina a la leña",
    neighborhood: "Colegiales · Virrey Loreto 3329",
    price: "$$$",
    vibe: "Casona centenaria · Íntimo",
    description:
      "Una casona antigua de pisos de pinotea, luz tenue y patio con parra, con una carta corta de estación donde todo pasa por el fuego de leña.",
    highlight:
      "Ojo de bife con salsa de hongos, tortilla jugosa, mollejas y pastas artesanales.",
    photos: [
      {
        url: "./fotos/casa-parra-1.jpg",
        caption: "Salón íntimo con pisos de pinotea y luz cálida",
      },
      {
        url: "./fotos/casa-parra-2.jpg",
        caption: "Carnes a las brasas y buena selección de vinos",
      },
      {
        url: "./fotos/casa-parra-3.jpg",
        caption: "Vegetales de estación asados a la leña",
      },
    ],
  },
  {
    id: "mailo-devoto",
    name: "Mailo Devoto",
    cuisine: "Fuego & cocina de autor",
    neighborhood: "Villa Devoto · Chivilcoy 3838",
    price: "$$$",
    vibe: "Oasis urbano · Coctelería",
    description:
      "Un oasis cálido entre madera, vegetación y luz tenue donde el protagonismo está en las brasas, el horno de barro y una barra de tragos de autor.",
    highlight:
      "Crunchy Salmon Tartar, empanadas de bife al horno de barro y cortes a las brasas.",
    photos: [
      {
        url: "./fotos/mailo-1.jpg",
        caption: "Cocina abierta y calidez de madera en Devoto",
      },
      {
        url: "./fotos/mailo-2.jpg",
        caption: "Crunchy Salmon Tartar, clásico de la carta",
      },
      {
        url: "./fotos/mailo-3.jpg",
        caption: "Entradas de autor pensadas para compartir",
      },
    ],
  },
  {
    id: "fraga-bodegon",
    name: "Fraga Bodegón",
    cuisine: "Bodegón porteño moderno",
    neighborhood: "Chacarita · Av. Dorrego 1194",
    price: "$$",
    vibe: "Esquina clásica · Abundante",
    description:
      "El espíritu de los bodegones porteños de siempre elevado con gran producto, porciones generosas para compartir y una esquina con muchísima vida.",
    highlight:
      "Tortilla de papas babé, Suprema Maryland crocante y panqueques con dulce de leche.",
    photos: [
      {
        url: "./fotos/fraga-1.jpg",
        caption: "La esquina iluminada de Fraga en Chacarita",
      },
      {
        url: "./fotos/fraga-2.jpg",
        caption: "Tortilla de papas bien cremosa al punto justo",
      },
      {
        url: "./fotos/fraga-3.jpg",
        caption: "Suprema Maryland con papas y sifón de mesa",
      },
    ],
  },
  {
    id: "guachin",
    name: "Guachín",
    cuisine: "Bar de pastas",
    neighborhood: "Colegiales · Zapiola 1477",
    price: "$$",
    vibe: "Barra canchera · Tragos",
    description:
      "Un bar de pastas joven y descontracturado que deja atrás el mantel clásico para sumar una barra larga, excelente coctelería, vinos y buena música.",
    highlight:
      "Sus polpettas con salsa de tomate y parmesano, agnolottis frescos y tiramisú.",
    photos: [
      {
        url: "./fotos/guachin-1.jpg",
        caption: "Aperitivos y tragos en la barra cálida de Guachín",
      },
      {
        url: "./fotos/guachin-2.jpg",
        caption: "Pastas frescas artesanales hechas en casa",
      },
      {
        url: "./fotos/guachin-3.jpg",
        caption: "Las polpettas clásicas, sello de la casa",
      },
    ],
  },
  {
    id: "sifon",
    name: "Sifón",
    cuisine: "Sodería, vermú & platitos",
    neighborhood: "Chacarita · Av. Jorge Newbery 3881",
    price: "$$",
    vibe: "Casa chorizo · Patio",
    description:
      "Una antigua casa chorizo reciclada que rinde culto al sifón de soda, los vermuts tirados y los platitos bien porteños para picar en su patio interno.",
    highlight:
      "Empanadas fritas de osobuco braseado, papas rejilla con tártara y vermú con sifón.",
    photos: [
      {
        url: "./fotos/sifon-1.jpg",
        caption: "Noche de vermú en la fachada de Chacarita",
      },
      {
        url: "./fotos/sifon-2.jpg",
        caption: "El ritual del sifón de soda, vermú y empanadas",
      },
      {
        url: "./fotos/sifon-3.jpg",
        caption: "Platitos para compartir al centro de la mesa",
      },
    ],
  },
  {
    id: "acido",
    name: "Ácido",
    cuisine: "Cocina audaz · Guía Michelin",
    neighborhood: "Chacarita · Charlone 999",
    price: "$$$",
    vibe: "Cocina abierta · Sin reservas",
    description:
      "El hit de Nicolás Tykocki en una esquina vibrante de Chacarita (distinguido con Bib Gourmand Michelin): carta corta, sabores intensos y espíritu relajado.",
    highlight:
      "Tteok cacio e pepe, pollo frito con aderezos de la casa y torrija de brioche.",
    photos: [
      {
        url: "./fotos/acido-1.jpg",
        caption: "La esquina de Charlone y Céspedes a la noche",
      },
      {
        url: "./fotos/acido-2.jpg",
        caption: "Salón cálido y descontracturado en Chacarita",
      },
      {
        url: "./fotos/acido-3.jpg",
        caption: "Platos audaces pensados para compartir al centro",
      },
    ],
  },
];
