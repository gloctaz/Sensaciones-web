/* ==========================================================================
   Sensaciones — datos editables del sitio
   Todo lo que el cliente va a cambiar vive aquí: contacto, proyectos,
   antes/después y proceso. Los valores marcados "MUESTRA" son de ejemplo.
   ========================================================================== */
window.SENSACIONES = {
  site: {
    /* MUESTRA: número real en formato internacional, sin + ni espacios (Guatemala = 502) */
    whatsapp: "50200000000",
    whatsappText: "+502 0000 0000",
    email: "correo@dominio.com",
    instagram: "sensacionesarquitectura"
  },

  /* ---------- Categorías de proyectos ---------- */
  categories: [
    {
      id: "casas",
      name: "Casas y residencias",
      label: ["CASAS Y", "RESIDENCIAS"],
      short: "Residencial",
      page: "proyectos-residencias.html",
      next: "locales",
      cover: "img/residencia-familiar.jpg",
      coverAlt: "Casa residencial blanca con detalles de madera y jardín",
      areaLabel: "Área construida",
      description:
        "Casas nuevas, ampliaciones e interiorismo residencial en Quetzaltenango y alrededores. Diseñamos pensando en el clima de Xela, la luz natural y el presupuesto de cada familia."
    },
    {
      id: "locales",
      name: "Locales comerciales",
      label: ["LOCALES", "COMERCIALES"],
      short: "Locales",
      page: "proyectos-locales-comerciales.html",
      next: "oficinas",
      cover: "img/clinica-optica.jpg",
      coverAlt: "Recepción de una clínica con muro de madera y luces cálidas",
      areaLabel: "Área del local",
      description:
        "Tiendas, clínicas y locales con identidad: diseño comercial, interiorismo y rotulación para que tu marca se vea y se sienta desde la calle."
    },
    {
      id: "oficinas",
      name: "Oficinas corporativas",
      label: ["OFICINAS", "CORPORATIVAS"],
      short: "Oficinas",
      page: "proyectos-oficinas.html",
      next: "remodelaciones",
      cover: "img/oficina-corporativa.jpg",
      coverAlt: "Recepción de oficina con luminaria geométrica y muro azul",
      areaLabel: "Área del local",
      description:
        "Oficinas y espacios de trabajo pensados para que el equipo rinda y el cliente note la diferencia desde la recepción."
    },
    {
      id: "remodelaciones",
      name: "Remodelaciones",
      label: ["REMODELACIONES", "ANTES Y DESPUÉS"],
      short: "Remodelación",
      page: "proyectos-remodelaciones.html",
      next: "dron",
      cover: "img/sala-remodelada.jpg",
      coverAlt: "Sala de estar renovada con panel de madera iluminado",
      areaLabel: "Área remodelada",
      description:
        "Renovamos casas, locales y oficinas: distribución, acabados e iluminación para que el espacio funcione y se sienta como lo imaginas."
    },
    {
      id: "dron",
      name: "Levantamiento con dron",
      label: ["LEVANTAMIENTO", "CON DRON"],
      short: "Dron",
      page: "proyectos-levantamiento-con-dron.html",
      next: "casas",
      cover: "img/dron-terreno.jpg",
      coverAlt: "Vista aérea de un terreno rodeado de montañas",
      areaLabel: "Área del terreno",
      description:
        "Medición y levantamiento de terrenos, y tomas aéreas con dron de obras y propiedades en Quetzaltenango y alrededores."
    }
  ],

  /* ---------- Proyectos (MUESTRA: nombres, datos y fotos de ejemplo) ---------- */
  projects: [
    {
      slug: "casa-en-la-montana", cat: "casas", name: "Casa en la montaña",
      type: "Vivienda unifamiliar de dos niveles", place: "San Mateo, Quetzaltenango", year: "2024",
      area: "240 m²", services: "Diseño, interiorismo y renders",
      did: "Diseñamos una casa de dos niveles que aprovecha la pendiente del terreno, con piedra de la zona, madera y ventanales hacia las montañas. Entregamos planos, renders y acompañamiento durante la obra.",
      images: [
        ["img/casa-montana.jpg", "Fachada de la casa en la montaña al atardecer"],
        ["img/sala-remodelada.jpg", "Sala con panel de madera iluminado"],
        ["img/cocina-casa.jpg", "Cocina abierta con isla de piedra"],
        ["img/terraza.jpg", "Terraza cubierta con vista al valle"]
      ]
    },
    {
      slug: "residencia-familiar", cat: "casas", name: "Residencia familiar",
      type: "Vivienda de dos niveles", place: "Zona 9, Quetzaltenango", year: "2023",
      area: "210 m²", services: "Diseño arquitectónico y planos",
      did: "Casa familiar de líneas limpias con fachada blanca y detalles de madera. Resolvimos la distribución para que sala, cocina y jardín se integren.",
      images: [["img/residencia-familiar.jpg", "Residencia familiar de fachada blanca con jardín"]]
    },
    {
      slug: "casa-los-altos", cat: "casas", name: "Casa Los Altos",
      type: "Vivienda con terraza", place: "Salcajá, Quetzaltenango", year: "2023",
      area: "190 m²", services: "Diseño y renders",
      did: "Vivienda de piedra volcánica y madera con grandes ventanales. Diseñamos la terraza para aprovechar la vista a las montañas.",
      images: [["img/casa-los-altos.jpg", "Casa de piedra y madera con ventanales iluminados"]]
    },
    {
      slug: "residencia-urbana", cat: "casas", name: "Residencia urbana",
      type: "Vivienda de dos niveles", place: "Zona 3, Quetzaltenango", year: "2022",
      area: "165 m²", services: "Diseño arquitectónico",
      did: "Fachada con celosía de madera que da privacidad sin perder luz natural, pensada para un lote angosto de la ciudad.",
      images: [["img/residencia-urbana.jpg", "Fachada urbana con celosía de madera al atardecer"]]
    },
    {
      slug: "casa-cerro-quemado", cat: "casas", name: "Casa Cerro Quemado",
      type: "Vivienda de concreto y madera", place: "Quetzaltenango", year: "2024",
      area: "280 m²", services: "Diseño, interiorismo y renders",
      did: "Casa de concreto visto y madera con jardín iluminado, pensada para vivirse hacia el paisaje.",
      images: [["img/hero-noche.jpg", "Casa de concreto y madera iluminada de noche"]]
    },
    {
      slug: "apartamento-los-altos", cat: "casas", name: "Apartamento Los Altos",
      type: "Interiorismo residencial", place: "Zona 3, Xela", year: "2023",
      area: "95 m²", services: "Interiorismo y mobiliario",
      did: "Sala y comedor cálidos con paneles de madera, iluminación indirecta y vista a la ciudad.",
      images: [["img/apartamento-interior.jpg", "Sala y comedor de un apartamento de noche"]]
    },

    {
      slug: "clinica-optica", cat: "locales", name: "Clínica óptica",
      type: "Clínica y venta de lentes", place: "Quetzaltenango", year: "2024",
      area: "70 m²", services: "Diseño comercial e interiorismo",
      did: "Recepción con muro de madera, iluminación puntual y exhibición de producto. El mostrador curvo guía al cliente desde la entrada.",
      images: [["img/clinica-optica.jpg", "Recepción de clínica óptica con muro de madera"]]
    },
    {
      slug: "boutique-de-ropa", cat: "locales", name: "Boutique de ropa",
      type: "Tienda de ropa", place: "Xela", year: "2023",
      area: "55 m²", services: "Diseño comercial y remodelación",
      did: "Local luminoso con una pieza central de madera como exhibidor, perchas ligeras y piso pulido.",
      images: [["img/tienda-ropa.jpg", "Interior de una boutique de ropa con exhibidor de madera"]]
    },
    {
      slug: "local-con-rotulo", cat: "locales", name: "Local con rótulo luminoso",
      type: "Local comercial y rotulación", place: "Centro de Xela", year: "2024",
      area: "48 m²", services: "Diseño comercial y rotulación",
      did: "Fachada renovada con rótulo luminoso que hace visible la marca de noche y respeta el carácter del edificio.",
      images: [["img/local-rotulo.jpg", "Fachada de local con rótulo luminoso al anochecer"]]
    },

    {
      slug: "oficina-corporativa", cat: "oficinas", name: "Oficina corporativa",
      type: "Recepción y área de atención", place: "Quetzaltenango", year: "2024",
      area: "120 m²", services: "Diseño de interiores y luminarias",
      did: "Recepción con mostrador escultórico, muro azul y luminaria geométrica como pieza protagonista.",
      images: [["img/oficina-corporativa.jpg", "Recepción de oficina con luminaria geométrica"]]
    },
    {
      slug: "oficina-abierta", cat: "oficinas", name: "Oficina de planta abierta",
      type: "Espacio de trabajo colaborativo", place: "Zona 3, Quetzaltenango", year: "2023",
      area: "210 m²", services: "Diseño de interiores",
      did: "Planta abierta con escritorios largos, luz cálida y plantas, pensada para trabajar en equipo.",
      images: [["img/oficina-abierta.jpg", "Oficina de planta abierta con escritorios de madera"]]
    },
    {
      slug: "sala-de-juntas", cat: "oficinas", name: "Sala de juntas",
      type: "Sala de reuniones ejecutiva", place: "Quetzaltenango", year: "2022",
      area: "40 m²", services: "Interiorismo y mobiliario",
      did: "Sala de reuniones con mesa de roble, estantería a la medida e iluminación empotrada.",
      images: [["img/sala-juntas.jpg", "Sala de juntas con mesa de madera y estantería"]]
    },

    {
      slug: "optica-antes-y-despues", cat: "remodelaciones", name: "Óptica: antes y después",
      type: "Remodelación de local comercial", place: "Quetzaltenango", year: "2026",
      area: "00 m²", services: "Remodelación, pintura y acabados",
      did: "De un local vacío a una óptica con exhibidores, mostrador y un mural que le da personalidad. Mira la comparación de antes y después en la sección Proyectos del inicio.",
      images: [["img/optica-render.jpg", "Render de una óptica con mural y sillas amarillas"]]
    },
    {
      slug: "sala-renovada", cat: "remodelaciones", name: "Sala renovada",
      type: "Remodelación de sala", place: "Xela", year: "2024",
      area: "38 m²", services: "Remodelación e iluminación",
      did: "Panel de madera con iluminación indirecta, nueva distribución del mobiliario y cortinas de piso a techo.",
      images: [["img/sala-remodelada.jpg", "Sala de estar renovada con panel de madera"]]
    },
    {
      slug: "cocina-remodelada", cat: "remodelaciones", name: "Cocina remodelada",
      type: "Remodelación de cocina", place: "Quetzaltenango", year: "2023",
      area: "22 m²", services: "Remodelación y acabados",
      did: "Cocina nueva con gabinetes de roble, isla de piedra y luminarias colgantes.",
      images: [["img/cocina-remodelada.jpg", "Cocina remodelada con isla de piedra y gabinetes de roble"]]
    },
    {
      slug: "bano-remodelado", cat: "remodelaciones", name: "Baño remodelado",
      type: "Remodelación de baño", place: "Quetzaltenango", year: "2023",
      area: "9 m²", services: "Remodelación y acabados",
      did: "Baño con piedra de formato grande, mueble de madera y ducha a piso con vidrio.",
      images: [["img/bano-remodelado.jpg", "Baño remodelado con mueble de madera y espejo"]]
    },

    {
      slug: "levantamiento-de-terreno", cat: "dron", name: "Levantamiento de terreno",
      type: "Medición y tomas aéreas", place: "Quetzaltenango", year: "2024",
      area: "1,200 m²", services: "Medición y levantamiento con dron",
      did: "Medimos el terreno y lo fotografiamos desde el aire para tener linderos, accesos y entorno en un solo plano.",
      images: [["img/dron-terreno.jpg", "Vista aérea de un terreno con camino de tierra"]]
    },
    {
      slug: "seguimiento-de-obra", cat: "dron", name: "Seguimiento de obra",
      type: "Tomas aéreas de obra", place: "San Mateo, Quetzaltenango", year: "2024",
      area: "320 m²", services: "Tomas con dron",
      did: "Vuelos periódicos sobre una obra en ladera para documentar el avance y mostrarlo al propietario.",
      images: [["img/dron-obra.jpg", "Vista aérea de una casa en construcción en una ladera"]]
    },
    {
      slug: "lote-residencial", cat: "dron", name: "Lote residencial",
      type: "Levantamiento de lote", place: "Xela", year: "2025",
      area: "800 m²", services: "Levantamiento topográfico con dron",
      did: "Levantamiento de un lote con sus linderos y su acceso, listo para empezar el diseño de la casa.",
      images: [["img/dron-lote.jpg", "Vista aérea de un lote residencial con volcán al fondo"]]
    }
  ],

  /* ---------- Antes y después (MUESTRA: el par 1 usa fotos reales, el 2 es de ejemplo) ---------- */
  pairs: [
    {
      before: "img/antes-1.jpg", after: "img/despues-1.jpg",
      beforeAlt: "Local vacío con piso de madera antes de la remodelación",
      afterAlt: "Render de la óptica terminada con mural y sillas amarillas",
      area: "00", project: "Nombre del proyecto", type: "Local comercial", place: "Quetzaltenango",
      services: "Remodelación, pintura y acabados", time: "0 semanas", year: "2026"
    },
    {
      before: "img/antes-2.jpg", after: "img/despues-2.jpg",
      beforeAlt: "Local comercial deteriorado antes de la remodelación",
      afterAlt: "Local comercial renovado con exhibidor de madera",
      area: "00", project: "Ejemplo de muestra", type: "Local comercial", place: "Quetzaltenango",
      services: "Remodelación y diseño comercial", time: "0 semanas", year: "2026"
    }
  ],

  /* ---------- Mensajes de WhatsApp ---------- */
  messages: {
    general: "Hola, quiero cotizar un proyecto con Sensaciones.",
    arquitectura: "Hola, quiero cotizar un diseño arquitectónico.",
    remodelacion: "Hola, quiero cotizar una remodelación.",
    avaluo: "Hola, quiero solicitar un avalúo de un inmueble.",
    comercial: "Hola, quiero cotizar diseño comercial, rotulación o tomas con dron."
  }
};
