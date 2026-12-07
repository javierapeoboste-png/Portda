export type ProjectStatus = 'Terminado' | 'En desarrollo' | 'Experimental';

export interface ProjectItem {
  id: string;
  indexLabel: string;
  name: string;
  shortDescription: string;
  category: string;
  status: ProjectStatus;
  defaultYear: string;
  accentHex: string;
  image: string;
  imageAlt: string;
  about: string;
  problem: string;
  whatIDeveloped: string;
  keyFeatures: string[];
  visualNotes: {
    caption: string;
    detailLabel: string;
  }[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'helgate-viste',
    indexLabel: '01',
    name: 'HELGATE VISTE',
    shortDescription:
      'Una plataforma digital de moda y comercio electrónico, enfocada en presentar prendas, organizar catálogos y gestionar productos mediante una experiencia visual moderna.',
    category: 'Moda y Comercio Electrónico',
    status: 'Terminado',
    defaultYear: '2025',
    accentHex: '#E11D48',
    image: '/assets/aistudio/helgateviste_7941be0b.jpeg',
    imageAlt:
      'Presentación visual de Helgate Viste con prendas coloridas, vestuario editorial y showroom de moda',
    about:
      'HELGATE VISTE es una plataforma de comercio electrónico pensada para exhibir colecciones de vestuario con foco en la fotografía de producto, la claridad visual y una navegación directa desde la exploración de catálogo hasta la gestión de inventario.',
    problem:
      'Las tiendas digitales de indumentaria suelen saturar al visitante con bloques promocionales y catálogos difíciles de filtrar, restando protagonismo a las prendas y complicando la administración diaria de tallas, variantes y disponibilidad.',
    whatIDeveloped:
      'Diseñé y construí la arquitectura visual y funcional de la plataforma: estructura de catálogo por colecciones, fichas de prenda con jerarquía editorial, flujo de selección de variantes y un sistema ordenado para cargar y mantener productos actualizados.',
    keyFeatures: [
      'Catálogo editorial con foco en siluetas, materiales y detalles de cada prenda.',
      'Organización por colecciones y categorías con navegación ágil en móvil y escritorio.',
      'Fichas de producto limpias con selección clara de tallas y variantes.',
      'Gestión centralizada de productos, precios y estado de inventario.',
    ],
    visualNotes: [
      {
        caption: 'Dirección visual de catálogo enfocada en color, textura y caída de las prendas.',
        detailLabel: 'Vista editorial de colección',
      },
      {
        caption: 'Composición limpia diseñada para priorizar la lectura rápida de cada pieza.',
        detailLabel: 'Detalle de composición',
      },
    ],
  },
  {
    id: 'webfactory',
    indexLabel: '02',
    name: 'WEBFACTORY',
    shortDescription:
      'Una plataforma experimental de creación de sitios web mediante inteligencia artificial. Busca transformar instrucciones escritas en sitios web completos y personalizados.',
    category: 'Inteligencia Artificial y Web',
    status: 'En desarrollo',
    defaultYear: '2026',
    accentHex: '#6D28D9',
    image: '/assets/aistudio/webfactory_11f539a2.jpg',
    imageAlt:
      'Interfaz de la plataforma Webfactory para creación de sitios web mediante inteligencia artificial y editor visual',
    about:
      'WEBFACTORY explora cómo traducir una descripción en lenguaje natural en una arquitectura web coherente, combinando generación asistida por modelos de lenguaje con bloques estructurales de diseño bien proporcionados.',
    problem:
      'Pasar de una idea escrita a un sitio web estructurado suele requerir múltiples herramientas desconectadas o plantillas rígidas que no interpretan adecuadamente la intención, el tono ni la jerarquía del proyecto.',
    whatIDeveloped:
      'Estoy desarrollando el flujo de interpretación de instrucciones, la generación estructurada de secciones y el motor de composición visual que ensambla tipografía, estructura y contenido de forma iterativa.',
    keyFeatures: [
      'Transformación de indicaciones escritas en estructuras completas de páginas web.',
      'Generación modular de secciones adaptadas al propósito de cada proyecto.',
      'Edición progresiva de tono, contenido y composición desde una sola interfaz.',
      'Previsualización directa en escritorio y formatos adaptativos.',
    ],
    visualNotes: [
      {
        caption: 'Sistema modular que convierte texto descriptivo en retículas funcionales.',
        detailLabel: 'Arquitectura generativa',
      },
      {
        caption: 'Exploración de jerarquías tipográficas y contraste controlado.',
        detailLabel: 'Estudio de retícula',
      },
    ],
  },
  {
    id: 'creatumarca',
    indexLabel: '03',
    name: 'CREATUMARCA.CL',
    shortDescription:
      'Una plataforma creativa enfocada en la generación de comerciales audiovisuales personalizados a partir de información de una marca y respuestas a preguntas inteligentes.',
    category: 'IA y Producción Audiovisual',
    status: 'En desarrollo',
    defaultYear: '2026',
    accentHex: '#0284C7',
    image: '/assets/aistudio/creatumarca.cl_3eef00f9.jpeg',
    imageAlt:
      'Visual de Creatumarca.cl enfocada en la creación de videos comerciales personalizados con inteligencia artificial',
    about:
      'CREATUMARCA.CL conecta la estrategia narrativa de una marca con la producción audiovisual automatizada, guiando al usuario a través de preguntas dinámicas para estructurar guiones, tono visual y piezas comerciales a medida.',
    problem:
      'Definir un guion comercial claro y adaptarlo a la identidad de una marca suele ser un proceso lento y poco accesible cuando no se cuenta con dirección creativa dedicada desde el inicio.',
    whatIDeveloped:
      'Desarrollo el cuestionario inteligente de levantamiento de marca, la lógica de interpretación de respuestas y el flujo que convierte ese contexto en propuestas de comerciales audiovisuales coherentes con su identidad.',
    keyFeatures: [
      'Flujo conversacional de preguntas inteligentes para capturar esencia y público.',
      'Estructuración automática de narrativa, ritmo y enfoque visual del comercial.',
      'Personalización de mensajes según identidad, tono y formato de salida.',
      'Integración progresiva de generación audiovisual asistida por inteligencia artificial.',
    ],
    visualNotes: [
      {
        caption: 'Enfoque audiovisual orientado a piezas breves con identidad clara.',
        detailLabel: 'Dirección audiovisual',
      },
      {
        caption: 'Síntesis creativa desde el briefing guiado hasta la escena final.',
        detailLabel: 'Encuadre y narrativa',
      },
    ],
  },
  {
    id: 'meraki',
    indexLabel: '04',
    name: 'MERAKI',
    shortDescription:
      'Desarrollo de una experiencia web corporativa para una marca enfocada en coaching, liderazgo y desarrollo organizacional.',
    category: 'Experiencia Web Corporativa',
    status: 'Terminado',
    defaultYear: '2025',
    accentHex: '#D97706',
    image: '/assets/aistudio/coaching_ca531f46.jpg',
    imageAlt:
      'Captura de la experiencia web corporativa Meraki orientada a coaching organizacional y liderazgo',
    about:
      'MERAKI es una presencia digital corporativa diseñada con calma visual y claridad editorial para presentar metodologías de acompañamiento humano, liderazgo consciente y evolución cultural dentro de organizaciones.',
    problem:
      'Muchas webs de consultoría y desarrollo organizacional comunican desde estructuras frías o sobrecargadas, alejándose de la cercanía, la escucha y la sobriedad que requiere una marca centrada en las personas.',
    whatIDeveloped:
      'Construí la experiencia completa de marca en la web: arquitectura de contenidos, ritmo editorial de lectura, diseño visual sobrio con abundante espacio negativo y transiciones suaves entre secciones.',
    keyFeatures: [
      'Narrativa clara orientada a programas de liderazgo y desarrollo humano.',
      'Estética arquitectónica minimalista con tipografía expresiva y pausada.',
      'Presentación estructurada de pilares metodológicos sin ruido visual.',
      'Experiencia completamente responsiva y cuidada en dispositivos móviles.',
    ],
    visualNotes: [
      {
        caption: 'Atmósfera cálida y serena pensada para transmitir confianza y criterio.',
        detailLabel: 'Lenguaje espacial',
      },
      {
        caption: 'Equilibrio entre texto breve, pausas visuales y presencia editorial.',
        detailLabel: 'Composición de marca',
      },
    ],
  },
  {
    id: 'pipeline-prospeccion',
    indexLabel: '05',
    name: 'PIPELINE DE PROSPECCIÓN COMERCIAL',
    shortDescription:
      'Proyecto de automatización comercial que contempla Python, GitHub Actions e integraciones con Supabase, Gmail, Notion e inteligencia artificial.',
    category: 'Automatización e Inteligencia Artificial',
    status: 'En desarrollo',
    defaultYear: '2026',
    accentHex: '#0D9488',
    image: '/assets/aistudio/PIPELINE_DE_PROSPECCI_N_COMERCIAL_e74e6d33.jpeg',
    imageAlt:
      'Visual conceptual del pipeline de automatización comercial con nodos conectados de inteligencia artificial',
    about:
      'Un sistema de automatización de punta a punta diseñado para orquestar la investigación, clasificación y seguimiento comercial mediante flujos programados, almacenamiento estructurado e inteligencia artificial.',
    problem:
      'Los procesos manuales de prospección fragmentan la información entre planillas, correos y notas sueltas, consumiendo tiempo operativo en tareas repetitivas de recopilación, redacción y registro.',
    whatIDeveloped:
      'Arquitectura del pipeline en Python ejecutado de manera programada con GitHub Actions, conectando persistencia de datos en Supabase, registro operativo en Notion, envíos mediante Gmail y análisis contextual con IA.',
    keyFeatures: [
      'Orquestación automática y periódica mediante flujos en Python y GitHub Actions.',
      'Almacenamiento relacional y trazabilidad de estados en Supabase.',
      'Sincronización estructurada de fichas y seguimiento en Notion.',
      'Asistencia con inteligencia artificial y canalización integrada hacia Gmail.',
    ],
    visualNotes: [
      {
        caption: 'Flujo modular entre recolección, enriquecimiento con IA y seguimiento.',
        detailLabel: 'Arquitectura de nodos',
      },
      {
        caption: 'Sincronización desacoplada entre base de datos, mensajería y tableros.',
        detailLabel: 'Integración de sistemas',
      },
    ],
  },
  {
    id: 'experimentos-web',
    indexLabel: '06',
    name: 'EXPERIMENTOS WEB',
    shortDescription:
      'Una colección de diseños, interfaces, prototipos y conceptos digitales relacionados con moda, belleza, inmobiliarias y experiencias web.',
    category: 'Prototipos y Exploración Visual',
    status: 'Experimental',
    defaultYear: '2026',
    accentHex: '#2563EB',
    image: '/assets/aistudio/experimento_web_2b5c54aa.jpg',
    imageAlt:
      'Captura de diseño e interfaz perteneciente a la colección de experimentos y prototipos web',
    about:
      'EXPERIMENTOS WEB reúne un archivo vivo de estudios de interfaz, prototipos interactivos y direcciones artísticas desarrolladas para investigar nuevas formas de presentar marcas de moda, belleza, arquitectura e inmobiliarias.',
    problem:
      'La estandarización de interfaces web limita la expresividad de industrias altamente visuales. Este laboratorio nace para probar ritmos tipográficos, microinteracciones y composiciones antes de llevarlas a producción.',
    whatIDeveloped:
      'Una serie continua de conceptos digitales, sistemas visuales exploratorios, grillas editoriales y prototipos interactivos centrados en la relación entre movimiento, tipografía y fotografía.',
    keyFeatures: [
      'Exploraciones conceptuales para sectores de moda, belleza e inmobiliarias.',
      'Prototipos de navegación editorial, transiciones y microinteracciones sutiles.',
      'Pruebas de dirección de arte cromática y composición asimétrica.',
      'Laboratorio abierto para validar ideas visuales y técnicas web emergentes.',
    ],
    visualNotes: [
      {
        caption: 'Estudios materiales y tipográficos aplicados a conceptos digitales.',
        detailLabel: 'Archivo de laboratorio',
      },
      {
        caption: 'Investigación continua de composición, luz y ritmo en pantalla.',
        detailLabel: 'Prototipado visual',
      },
    ],
  },
];
