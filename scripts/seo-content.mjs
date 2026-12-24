// Contenido editorial de las páginas de categoría, colección y marca.
//
// Las preguntas salen de búsquedas reales (Search Console, autocompletado y
// «Otras preguntas de los usuarios» de Google en Ecuador). Las respuestas sólo
// pueden usar datos del catálogo o conocimiento general de radiocontrol: no
// inventan existencias, plazos, garantías ni prestaciones de un modelo.
// `{desde}`, `{hasta}` y `{modelos}` se calculan con el inventario publicado,
// así que los precios nunca quedan desfasados respecto a js/data.js.
import { moreGuides } from './seo-guides.mjs';
import { usageGuides } from './seo-guides-uso.mjs';

export const siteName = 'Racing Hobbies Ecuador';

const elegir4x4 = ['¿Qué diferencia hay entre un crawler y un monster truck?', 'Un crawler avanza despacio y con control para subir piedras, raíces y pendientes. Un monster truck usa ruedas grandes y suspensión de largo recorrido para correr y saltar en tierra o césped. Si buscas trepar, elige crawler; si buscas velocidad fuera del asfalto, elige monster.'];
const envios = ['¿Hacen envíos fuera de Quito?', 'Sí. La tienda está en Quito y enviamos a todo Ecuador por Servientrega. Antes de pedir, confirma por WhatsApp la disponibilidad y el costo del envío a tu ciudad.'];

export const categoryContent = {
  crawlers: {
    title: 'Carros crawler RC 4x4', h1: 'Carros crawler RC 4x4 en Ecuador',
    description: 'Crawlers RC 4x4 en Ecuador: Toyota, Land Rover y Redcat en escalas 1/10, 1/18 y 1/24. Precios, fichas y asesoría en nuestra tienda de Quito.',
    intro: 'Explora crawlers a control remoto para rutas y obstáculos. Compara escalas, precios y especificaciones del catálogo de Racing Hobbies en Quito; consulta la disponibilidad y los repuestos de tu modelo antes de elegir.',
    guide: 'Cómo elegir un crawler 4x4',
    questions: [
      ['¿Cuánto cuesta un crawler RC en Ecuador?', 'En nuestro catálogo los crawlers disponibles van de {desde} a {hasta}. Los de escala 1/24 y 1/18 son los más accesibles; los de escala 1/10 ofrecen más tamaño, detalle y capacidad en terreno difícil.'],
      ['¿Qué escala me conviene?', 'Las escalas 1/24 y 1/18 son compactas y sirven para interiores, patios y recorridos cortos. La escala 1/10 es la indicada para rocas, senderos y salidas al aire libre.'],
      elegir4x4,
      ['¿Qué significa RTR?', 'RTR quiere decir «listo para correr»: el modelo viene ensamblado. Los kits de ensamblaje, en cambio, se arman en casa y pueden requerir motor y electrónica aparte. Revisa la ficha de cada modelo para saber qué incluye.'],
      ['¿Tienen camionetas a control remoto 4x4?', 'Sí. Entre los crawlers hay carrocerías de Toyota, Land Rover y Chevrolet K5 Blazer. Las hay de escala 1/10 para montaña y de 1/18 o 1/24 para espacios pequeños.'],
      ['¿Una camioneta crawler es lo mismo que un carro 4x4 normal?', 'No. Un carro crawler lleva tracción en las cuatro ruedas, pero está hecho para avanzar lento y trepar con precisión. Una camioneta 4x4 de velocidad corre más y sube peor. El estilo rock crawler o rock racer es para piedra y pendientes fuertes, como el kit Redcat Wendigo.'],
    ],
  },
  pista: {
    title: 'Autos de pista a control remoto', h1: 'Autos de pista a control remoto en Ecuador',
    description: 'Autos RC de pista y rally en Ecuador: Tamiya escala 1/10 con chasis TT-02 4WD. Compara modelos, precios y qué incluye cada uno. Tienda en Quito.',
    intro: 'Descubre autos RC de pista y modelos a escala. Revisa si cada referencia es un kit o un modelo listo para correr y qué componentes necesita; nuestro equipo en Quito puede ayudarte a elegir la configuración.',
    guide: 'Cómo elegir un auto RC de pista',
    questions: [
      ['¿Cuánto cuesta un auto RC de pista?', 'Los modelos disponibles de esta categoría van de {desde} a {hasta}. Al comparar, revisa si necesitas comprar aparte radio, batería o cargador.'],
      ['¿Qué superficie necesita un auto de pista?', 'Un auto de pista va cerca del suelo, así que rinde mejor sobre asfalto o superficies lisas. Para tierra, césped o piedras conviene un modelo off-road o un crawler.'],
      ['¿Sirven para hacer drift?', 'El drift RC usa neumáticos duros de poco agarre y ajustes específicos. Cuéntanos qué chasis tienes y te decimos qué piezas son compatibles.'],
    ],
  },
  monster: {
    title: 'Monster trucks y carros RC off-road', h1: 'Monster trucks y carros RC off-road en Ecuador',
    description: 'Monster trucks y carros a control remoto todo terreno en Ecuador: eléctricos y nitro, Traxxas y Redcat. Precios y asesoría en nuestra tienda de Quito.',
    intro: 'Compara carros a control remoto para off-road y monster trucks. Cada ficha muestra la escala, la motorización y los datos disponibles del modelo para que elijas según el terreno donde quieres rodar.',
    guide: 'Cómo elegir un monster truck a control remoto',
    questions: [
      ['¿Cuánto cuesta un monster truck a control remoto?', 'Los modelos disponibles de esta categoría van de {desde} a {hasta}, según la escala y si el motor es eléctrico o nitro.'],
      ['¿Es mejor eléctrico o nitro?', 'Un eléctrico es más simple: cargas la batería y sales a rodar, con menos ruido y mantenimiento. Un nitro ofrece sonido y sensación de motor real, pero exige combustible especial, puesta a punto y limpieza después de cada uso.'],
      ['¿Hay carros a control remoto a gasolina?', 'Muchas personas llaman «a gasolina» a los carros nitro. El Traxxas T-Maxx de nuestro catálogo usa combustible nitro para modelismo, no gasolina de surtidor. Nunca pongas gasolina común en un motor nitro.'],
      elegir4x4,
    ],
  },
  camiones: {
    title: 'Camiones y trailers a control remoto', h1: 'Camiones y trailers a control remoto en Ecuador',
    description: 'Camiones RC Tamiya escala 1/14, trailers y módulos de luces y sonido en Ecuador. Compara fichas y precios, y consulta en nuestra tienda de Quito.',
    intro: 'Explora camiones y maquinaria RC a escala en Racing Hobbies. Consulta los detalles de cada referencia, su precio y disponibilidad con la tienda de Quito.',
    guide: 'Antes de comprar un camión RC',
    questions: [
      ['¿Cuánto cuesta un camión a control remoto a escala?', 'Las referencias disponibles de esta categoría van de {desde} a {hasta}. Aquí hay camiones, trailers y módulos electrónicos: revisa en la ficha qué es cada producto.'],
      ['¿Qué es una unidad multifunción?', 'Es un módulo electrónico que añade luces, sonidos de motor y otros efectos a un camión RC compatible. No es un camión completo.'],
      ['¿Tienen excavadoras a control remoto?', 'Sí. La Excavadora Caterpillar RC de escala 1/24, con brazo articulado, está en nuestro catálogo. Escríbenos por WhatsApp para confirmar disponibilidad.'],
      ['¿Son juguetes o modelos para adultos?', 'Los camiones de escala 1/14 son modelos de colección y modelismo, pensados para armar, personalizar y conducir con detalle realista.'],
    ],
  },
  aviones: {
    title: 'Aviones a control remoto', h1: 'Aviones a control remoto en Ecuador',
    description: 'Aviones a control remoto en Ecuador: entrenadores, acrobáticos, jets y ultraligeros de interior. Compara precios y recibe asesoría en Quito.',
    intro: 'Encuentra aviones RC y consulta las especificaciones de cada modelo. Antes de comprar, verifica la experiencia de vuelo necesaria y los componentes incluidos; podemos orientarte desde nuestra tienda en Quito.',
    guide: 'Cómo elegir un avión a control remoto',
    questions: [
      ['¿Cuánto cuesta un avión a control remoto?', 'Los aviones RC disponibles en el catálogo van de {desde} a {hasta}. Influyen el tamaño, si es eléctrico o de combustión y los componentes que incluye.'],
      ['¿Qué avión conviene para empezar?', 'Para aprender ayuda un avión estable, de ala alta y vuelo lento. Los jets y los acrobáticos exigen experiencia previa. Cuéntanos si ya has volado y te orientamos.'],
      ['¿Qué significan RTF, BNF y ARF?', 'RTF es listo para volar. BNF se vincula con una emisora compatible que ya tengas. ARF viene casi listo y necesita montaje y componentes adicionales.'],
      ['¿Afecta la altura de Quito al vuelo?', 'Sí. A mayor altitud el aire es menos denso, así que las alas y las hélices generan menos fuerza. Conviene despegar con más velocidad y espacio, y evitar sobrecargar el avión.'],
      ['¿Venden aviones de control remoto que vuelen de verdad?', 'Sí. Todos los aviones de radiocontrol del catálogo están hechos para volar, no para exhibir. Los hay de interior y muy livianos, como el HobbyZone Mini Vapor de 12,5 g, y también de exterior con motor eléctrico o de combustión.'],
      ['¿Hay aviones para volar en interiores?', 'Sí. El UMX Night Vapor, el UMX FPV Vapor y el HobbyZone Mini Vapor son ultraligeros de interior. Necesitan un espacio amplio y sin corrientes de aire, como un coliseo o un salón grande.'],
    ],
  },
  helis: {
    title: 'Helicópteros a control remoto', h1: 'Helicópteros a control remoto en Ecuador',
    description: 'Helicópteros a control remoto Blade en Ecuador, listos para volar. Compara precio, tipo de rotor y uso en interiores. Asesoría y tienda en Quito.',
    intro: 'Consulta helicópteros RC, escalas y configuraciones del catálogo. Revisa los componentes incluidos y pide asesoría para elegir un modelo acorde con tu experiencia.',
    guide: 'Cómo elegir un helicóptero a control remoto',
    questions: [
      ['¿Tienen un helicóptero a control remoto profesional?', 'Los dos modelos publicados son Blade de tamaño pequeño, orientados a aprender y a volar por afición. Si buscas uno grande o de paso colectivo, escríbenos por WhatsApp para saber si se puede conseguir.'],
      ['¿Cuánto cuesta un helicóptero a control remoto?', 'El precio de los helicópteros RC disponibles en nuestro catálogo empieza en {desde}. Si el modelo que buscas aparece agotado, consúltanos por reposición o alternativas.'],
      ['¿Qué helicóptero RC es más fácil para aprender?', 'Los de rotor coaxial, con dos rotores que giran en sentido contrario, son los más estables para empezar en interiores. Los de un solo rotor principal son más ágiles y piden más práctica.'],
      ['¿Se puede volar un helicóptero RC en casa?', 'Un modelo pequeño para interiores sí, en un espacio despejado, sin corrientes de aire y lejos de personas y mascotas. Los modelos más grandes necesitan un lugar abierto.'],
      ['¿Reparan helicópteros a control remoto?', 'Sí. Nuestro servicio técnico en Quito atiende autos, aviones y helicópteros RC. Escríbenos por WhatsApp con el modelo y una foto o video de la falla.'],
      ['¿En qué se diferencia de un helicóptero de juguete?', 'Un helicóptero de control remoto de juguete suele ser desechable: si se rompe, rara vez hay piezas. Uno de hobby se repara, tiene repuestos y permite aprender a volar con control real. Antes de elegir, pregúntanos por los repuestos del modelo.'],
    ],
  },
  energia: {
    title: 'Baterías LiPo y NiMH para RC', h1: 'Baterías para carros y modelos RC en Ecuador',
    description: 'Baterías LiPo 3S y 4S y NiMH para carros, aviones y helicópteros RC en Ecuador. Compara voltaje, capacidad y descarga. Tienda en Quito.',
    intro: 'Compara baterías del catálogo de Racing Hobbies. Confirma voltaje, capacidad, dimensiones y conector con las especificaciones de tu vehículo y cargador antes de comprar.',
    guide: 'Cómo elegir una batería RC',
    questions: [
      ['¿Qué significa 2S, 3S o 4S en una batería LiPo?', 'Es el número de celdas en serie. Cada celda LiPo aporta 3,7 V nominales: 2S son 7,4 V, 3S son 11,1 V y 4S son 14,8 V. Usa sólo el voltaje que admite el variador de tu modelo.'],
      ['¿Qué diferencia hay entre LiPo y NiMH?', 'La LiPo pesa menos y entrega más potencia, pero exige cargador con balanceador y más cuidado. La NiMH es más tolerante y sencilla, con mayor peso para la misma energía.'],
      ['¿Qué indican los mAh y la C?', 'Los mAh indican la capacidad: más mAh, más tiempo de uso. La C indica qué tan rápido puede entregar corriente. Comprueba también que la batería quepa y que el conector sea compatible.'],
      ['¿Cómo se carga una LiPo con seguridad?', 'Usa un cargador para LiPo con balanceo, elige el número correcto de celdas, no la dejes sin supervisión y no uses una batería hinchada o golpeada.'],
    ],
  },
  cargadores: {
    title: 'Cargadores LiPo y NiMH para RC', h1: 'Cargadores de baterías RC en Ecuador',
    description: 'Cargadores SkyRC para baterías LiPo y NiMH en Ecuador: balanceadores, de uno o dos canales y con entrada AC. Compara precios. Tienda en Quito.',
    intro: 'Explora cargadores para modelismo RC. Consulta la compatibilidad de química, voltaje y conectores con tu batería; sigue siempre las instrucciones del fabricante para la carga.',
    guide: 'Cómo elegir un cargador RC',
    questions: [
      ['¿Cuánto cuesta un cargador de baterías LiPo?', 'Los cargadores disponibles van de {desde} a {hasta}. No todos sirven para LiPo: el modelo más económico puede ser exclusivo para NiMH, así que revisa la química en la ficha.'],
      ['¿Por qué necesito un cargador con balanceador?', 'Porque iguala el voltaje de cada celda de la batería LiPo. Así se evita que una celda se sobrecargue y se cuida la vida útil de la batería.'],
      ['¿A qué corriente debo cargar?', 'Como regla general, a 1C: una batería de 5000 mAh se carga a 5 A. Respeta siempre el límite que indique el fabricante de la batería.'],
    ],
  },
  radios: {
    title: 'Radios y emisoras RC FlySky', h1: 'Radios y emisoras para autos RC en Ecuador',
    description: 'Radio control FlySky para carros y botes RC en Ecuador: GT3B, GT3C, G7P+, G11P y Noble NB4 Pro. Compara canales y precios. Tienda en Quito.',
    intro: 'Descubre radios y emisoras para modelos a control remoto. Verifica número de canales, receptor y compatibilidad con tu equipo; consulta las referencias disponibles en Quito.',
    guide: 'Cómo elegir un radio control',
    questions: [
      ['¿Cuánto cuesta un radio control para carros RC?', 'Las emisoras disponibles van de {desde} a {hasta}, según los canales, el protocolo y las funciones de ajuste.'],
      ['¿Cuántos canales necesito?', 'Un carro usa dos: dirección y acelerador. Un tercer canal permite controlar un accesorio, como luces o cambio de marcha. Los modelos con más funciones necesitan más canales.'],
      ['¿Cualquier receptor funciona con cualquier radio?', 'No. Emisora y receptor deben usar el mismo protocolo, incluso dentro de una misma marca. Dinos qué receptor tienes y revisamos la compatibilidad.'],
    ],
  },
  nitro: {
    title: 'Combustible nitro y accesorios RC', h1: 'Nitro y repuestos para carros RC en Ecuador',
    description: 'Combustible nitro para carros RC, bujías glow y kit de arranque en Ecuador. Precios, compatibilidad y servicio técnico en nuestra tienda de Quito.',
    intro: 'Consulta combustible nitro y repuestos del catálogo. Identifica el modelo y la referencia exacta de la pieza para verificar compatibilidad con nuestro equipo de servicio técnico en Quito.',
    guide: 'Lo básico de los carros RC nitro',
    questions: [
      ['¿Qué combustible usa un carro RC nitro?', 'Usa una mezcla para modelismo con metanol, aceite y nitrometano. No es gasolina de surtidor. Elige el porcentaje de nitro que recomienda el fabricante del motor.'],
      ['¿Qué necesito para encender un motor nitro?', 'Combustible, una bujía glow en buen estado y un chispero con carga para calentarla. Algunos modelos tienen arranque eléctrico y otros arrancan con tirador.'],
      ['¿Qué mantenimiento necesita un motor nitro?', 'Después de rodar conviene vaciar el tanque, limpiar el filtro de aire y lubricar el motor según el manual. Si falla o no arranca, nuestro taller en Quito puede revisarlo.'],
    ],
  },
  louis: {
    title: 'Repuestos para carros RC Monomarca Louis', h1: 'Repuestos y modelos Monomarca Louis en Ecuador',
    description: 'Repuestos RC Monomarca Louis en Ecuador: transmisión, suspensión, carrocerías, neumáticos y tornillería por código, con precio. Tienda en Quito.',
    intro: 'Encuentra modelos, carrocerías, transmisión, suspensión y accesorios Monomarca Louis por código de referencia. Cada ficha conserva las especificaciones publicadas en el catálogo; confirma la compatibilidad con tu chasis antes de pedir.',
    guide: 'Cómo encontrar tu repuesto',
    questions: [
      ['¿Cómo sé qué repuesto necesito?', 'Busca el código en el manual o en la bolsa de la pieza y compáralo con el de la ficha. Si no lo tienes, envíanos una foto por WhatsApp e indica el modelo de tu chasis.'],
      ['¿Con qué chasis son compatibles las piezas?', 'Cada ficha indica los modelos listados por Louise RC para esa pieza, como LDX, LDXX, LMX, LRX o LTX. Si tu chasis no aparece, consúltanos antes de comprar.'],
      envios,
    ],
  },
};

const spec = (product, label) => (product.specs || []).find(value => value.startsWith(label + ':'))?.slice(label.length + 1).trim() ?? '';

// Colecciones que cruzan categorías. Sólo existen si agrupan inventario real.
// `secondary` las enlaza entre sí y desde las fichas, sin alargar la fila de
// accesos que se ve sobre la rejilla del catálogo.
export const collections = [{
  path: '/categorias/carros-4x4', label: 'Carros 4x4', filterUrl: '/catalogo',
  matches: product => ['crawlers', 'monster', 'pista'].includes(product.cat) && /\b(?:4x4|4wd)\b/i.test(product.name + ' ' + (product.specs || []).join(' ')),
  content: {
    title: 'Carros a control remoto 4x4', h1: 'Carros a control remoto 4x4 en Ecuador',
    description: 'Carros a control remoto 4x4 en Ecuador para adultos y aficionados: crawlers, monster trucks y pista. Compara precios y escalas. Tienda en Quito.',
    intro: 'Todos los carros a control remoto con tracción en las cuatro ruedas de nuestro catálogo: crawlers para trepar, monster trucks para todo terreno y autos de pista. Compara escala, precio y equipamiento, y pide asesoría en la tienda de Quito.',
    guide: 'Cómo elegir un carro a control remoto 4x4',
    questions: [
      ['¿Cuánto cuesta un carro a control remoto 4x4 en Ecuador?', 'Los modelos 4x4 disponibles en nuestro catálogo van de {desde} a {hasta}. Son vehículos de hobby, con fichas por modelo y servicio técnico en Quito.'],
      ['¿Qué carro 4x4 me recomiendan?', 'Para subir rocas y senderos, un crawler. Para correr y saltar en tierra, un monster truck. Para asfalto, un auto de pista 4WD. Cuéntanos dónde lo vas a usar y tu presupuesto.'],
      ['¿Qué diferencia hay con un carro de juguete?', 'En un RC de hobby puedes regular la velocidad con precisión y, según el modelo, cambiar piezas, ajustar la suspensión y mejorar componentes. Un juguete suele ser más económico, pero difícil de reparar.'],
      ['¿Hay carros 4x4 para principiantes?', 'Sí. Un modelo RTR viene ensamblado y listo para correr. Las escalas pequeñas, como 1/24, 1/18 o 1/16, son una entrada más accesible al hobby.'],
      envios,
    ],
  },
}, {
  secondary: true, path: '/categorias/carros-toyota', label: 'Toyota RC', filterUrl: '/categorias/crawlers', action: 'Ver todos los crawlers',
  matches: product => /\btoyota\b/i.test(product.name),
  content: {
    title: 'Carros Toyota a control remoto', h1: 'Carros Toyota a control remoto en Ecuador',
    description: 'Toyota a control remoto en Ecuador: Land Cruiser, FJ40 y LC80 4x4 de FMS, y el Tom’s 84C de Tamiya. Compara escalas y precios en Quito.',
    intro: 'Los Toyota a escala de nuestro catálogo: crawlers 4x4 con carrocería de Land Cruiser y FJ40, y un prototipo de resistencia para pista. Revisa la escala, el precio y la disponibilidad de cada uno.',
    guide: 'Qué Toyota RC elegir',
    questions: [
      ['¿Cuánto cuesta un Toyota a control remoto?', 'Los modelos Toyota disponibles en el catálogo van de {desde} a {hasta}, según la escala y el tipo de vehículo.'],
      ['¿Cuál sirve para salir a senderos?', 'El FMS Land Cruiser y el FMS FJ40, los dos en escala 1/10 con tracción 4x4. El Toyota Tom’s 84C es un auto de pista y va sobre asfalto o superficies lisas.'],
      ['¿Qué tiene de especial el FJ40?', 'El FMS FJ40 trae sistema de luces y un servo que mueve el volante, detalles pensados para quien busca realismo además de capacidad 4x4.'],
      ['¿Tienen Toyota Hilux a control remoto?', 'La Hilux no está en el catálogo publicado. Escríbenos por WhatsApp para consultar si se puede conseguir o qué modelo parecido te conviene.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/carros-land-rover', label: 'Land Rover RC', filterUrl: '/categorias/crawlers', action: 'Ver todos los crawlers',
  matches: product => /\bland rover\b/i.test(product.name),
  content: {
    title: 'Land Rover a control remoto', h1: 'Land Rover a control remoto en Ecuador',
    description: 'Land Rover a control remoto en Ecuador: Defender, Discovery y Series II 4x4 en escalas 1/10, 1/12 y 1/24. Compara precios en nuestra tienda de Quito.',
    intro: 'Defender, Discovery y Series II a escala, todos con tracción 4x4. Hay ediciones Camel Trophy de escala 1/10 y versiones compactas para casa; compara tamaño, precio y disponibilidad.',
    guide: 'Qué Land Rover RC elegir',
    questions: [
      ['¿Cuánto cuesta un Land Rover a control remoto?', 'Los modelos disponibles en el catálogo van de {desde} a {hasta}. La diferencia principal es la escala: los 1/24 son los más accesibles y los 1/10 los más grandes.'],
      ['¿Defender o Discovery?', 'Es sobre todo cuestión de gusto: en nuestro catálogo ambos existen en escala 1/10 y 1/24, con tracción 4x4 y listos para correr. Decide primero el tamaño y luego la carrocería.'],
      ['¿Qué es la edición Camel Trophy?', 'Recrea los Land Rover de las expediciones Camel Trophy, con su decoración y equipamiento de aventura. Los nuestros son de escala 1/10.'],
      ['¿Cuál puedo usar dentro de casa?', 'Los de escala 1/24 caben en espacios pequeños. El Series II de escala 1/12 es un punto medio para usar dentro y fuera.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/carros-escala-1-10', label: 'Escala 1/10', filterUrl: '/catalogo', action: 'Ver todo el catálogo',
  matches: product => ['crawlers', 'monster', 'pista'].includes(product.cat) && /\b1\/10\b/.test(product.name + ' ' + (product.specs || []).join(' ')),
  content: {
    title: 'Carros RC escala 1/10 para adultos', h1: 'Carros RC escala 1/10 para adultos en Ecuador',
    description: 'Carros a control remoto escala 1/10 para adultos en Ecuador: crawlers 4x4, buggy y autos Tamiya. Compara modelos y precios en nuestra tienda de Quito.',
    intro: 'La escala 1/10 es la referencia del hobby: tamaño para rodar al aire libre, buen nivel de detalle y amplia oferta de repuestos. Aquí están reunidos nuestros crawlers, el buggy y los autos de pista de ese tamaño.',
    guide: 'Preguntas sobre la escala 1/10',
    questions: [
      ['¿Qué significa escala 1/10?', 'Que el modelo mide la décima parte del vehículo real. Un auto de 4,5 metros queda en unos 45 centímetros. El largo exacto cambia según la carrocería.'],
      ['¿Cuánto cuesta un carro RC 1/10?', 'Los disponibles en nuestro catálogo van de {desde} a {hasta}.'],
      ['¿Qué carro a control remoto es bueno para un adulto?', 'Uno de hobby, con repuestos y ajustes. Escoge crawler si te gusta la montaña y manejar con paciencia, buggy si prefieres correr en tierra, y auto de pista si tienes asfalto liso y quieres precisión.'],
      ['¿Vienen listos para usar?', 'Depende. En la ficha, RTR significa listo para correr. Los autos Tamiya suelen venderse como kit para armar, así que confirma con nosotros qué incluye antes de comprar.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/carros-rc-pequenos', label: 'Escalas 1/16, 1/18 y 1/24', filterUrl: '/catalogo', action: 'Ver todo el catálogo',
  matches: product => ['crawlers', 'monster'].includes(product.cat) && product.id !== 'excavadora' && /\b1\/(?:16|18|24)\b/.test(product.name + ' ' + (product.specs || []).join(' ')),
  content: {
    title: 'Mini carros RC 1/16, 1/18 y 1/24', h1: 'Mini carros a control remoto 1/16, 1/18 y 1/24',
    description: 'Mini carros a control remoto 4x4 en Ecuador: crawlers y monster trucks en escalas 1/16, 1/18 y 1/24. Compactos y con precio, en nuestra tienda de Quito.',
    intro: 'Carros a control remoto chiquitos, pero de hobby: tracción en las cuatro ruedas y un tamaño fácil de guardar y llevar. Son la entrada más accesible de nuestro catálogo.',
    guide: 'Cómo elegir un mini RC',
    questions: [
      ['¿Cuánto cuesta un mini carro a control remoto?', 'Los modelos pequeños disponibles van de {desde} a {hasta}. Son vehículos de hobby, no juguetes de bazar.'],
      ['¿Qué diferencia hay entre 1/16, 1/18 y 1/24?', 'Cuanto mayor el número de la derecha, más pequeño el carro. Un 1/24 es ideal para un escritorio o una sala; un 1/16 ya se defiende mejor en patio y césped corto.'],
      ['¿Sirven para usarlos afuera?', 'Sí, en terreno acorde a su tamaño. Una piedra pequeña es una montaña para un 1/24. Evita el agua y limpia la tierra después de usarlos.'],
      ['¿Son buenos para empezar?', 'Sí. Ocupan poco y ayudan a aprender a dosificar dirección y acelerador. Para un niño, revisa la edad que indica el fabricante y supervisa la carga de la batería.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/llantas-rc', label: 'Llantas RC', filterUrl: '/categorias/louis', action: 'Ver todos los repuestos',
  matches: product => /neum[aá]ticos/i.test(spec(product, 'Tipo')),
  content: {
    title: 'Llantas y aros para carros RC', h1: 'Llantas para carros RC en Ecuador',
    description: 'Llantas para carros RC 1/10 en Ecuador: neumáticos de drift y rally Louis, con o sin aros, en juegos de 4. Precios y medidas en nuestra tienda de Quito.',
    intro: 'Juegos de cuatro neumáticos para autos RC de drift y rally, algunos ya montados en aros. Compara tipo, offset y chasis compatibles antes de pedir.',
    guide: 'Cómo elegir llantas para tu RC',
    questions: [
      ['¿Cuánto cuesta un juego de llantas RC?', 'Los juegos de cuatro del catálogo van de {desde} a {hasta}. Revisa si incluyen los aros o sólo los neumáticos.'],
      ['¿Qué llantas se usan para drift?', 'Neumáticos de compuesto duro y poco agarre, que deslizan de forma controlada. Los de rally tienen dibujo y buscan tracción, así que no los reemplazan.'],
      ['¿Qué es el offset?', 'Es cuánto sobresale o se mete la rueda respecto al hexágono del eje. Cambia el ancho del auto y puede hacer que la llanta roce la carrocería.'],
      ['¿Cómo sé si le quedan a mi carro?', 'Compara diámetro, ancho y hexágono con los de tu modelo. Cada ficha muestra los chasis que lista el fabricante. Si tienes dudas, mándanos una foto por WhatsApp.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/repuestos-transmision', label: 'Transmisión y piñones', filterUrl: '/categorias/louis', action: 'Ver todos los repuestos',
  matches: product => /diferencial|transmisi[oó]n|piñ[oó]n|engranaje|corona/i.test(spec(product, 'Tipo')),
  content: {
    title: 'Piñones, coronas y diferenciales RC', h1: 'Piñones, coronas y diferenciales RC en Ecuador',
    description: 'Repuestos de transmisión para carros RC en Ecuador: piñones de motor 48P, coronas, diferenciales y ejes Louis por código. Precios en Quito.',
    intro: 'Piezas que llevan la fuerza del motor a las ruedas: piñones, coronas, engranajes cónicos, diferenciales y ejes. Busca por código y confirma el chasis compatible en cada ficha.',
    guide: 'Dudas sobre la transmisión',
    questions: [
      ['¿Cómo sé si la transmisión está dañada?', 'El motor gira, pero el carro no avanza, patina o suena como un crujido. Con el carro apagado, revisa si hay dientes gastados en el piñón y la corona.'],
      ['¿Qué significa 48P?', 'Es el paso del engranaje. El piñón y la corona deben tener el mismo paso: un 48P sólo trabaja bien con otro 48P.'],
      ['¿Qué cambia al poner un piñón más grande?', 'Con más dientes en el piñón del motor sube la velocidad final, pero baja la aceleración y el motor se calienta más. Cambia de a poco y controla la temperatura.'],
      ['¿Para qué sirve el diferencial?', 'Permite que las ruedas de un mismo eje giren a distinta velocidad en las curvas. Así el auto dobla con más suavidad.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/repuestos-suspension', label: 'Suspensión y dirección', filterUrl: '/categorias/louis', action: 'Ver todos los repuestos',
  matches: product => /amortiguador|suspensi[oó]n|r[oó]tula|mangueta|direcci[oó]n|estabilizadora|tirantes|salvaservo/i.test(spec(product, 'Tipo')),
  content: {
    title: 'Amortiguadores y suspensión RC', h1: 'Amortiguadores, suspensión y dirección RC',
    description: 'Repuestos de suspensión y dirección para carros RC en Ecuador: resortes, amortiguadores, brazos, rótulas y salvaservo Louis. Precios en Quito.',
    intro: 'Resortes, vástagos, brazos, rótulas, manguetas y piezas de dirección para chasis RC. Son las que más sufren en un golpe; ubícalas por código y revisa los modelos compatibles.',
    guide: 'Dudas sobre suspensión y dirección',
    questions: [
      ['Mi carro RC perdió aceite de los amortiguadores, ¿qué hago?', 'Suelen fallar las juntas tóricas. Desarma el amortiguador, revisa que el vástago esté recto, cambia las juntas y rellena con aceite de silicona de la viscosidad que indica el manual.'],
      ['¿Resorte blando o duro?', 'Uno blando copia mejor las irregularidades. Uno duro reduce el balanceo en superficies lisas. Cambia un eje a la vez para notar la diferencia.'],
      ['¿Qué es el salvaservo?', 'Una pieza que cede cuando la rueda recibe un golpe y protege los engranajes del servo. Si el volante responde flojo, es de lo primero que hay que revisar.'],
      ['¿Pueden cambiarme las piezas?', 'Sí. Nuestro servicio técnico en Quito repara suspensión y dirección. Escríbenos con el modelo y una foto del daño para recibir un presupuesto.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/tornillos-rodamientos-rc', label: 'Tornillos y rodamientos', filterUrl: '/categorias/louis', action: 'Ver todos los repuestos',
  matches: product => /tornillo|tuerca|arandela|rodamiento/i.test(spec(product, 'Tipo')) || /screw (?:box|kit)|\bscrew\b/i.test(product.cat === 'louis' ? product.name : ''),
  content: {
    title: 'Tornillos y rodamientos para RC', h1: 'Tornillos y rodamientos para carros RC',
    description: 'Tornillos, tuercas, arandelas y rodamientos para carros RC en Ecuador: juegos por medida y cajas surtidas Louis. Precios en nuestra tienda de Quito.',
    intro: 'Tornillería por medida, prisioneros, tuercas, arandelas, rodamientos y cajas surtidas para autos RC. La medida está en el nombre o en la ficha de cada referencia.',
    guide: 'Dudas sobre tornillería y rodamientos',
    questions: [
      ['¿Qué significa M3x14?', 'M3 es el diámetro de la rosca en milímetros y 14 el largo. Mide el tornillo original o consulta el despiece de tu modelo antes de pedir.'],
      ['¿Cuándo hay que cambiar los rodamientos?', 'Cuando la rueda suena, gira con aspereza o tiene juego. Suele pasar después de usar el carro con polvo o agua.'],
      ['¿Cómo evito que se aflojen los tornillos?', 'En uniones de metal con metal usa fijador de roscas de fuerza media. En plástico no hace falta: aprieta hasta el tope sin forzar.'],
      ['¿Qué es un tornillo prisionero?', 'Es un tornillo sin cabeza que fija, por ejemplo, el piñón al eje del motor. Si el piñón patina, revisa que esté apretado contra la cara plana del eje.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/carros-rc-economicos', label: 'Carros RC hasta $300', filterUrl: '/guias/cuanto-cuesta-un-carro-a-control-remoto', action: 'Ver guía de precios',
  matches: product => ['crawlers', 'monster', 'pista'].includes(product.cat) && product.id !== 'excavadora' && product.price > 0 && product.price <= 300 && product.availability !== 'agotado',
  content: {
    title: 'Carros a control remoto baratos', h1: 'Carros a control remoto baratos: hasta $300',
    description: 'Carros a control remoto baratos en Ecuador: modelos de hobby 4x4 y de pista por $300 o menos, con repuestos y servicio técnico en nuestra tienda de Quito.',
    intro: 'Los carros RC de hobby más accesibles de nuestro catálogo, todos por $300 o menos. Aquí «barato» no quiere decir desechable: son modelos con piezas que se pueden cambiar.',
    guide: 'Cómo gastar menos sin equivocarte',
    questions: [
      ['¿Cuál es el carro a control remoto más barato que tienen?', 'Los modelos de esta página van de {desde} a {hasta}. Los monster trucks y crawlers de escala pequeña son los más económicos.'],
      ['¿Qué reviso para que el precio no engañe?', 'Que incluya radio, batería y cargador, o cuánto cuestan aparte. Un kit puede parecer más barato y necesitar toda la electrónica.'],
      ['¿Vale la pena uno de hobby frente a un juguete más barato?', 'Si lo vas a usar seguido, sí: puedes comprar la pieza rota en lugar de otro carro. Para un uso ocasional o un niño muy pequeño, un juguete puede ser suficiente.'],
      ['¿Hay carros 4x4 baratos?', 'Sí. Todos los crawlers y monster trucks de esta lista tienen tracción en las cuatro ruedas.'],
      envios,
    ],
  },
}, {
  secondary: true, path: '/categorias/carros-listos-para-correr', label: 'Carros RTR', filterUrl: '/catalogo', action: 'Ver todo el catálogo',
  matches: product => ['crawlers', 'monster', 'pista'].includes(product.cat) && /\bRTR\b/.test((product.specs || []).join(' ')),
  content: {
    title: 'Carros RC RTR listos para correr', h1: 'Carros RC RTR listos para correr en Ecuador',
    description: 'Carros RC RTR en Ecuador: crawlers, monster trucks y buggy que vienen armados y listos para correr. Compara escala y precio en nuestra tienda de Quito.',
    intro: 'RTR significa que el carro viene ensamblado, con su electrónica instalada. Es el camino más corto para empezar: revisas, cargas la batería y sales a rodar.',
    guide: 'Qué esperar de un RTR',
    questions: [
      ['¿Qué incluye un carro RTR?', 'El vehículo armado, con motor, variador, servo y radio. La batería y el cargador dependen del modelo y del fabricante: confírmalo con nosotros antes de comprar.'],
      ['¿Cuánto cuesta un carro RTR?', 'Los disponibles en el catálogo van de {desde} a {hasta}, según escala, tipo y nivel de detalle.'],
      ['¿RTR o kit?', 'RTR si quieres usarlo ya. Kit si disfrutas armar y elegir cada componente. Con un RTR también aprendes mecánica: tarde o temprano toca cambiar una pieza.'],
      ['¿Qué hago antes de la primera salida?', 'Aprieta tornillos y tuercas de rueda, comprueba la dirección con las ruedas en el aire, revisa el corte de batería y haz una primera prueba despacio.'],
      ['¿Se puede mejorar un RTR?', 'Sí. Lo habitual es empezar por llantas, rodamientos y servo, y dejar motor y variador para el final.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/autos-a-escala', label: 'Autos a escala', filterUrl: '/catalogo', action: 'Ver todo el catálogo',
  matches: product => ['crawlers', 'pista'].includes(product.cat) && /land rover|toyota|chevrolet|lancia|vw|mercedes|subaru/i.test(product.name),
  content: {
    title: 'Autos y carros a escala a control remoto', h1: 'Autos y carros a escala a control remoto en Quito',
    description: 'Autos a escala en Quito que además se manejan: Toyota, Land Rover, Lancia, Volkswagen, Mercedes y Subaru a control remoto. Fichas y precios.',
    intro: 'Réplicas de autos reales que no se quedan en la vitrina. Reunimos los modelos con carrocería de marcas conocidas, desde un Defender de 1/24 hasta clásicos del rally de 1/10.',
    guide: 'Preguntas sobre autos a escala',
    questions: [
      ['¿Son autos de colección o para jugar?', 'Las dos cosas. Tienen carrocería detallada para exhibir y se manejan con control remoto. No son miniaturas metálicas de vitrina.'],
      ['¿Qué marcas de autos hay?', 'Toyota, Land Rover, Chevrolet, Lancia, Volkswagen, Mercedes-Benz y Subaru. Algunos están agotados: la ficha lo indica.'],
      ['¿Cuánto cuesta un auto a escala a control remoto?', 'Los disponibles van de {desde} a {hasta}. El precio depende de la escala, el detalle y de si es un kit o viene armado.'],
      ['¿Cómo los cuido si también los exhibo?', 'Quítales la batería, límpialos con paño de microfibra y evita el sol directo, que opaca la carrocería. Apóyalos sin que las llantas carguen todo el peso.'],
      ['¿Tienen Ferrari, BMW o Ford?', 'No aparecen en el catálogo publicado. Escríbenos qué auto buscas y te decimos si se puede conseguir.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/autos-de-rally-rc', label: 'Rally RC', filterUrl: '/categorias/pista', action: 'Ver autos de pista',
  matches: product => ['pista', 'louis'].includes(product.cat) && /rally|monte-carlo/i.test([product.name, product.desc, ...(product.specs || [])].join(' ')),
  content: {
    title: 'Autos de rally a control remoto', h1: 'Autos de rally a control remoto en Ecuador',
    description: 'Autos de rally RC en Ecuador: Lancia Delta, Golf GTI y Subaru Impreza de Tamiya, chasis Louis LRX y llantas de rally 1/10. Precios en Quito.',
    intro: 'Clásicos del rally en escala 1/10, un chasis específico y los neumáticos para rodar en asfalto roto y tierra compacta. Un punto medio entre el auto de pista y el todoterreno.',
    guide: 'Empezar en el rally RC',
    questions: [
      ['¿Qué hace diferente a un RC de rally?', 'Mayor altura al suelo, suspensión más suave y llantas con dibujo. Tolera superficies mezcladas donde un auto de pista se quedaría sin agarre o tocaría el piso.'],
      ['¿Qué autos de rally tienen?', 'Tamiya Lancia Delta Integrale y Golf II GTI Rally. El Subaru Impreza Monte-Carlo también está en el catálogo, aunque aparece agotado. Para armar desde cero está el chasis Louis LRX.'],
      ['¿Puedo convertir mi auto de pista a rally?', 'Muchas veces basta con subir la altura, usar resortes más blandos y montar llantas de rally de hexágono compatible. Protege la parte baja del chasis contra piedras.'],
      ['¿Aguantan tierra y piedras?', 'Tierra compacta y grava fina, sí, con limpieza posterior. Para piedras grandes o césped alto conviene un monster truck o un crawler.'],
      ['¿Qué llantas compro?', 'Hay juegos de cuatro con aros o sin ellos. Compara el offset y el hexágono con los de tu auto, y revisa los chasis que lista cada ficha.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/tamiya-tt-02', label: 'Tamiya TT-02', filterUrl: '/marcas/tamiya', action: 'Ver todo Tamiya',
  matches: product => /TT-02/.test(product.name + ' ' + (product.specs || []).join(' ')),
  content: {
    title: 'Tamiya TT-02 1/10 4WD', h1: 'Tamiya TT-02 en Ecuador: autos 1/10 4WD',
    description: 'Tamiya TT-02 en Ecuador: Lancia Delta, Golf GTI, Mercedes 190E, Subaru Impreza y Toyota Tom’s 1/10. Qué necesitas y precios en Quito.',
    intro: 'El TT-02 es uno de los chasis más conocidos de Tamiya: tracción 4WD por eje, muchas carrocerías y una comunidad enorme. Es una base clásica para aprender a armar y ajustar.',
    guide: 'Dudas frecuentes sobre el TT-02',
    questions: [
      ['¿Qué es el Tamiya TT-02?', 'Un chasis de escala 1/10 con tracción a las cuatro ruedas por eje central, suspensión independiente y diferenciales delantero y trasero. Sobre él se montan carrocerías de calle, rally y competencia.'],
      ['¿Qué necesito además del kit?', 'Normalmente radio con receptor, servo, batería y cargador. El variador y el motor dependen de la versión. Antes de pagar, confirma con nosotros el contenido exacto de la caja.'],
      ['¿Sirve para drift o rally?', 'Sí, con ajustes. Para drift se usan neumáticos duros; para rally se sube la altura y se montan llantas con dibujo. Muchos aficionados cambian de uso el mismo chasis.'],
      ['¿Cuáles son las primeras mejoras?', 'Rodamientos en lugar de casquillos, amortiguadores de aceite si no los trae y un piñón adecuado al motor. Comprueba la compatibilidad pieza por pieza.'],
      ['¿Los repuestos Louis le sirven?', 'No lo asumas. Las fichas Louis listan sus propios chasis: LDX, LDXX, LMX, LRX y LTX. Consúltanos si buscas una pieza para TT-02.'],
      ['¿Cuánto cuesta un Tamiya TT-02?', 'Los modelos disponibles en el catálogo van de {desde} a {hasta}.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/aviones-profesionales', label: 'Aviones avanzados', filterUrl: '/categorias/aviones', action: 'Ver todos los aviones',
  matches: product => ['tiger-moth', 'f4-phantom', 'edge-as3x', 't28-trojan', 'ultra-stick', 'convergence-vtol', 'arf-beast-60', 'stryker'].includes(product.id),
  content: {
    title: 'Aviones a control remoto profesionales', h1: 'Aviones a control remoto profesionales',
    description: 'Aviones a control remoto profesionales en Ecuador: jet F-4 Phantom, acrobáticos, biplanos de motor y VTOL. Para pilotos con experiencia. Tienda en Quito.',
    intro: 'Aviones para quien ya sabe despegar, volar y aterrizar: jets, acrobáticos, biplanos con motor y un modelo de despegue vertical. No son el mejor primer avión, y preferimos decírtelo antes.',
    guide: 'Antes de comprar un avión avanzado',
    questions: [
      ['¿Cuánto cuesta un avión a control remoto profesional?', 'Los modelos disponibles de esta selección van de {desde} a {hasta}. Suma radio, batería o combustible y accesorios según la versión.'],
      ['¿Qué experiencia necesito?', 'Deberías aterrizar con seguridad un avión de cuatro canales antes de pasar a uno de estos. Un jet perdona poco a baja velocidad y un acrobático responde de inmediato.'],
      ['¿Qué es un jet EDF?', 'Un avión con ventilador eléctrico dentro de un ducto, que imita una turbina. Necesita más pista y consume la batería más rápido que uno de hélice.'],
      ['¿Eléctrico o de combustión?', 'El eléctrico es más limpio y sencillo. Los de motor de 10 o 20 cc ofrecen sonido, vuelos largos y mecánica real, pero exigen ajuste, herramientas y un campo adecuado.'],
      ['¿Qué hace la estabilización AS3X?', 'Usa sensores para suavizar el efecto del viento y las turbulencias. Ayuda a volar más limpio, pero no pilotea por ti ni evita una pérdida.'],
      ['¿Dan soporte después de la compra?', 'Sí. Nuestro taller en Quito revisa y repara aviones RC. Cuéntanos tu experiencia y te decimos si el modelo que te gusta es para ti.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/aviones-de-interior', label: 'Vuelo en interiores', filterUrl: '/categorias/aviones', action: 'Ver todos los aviones',
  matches: product => ['aviones', 'helis'].includes(product.cat) && /interior/i.test((product.specs || []).join(' ')),
  content: {
    title: 'Aviones y helicópteros RC de interior', h1: 'Aviones y helicópteros RC para interiores',
    description: 'Aviones y helicópteros RC para volar en interiores en Ecuador: UMX Night Vapor, Mini Vapor y Blade MCX2. Ligeros, lentos y con precio. Quito.',
    intro: 'Modelos ultraligeros que vuelan despacio en una cancha cubierta, un salón o una sala grande. Son una buena salida cuando la lluvia o el viento de Quito no dejan volar afuera.',
    guide: 'Volar bajo techo',
    questions: [
      ['¿Cuánto espacio necesito?', 'Un helicóptero coaxial pequeño cabe en una sala despejada. Para un avión ligero es mejor una cancha cubierta o un salón amplio, sin ventiladores ni corrientes de aire.'],
      ['¿Cuál es el más fácil?', 'El Blade MCX2 está presentado como modelo para principiantes y puede quedarse quieto en el aire. Los aviones Vapor vuelan muy lento, aunque necesitan avanzar siempre.'],
      ['¿Se pueden usar afuera?', 'Sólo con el aire totalmente quieto. Pesan pocos gramos y cualquier brisa los arrastra.'],
      ['¿Son delicados?', 'Son livianos, así que los golpes suaves suelen perdonarse, pero se dañan si alguien los aprieta o los pisa. Guárdalos en su caja y manipúlalos por el fuselaje.'],
      ['¿Cuánto cuestan?', 'Los disponibles van de {desde} a {hasta}. Comprueba en la ficha si el modelo necesita un radio compatible.'],
    ],
  },
}, {
  secondary: true, path: '/categorias/carrocerias-rc', label: 'Carrocerías y parachoques', filterUrl: '/categorias/louis', action: 'Ver todos los repuestos',
  matches: product => /carrocer|parachoques|aler[oó]n/i.test(spec(product, 'Tipo')),
  content: {
    title: 'Carrocerías RC 1/10 y parachoques', h1: 'Carrocerías RC 1/10, postes y parachoques',
    description: 'Carrocerías RC 1/10 en Ecuador, postes, soportes, alerones y parachoques Louis por código. Medidas, chasis compatibles y precios en Quito.',
    intro: 'Todo lo que viste y protege a tu auto: carrocerías, postes para montarlas, alerones y parachoques según el tipo de carrocería. Busca por código y compara la medida publicada.',
    guide: 'Dudas sobre carrocerías',
    questions: [
      ['¿Cómo sé qué carrocería le queda a mi carro?', 'Compara el ancho y la distancia entre ejes de tu chasis con los de la carrocería. La ficha muestra la medida publicada. Los postes se ajustan en altura, pero el ancho no.'],
      ['¿Vienen pintadas?', 'Depende de la referencia. Una carrocería «clean» es transparente y se pinta por dentro con pintura para policarbonato. Confirma con nosotros antes de pedir.'],
      ['¿Para qué sirven los postes?', 'Sostienen la carrocería a la altura correcta y se fijan con clips. Los extendidos ayudan con carrocerías altas.'],
      ['¿Qué parachoques elijo?', 'El que coincide con la forma de tu carrocería: hay versiones para sedán, hatchback y touring, además de tamaños pequeño y mediano para LMX.'],
      ['¿Cuánto cuestan?', 'Las piezas de esta sección van de {desde} a {hasta}. Las carrocerías completas están en la parte alta de ese rango.'],
    ],
  },
}];

// Sólo marcas con varias referencias: una página con un único producto
// competiría con su propia ficha sin aportar nada.
export const brandContent = {
  tamiya: ['Modelos y camiones Tamiya', 'Autos RC Tamiya de escala 1/10, camiones 1/14, trailers y módulos multifunción. Revisa en cada ficha el chasis, los componentes y la disponibilidad.', 'Tamiya en Ecuador: autos RC TT-02 escala 1/10, camiones 1/14 y módulos multifunción. Precios, fichas y asesoría en nuestra tienda de Quito.'],
  fms: ['Crawlers y modelos RC FMS', 'Modelos FMS con carrocerías de Toyota, Land Rover y Chevrolet en varias escalas, además de aviones RC. Compara tamaño, precio y disponibilidad.', 'Modelos RC FMS en Ecuador: Toyota FJ40, Land Cruiser, Land Rover y más, de 1/10 a 1/24. Precios y asesoría en nuestra tienda de Quito.'],
  redcat: ['Carros RC Redcat', 'Crawlers, monster trucks y accesorios Redcat. Compara la línea Everest y Ascent para trepar con los Volcano y MT-18 para todo terreno.', 'Carros RC Redcat en Ecuador: Everest Gen7, Ascent, Volcano, RidgeRunner y más. Precios, fichas y servicio técnico en nuestra tienda de Quito.'],
  'e-flite': ['Aviones RC E-flite', 'Aviones E-flite para distintos niveles: entrenadores, acrobáticos, jets con ducted fan y ultraligeros. Comprueba en la ficha qué componentes necesitas.', 'Aviones RC E-flite en Ecuador: F-4 Phantom, T-28 Trojan, Convergence VTOL y UMX. Precios y asesoría en nuestra tienda de Quito.'],
  skyrc: ['Cargadores SkyRC', 'Cargadores SkyRC para baterías de radiocontrol, desde equipos compactos NiMH hasta cargadores de dos canales. Verifica la química de tu batería.', 'Cargadores SkyRC en Ecuador: D260, T120 Pico, S65, e450 y eN18 para baterías RC. Compara precios y funciones en nuestra tienda de Quito.'],
  flysky: ['Radios FlySky', 'Emisoras FlySky de 2.4 GHz para carros y botes RC. Compara canales, protocolo y receptor antes de elegir.', 'Radios FlySky en Ecuador: FS-GT3B, FS-GT3C, FS-G7P+, FS-G11P y Noble NB4 Pro. Compara canales y precios en nuestra tienda de Quito.'],
};

// Preguntas por marca. Mismas reglas que las guías: catálogo o conocimiento
// general de radiocontrol, sin prestaciones que la ficha no publique.
export const brandQuestions = {
  tamiya: { guide: 'Antes de elegir un Tamiya', questions: [
    ['¿Los Tamiya vienen armados?', 'Lo habitual es que sean kits de ensamblaje: el montaje forma parte del hobby. Antes de comprar, confirma con nosotros qué trae la caja y qué electrónica necesitas aparte.'],
    ['¿Qué es el chasis TT-02?', 'La base 4WD de escala 1/10 que comparten varios autos de la marca. Tiene suspensión independiente y admite muchas carrocerías, por eso sirve para pista y también para rally.'],
    ['¿Qué hace una unidad multifunción?', 'Añade luces, sonido de motor y claxon a un camión 1/14. En el catálogo están la de Tractor Truck y la MFC-02 para Pick-Up.'],
    ['¿Por dónde empiezo?', 'Por un auto 1/10 si quieres rodar pronto. Los camiones 1/14 cuestan más y se disfrutan sobre todo en el armado y los detalles. Los precios de la marca van de {desde} a {hasta}.'],
  ] },
  fms: { guide: 'Antes de elegir un FMS', questions: [
    ['¿Qué escala de FMS me conviene?', 'La 1/24 para jugar en casa, la 1/18 o 1/12 para patio y parque, y la 1/10 para senderos con piedras. Al subir de escala suben también el precio y el espacio que ocupa.'],
    ['¿Son rápidos?', 'No, y no lo buscan. Son crawlers: avanzan despacio para superar obstáculos y lucir la carrocería. Si quieres velocidad, mira los monster trucks.'],
    ['¿Qué modelos imitan?', 'Toyota FJ40, Land Cruiser y LC80; Land Rover Defender, Discovery y Series II; y la Chevrolet K5 Blazer. Revisa en cada ficha cuáles están disponibles.'],
    ['¿FMS también hace aviones?', 'Sí. El Ranger es su avión de iniciación, de vuelo estable y despegue corto. La ficha indica si está disponible.'],
  ] },
  redcat: { guide: 'Antes de elegir un Redcat', questions: [
    ['¿Everest, Ascent o Volcano?', 'Everest y Ascent son crawlers, hechos para trepar despacio. Volcano es una familia de monster trucks para correr en tierra. El RidgeRunner queda del lado de los que corren.'],
    ['¿Cuál es el Redcat más accesible?', 'El Volcano 16 está en {precio:volcano-16} y el Ascent 1/18 en {precio:redcat-ascent-118}. Los dos vienen listos para correr.'],
    ['¿Qué es el Wendigo?', 'Un kit para armar un rock racer. Necesita motor y electrónica aparte, así que conviene como segundo proyecto.'],
    ['¿Se consiguen repuestos?', 'Pregúntanos por la pieza con el modelo exacto y una foto. Te confirmamos si la tenemos, si hay una compatible o si toca pedirla.'],
  ] },
  'e-flite': { guide: 'Antes de elegir un E-flite', questions: [
    ['¿Qué significa BNF en un avión E-flite?', 'Bind-N-Fly: trae motor, servos y receptor instalados, pero no el control. Necesitas un radio compatible con el protocolo del receptor, y casi siempre batería y cargador.'],
    ['¿Qué quiere decir UMX?', 'Es la línea ultramicro: aviones muy pequeños y livianos. Los modelos Vapor vuelan lento en espacios cerrados y no llevan bien el viento.'],
    ['¿Qué es AS3X?', 'Un sistema de estabilización con giróscopos que corrige ráfagas y movimientos bruscos. Ayuda a volar suave, pero no reemplaza la práctica.'],
    ['¿Hay un E-flite para principiantes?', 'Un jet como el F-4 o un ala como el Stryker no son para el primer vuelo. Cuéntanos tu experiencia y te decimos si conviene esperar o empezar por otro modelo.'],
  ] },
  skyrc: { guide: 'Antes de elegir un SkyRC', questions: [
    ['¿Qué cargador SkyRC necesito?', 'Si sólo usas NiMH, el eN18 de {precio:skyrc-en18} alcanza. Para LiPo de 2 a 4 celdas está el e450, de {precio:skyrc-e450}. Si cargas varias químicas, mira el S65.'],
    ['¿Para qué sirven dos canales?', 'Para cargar dos baterías distintas a la vez, cada una con su propio ajuste. El T120 Pico y el D260 son de doble canal, y el segundo ofrece más potencia.'],
    ['¿Por qué importa el balanceo?', 'Una LiPo tiene varias celdas en serie. El balanceador las deja al mismo voltaje, y eso evita que una se sobrecargue mientras las demás siguen incompletas.'],
    ['¿Más vatios cargan más rápido?', 'Sólo si la batería lo permite. El límite lo pone su corriente de carga recomendada; los vatios extra sirven con baterías grandes o de más celdas.'],
  ] },
  flysky: { guide: 'Antes de elegir un FlySky', questions: [
    ['¿Qué radio FlySky es bueno para empezar?', 'El GT3B, de {precio:flysky-fs-gt3b}: tres canales y alarma de bajo voltaje. El GT3C, de {precio:flysky-fs-gt3c}, incluye batería y cargador USB.'],
    ['¿Son compatibles los receptores entre modelos?', 'Sólo si comparten protocolo. Los GT3 usan AFHDS y el G7P+ usa ANT, de modo que el receptor de uno no se empareja con el otro.'],
    ['¿Sirven para aviones?', 'Los que tenemos son de volante, pensados para carros y botes. Para volar necesitas un radio de dos palancas.'],
    ['¿Puedo poner un FlySky en mi carro actual?', 'Sí, si el variador y el servo se conectan a un receptor con cables separados. Si todo va en una sola placa, no se puede cambiar.'],
  ] },
};

// Guías para búsquedas informativas que terminan en el taller o la tienda.
// No hay guía de drones, aunque se buscan mucho: la tienda no los vende.
export const guides = [{
  path: '/guias/arreglar-carro-a-control-remoto', label: 'Guía: arreglar un carro RC', filterUrl: '/servicio-tecnico', action: 'Ver servicio técnico',
  products: ['flysky-fs-gt3b', 'hexfly-nimh-7s', 'skyrc-en18'], productsTitle: 'Radio, batería y cargador',
  content: {
    title: 'Cómo arreglar un carro a control remoto', h1: 'Cómo arreglar un carro a control remoto',
    description: 'Tu carro a control remoto no funciona, no arranca o no gira: qué revisar paso a paso y cuándo llevarlo al taller RC de Racing Hobbies en Quito.',
    intro: 'Casi todas las fallas se encuentran revisando en orden: batería, control, dirección, motor y transmisión. Empieza por lo más simple y apaga siempre el carro antes de tocar una pieza.',
    guide: 'Qué revisar según la falla',
    questions: [
      ['Mi carro a control remoto no enciende, ¿qué hago?', 'Carga la batería por completo y prueba con pilas nuevas en el control. Revisa que el conector esté firme y sin óxido, y que el interruptor funcione. Si la batería está hinchada, golpeada o mojada, no la uses ni la cargues.'],
      ['Enciende, pero no responde al control', 'Enciende primero el control y después el carro. Si sigue igual, repite el emparejamiento entre emisora y receptor según el manual. Revisa también que la antena del receptor no esté cortada ni pellizcada.'],
      ['¿Qué significa 2.4 GHz o 27 MHz?', 'Es la frecuencia de radio con la que se comunican el control y el carro. Los equipos de 2.4 GHz se emparejan y permiten usar varios modelos a la vez. En 27 MHz, dos equipos del mismo canal pueden interferirse. El control y el receptor deben ser compatibles entre sí.'],
      ['Las llantas delanteras no giran o el carro se va de lado', 'Ajusta primero el trim de dirección del control. Luego, con el carro apagado, busca piedras, hilos o un brazo de dirección suelto. Si el servo hace ruido pero no mueve las ruedas, puede tener los engranajes o el salvaservo dañados.'],
      ['El motor suena, pero el carro no avanza', 'Suele ser la transmisión: un piñón flojo, la corona gastada o un eje suelto. Revisa que los engranajes encajen y que ninguna rueda gire libre sobre su hexágono.'],
      ['Se detiene después de unos minutos', 'Puede ser batería baja, corte por bajo voltaje o exceso de temperatura. Deja enfriar el motor y el variador, limpia el barro y comprueba que las ruedas giren sin roce.'],
      ['¿Dónde arreglan carros a control remoto en Quito?', 'En nuestro taller de la Av. Eloy Alfaro y Granados hacemos diagnóstico, reparación y mantenimiento de carros, aviones y helicópteros RC. Envíanos por WhatsApp el modelo y un video de la falla. Recibes el presupuesto antes de cualquier trabajo.'],
    ],
  },
}, {
  path: '/guias/cargar-bateria-lipo', label: 'Guía: cargar baterías', filterUrl: '/categorias/cargadores', action: 'Ver cargadores',
  products: ['skyrc-s65', 'skyrc-e450', 'hexfly-lipo-3s'], productsTitle: 'Cargadores y baterías del catálogo',
  content: {
    title: 'Cómo cargar una batería LiPo', h1: 'Cómo cargar una batería LiPo o de carro RC',
    description: 'Cómo cargar una batería LiPo 2S o 3S y la batería de un carro a control remoto: voltaje, corriente, balanceo y errores peligrosos que debes evitar.',
    intro: 'Una batería bien cargada rinde más y dura más. Lee la etiqueta de la tuya para saber si es LiPo o NiMH, cuántas celdas tiene y qué capacidad ofrece, y sigue siempre las instrucciones del fabricante.',
    guide: 'Carga paso a paso y con seguridad',
    questions: [
      ['¿Cómo se carga una batería LiPo por primera vez?', 'Comprueba que no esté hinchada ni golpeada. Conecta el cable principal y el de balanceo, elige el modo LiPo con balance, selecciona el número de celdas y ajusta la corriente. Cárgala sobre una superficie que no se queme y quédate cerca hasta que termine.'],
      ['¿Qué voltaje tiene una LiPo cargada?', 'Cada celda llega a 4,2 V. Una 2S de 7,4 V termina en 8,4 V, y una 3S de 11,1 V termina en 12,6 V. Nunca superes ese voltaje, salvo que la batería sea de alto voltaje (LiHV) y el cargador tenga ese modo.'],
      ['¿A cuántos amperios la cargo?', 'La regla general es 1C, es decir, la capacidad en amperios hora: 1300 mAh a 1,3 A, 3000 mAh a 3 A y 5000 mAh a 5 A. Si el fabricante indica un límite menor, respétalo.'],
      ['¿Puedo cargarla sin cargador?', 'No lo hagas. Conectarla a una fuente, a un cable USB cortado o a otra batería elimina el control de voltaje y puede provocar un incendio. Usa un cargador compatible con la química y el número de celdas.'],
      ['¿Cómo cargo la batería NiMH de un carro a control remoto?', 'Usa un cargador en modo NiMH con detección de carga completa. No uses el modo LiPo en una NiMH ni al revés. Si la batería se calienta mucho, detén la carga y déjala enfriar.'],
      ['¿Cómo guardo una LiPo si no la voy a usar?', 'Guárdala a unos 3,8 V por celda con el modo de almacenamiento del cargador, en un lugar fresco y lejos de materiales inflamables. No la dejes llena ni descargada durante semanas.'],
    ],
  },
}, {
  path: '/guias/que-carro-a-control-remoto-comprar', label: 'Guía: qué carro comprar', filterUrl: '/categorias/carros-4x4', action: 'Ver carros 4x4',
  products: ['volcano-16', 'redcat-ascent-118', 'everest-gen7'], productsTitle: 'Modelos listos para correr',
  content: {
    title: 'Qué carro a control remoto comprar', h1: 'Qué carro a control remoto comprar',
    description: 'Cuál es el mejor carro a control remoto para ti: juguete o hobby, eléctrico o a gasolina, 4x4, escalas y precios. Guía de una tienda RC de Quito.',
    intro: 'No hay un mejor carro para todos: depende de dónde lo vas a usar, quién lo va a manejar y cuánto quieres invertir. Estas respuestas te ayudan a decidir antes de comprar.',
    guide: 'Respuestas para elegir bien',
    questions: [
      ['¿Qué es un carro RC?', 'RC viene de radio control: un modelo que se maneja a distancia con una emisora. En los RC de hobby, la dirección y la velocidad responden de forma gradual y, según el modelo, las piezas se pueden reemplazar.'],
      ['¿Cuál es el mejor carro a control remoto?', 'Para subir piedras y senderos, un crawler 4x4. Para correr y saltar en tierra, un monster truck. Para asfalto liso, un auto de pista. Escoger según el terreno importa más que la velocidad máxima.'],
      ['¿Cuánto cuesta un buen carro a control remoto?', 'Los tres modelos listos para correr que mostramos abajo van de {desde} a {hasta}. Reserva también algo para una batería adicional y repuestos.'],
      ['¿Eléctrico o a gasolina?', 'El eléctrico es la opción más práctica para empezar: menos ruido, menos mantenimiento y uso inmediato. Los de combustión, normalmente nitro, necesitan combustible especial, ajustes y un lugar abierto.'],
      ['¿Qué carro a control remoto conviene para un niño?', 'Revisa la edad que indica el fabricante y elige un modelo pequeño, resistente y de velocidad controlable, siempre con supervisión de un adulto. Un crawler va despacio y ayuda a aprender a manejar con precisión.'],
      ['¿Y para un adulto que empieza en el hobby?', 'Busca un modelo RTR con repuestos disponibles. La escala 1/10 ofrece más tamaño y opciones de mejora; las 1/16, 1/18 y 1/24 ocupan menos espacio y suelen costar menos.'],
      ['¿Dónde puedo comprar un carro a control remoto en Ecuador?', 'En nuestra tienda de Quito, donde te ayudamos a comparar los modelos, o por WhatsApp con envío a todo el país por Servientrega. Confirma la disponibilidad antes de hacer el pedido.'],
    ],
  },
}, {
  secondary: true, path: '/guias/carros-a-control-remoto-a-gasolina', label: 'Guía: carros a gasolina', filterUrl: '/categorias/nitro', action: 'Ver combustible y accesorios',
  products: ['tmaxx', 'nitro-merlin', 'nitro-kit', 'glow-plug'], productsTitle: 'Carro nitro, combustible y encendido',
  content: {
    title: 'Carros a control remoto a gasolina', h1: 'Carros a control remoto a gasolina y nitro',
    description: 'Carros a control remoto a gasolina o nitro en Ecuador: diferencias, combustible, encendido y mantenimiento, con precios de nuestra tienda en Quito.',
    intro: 'Cuando alguien busca un carro a control remoto «a gasolina», casi siempre piensa en un nitro: motor de combustión, humo y sonido real. Aquí explicamos en qué se diferencian y qué necesitas para usar uno.',
    guide: 'Lo que debes saber antes de comprar uno',
    questions: [
      ['¿Es lo mismo gasolina que nitro?', 'No. Los nitro queman una mezcla de metanol, aceite y nitrometano, y se encienden con una bujía glow. Los de gasolina usan gasolina con aceite y bujía de chispa, y suelen ser modelos mucho más grandes, como los de escala 1/5.'],
      ['¿Tienen carros a control remoto con motor de combustión?', 'Sí. En el catálogo está el Traxxas T-Maxx, un monster truck nitro con tracción 4WD, transmisión de dos velocidades y arranque eléctrico. No publicamos modelos de gasolina de surtidor.'],
      ['¿Puedo ponerle gasolina normal a un carro nitro?', 'No. El motor no está diseñado para eso y puedes dañarlo. Usa combustible para modelismo con el porcentaje de nitrometano que indique el fabricante.'],
      ['¿Cómo se enciende un carro nitro?', 'Carga combustible, calienta la bujía con el chispero y acciona el arranque. Retira el chispero cuando el motor se mantenga encendido. En un motor nuevo, haz antes el rodaje que indica el manual.'],
      ['¿Por qué no arranca mi carro nitro?', 'Revisa en este orden: chispero cargado, bujía en buen estado, combustible fresco, que el combustible llegue al carburador y filtro de aire limpio. Si sigue sin arrancar, el ajuste del carburador puede estar mal y conviene llevarlo al taller.'],
      ['¿Afecta la altura de Quito a un motor nitro?', 'Sí. Hay menos oxígeno, así que el motor rinde menos y puede necesitar un ajuste de mezcla distinto al de la Costa. Haz cambios pequeños y vigila la temperatura.'],
      ['¿Se puede usar dentro de casa?', 'Nunca. Emite gases tóxicos y trabaja caliente. Úsalo al aire libre, lejos de personas, y guarda el combustible cerrado y alejado del fuego.'],
    ],
  },
}, {
  secondary: true, path: '/guias/carros-drift-a-control-remoto', label: 'Guía: drift RC', filterUrl: '/categorias/pista', action: 'Ver autos de pista',
  products: ['louis-lnha484', 'louis-lnha102', 'flysky-fs-gt3b'], productsTitle: 'Neumáticos, chasis y radio',
  content: {
    title: 'Carros drift a control remoto', h1: 'Carros drift a control remoto en Ecuador',
    description: 'Carros drift a control remoto en Ecuador: qué necesitas para derrapar, tracción 4WD o trasera, neumáticos y chasis 1/10. Asesoría y repuestos en Quito.',
    intro: 'El drift RC consiste en llevar el auto de lado con control, no en correr más. Importan los neumáticos, el piso y el ajuste. Hoy nuestro catálogo ofrece neumáticos de drift y chasis 1/10 para armar, no un auto de drift listo para correr.',
    guide: 'Cómo empezar en el drift RC',
    questions: [
      ['¿Qué necesita un carro a control remoto para hacer drift?', 'Neumáticos duros de poco agarre, una superficie lisa y uniforme, y una dirección rápida con buen ángulo de giro. La carrocería es estética; el ajuste del chasis hace el trabajo.'],
      ['¿Puedo convertir mi auto RC de pista en uno de drift?', 'En muchos autos 1/10 con tracción 4WD puedes empezar cambiando los neumáticos por unos de drift. Comprueba el hexágono y el diámetro. No tendrá el mismo ángulo que un chasis específico.'],
      ['¿4WD o tracción trasera?', 'Un 4WD es más fácil de controlar para aprender. Los de tracción trasera se ven más realistas, pero suelen llevar giróscopo y piden más práctica.'],
      ['¿Qué es el giróscopo en drift RC?', 'Un sensor que corrige la dirección cuando el auto empieza a girar de más. Es habitual en chasis de tracción trasera y opcional en un 4WD.'],
      ['¿Qué piezas tienen para drift?', 'Un juego de cuatro neumáticos de drift 1/10, que el fabricante lista para los chasis Louis LDX, LDXX y LTX, y el kit LTX de fibra de carbono. El kit necesita aparte radio, servo, motor, variador y batería.'],
      ['¿Dónde se puede practicar?', 'En pisos lisos, limpios y sin tránsito: concreto pulido, baldosa o asfalto fino. Usa siempre el mismo tipo de piso mientras ajustas el auto, porque el agarre cambia mucho.'],
    ],
  },
}, {
  secondary: true, path: '/guias/como-armar-un-carro-rc', label: 'Guía: armar un carro RC', filterUrl: '/catalogo', action: 'Ver catálogo',
  products: ['wendigo', 'louis-lnha102', 'louis-lnha105'], productsTitle: 'Kits para armar',
  content: {
    title: 'Cómo armar un carro RC', h1: 'Cómo armar un carro RC desde un kit',
    description: 'Cómo armar un carro RC desde un kit: piezas y electrónica que necesitas, orden de montaje y errores comunes. Kits y asesoría en nuestra tienda de Quito.',
    intro: 'Armar tu propio carro a control remoto es la mejor forma de entenderlo y de saber repararlo. Un kit trae el chasis en piezas; la electrónica casi siempre se compra aparte.',
    guide: 'Del kit a la primera vuelta',
    questions: [
      ['¿Qué partes necesita un carro RC?', 'Chasis, ruedas, carrocería, motor, variador (ESC), servo de dirección, emisora con receptor, batería y cargador. Compara esa lista con lo que incluye tu kit antes de comprar.'],
      ['¿Qué herramientas hacen falta?', 'Destornilladores y llaves hexagonales de buena calidad, alicate de punta, cúter, fijador de roscas y un recipiente para no mezclar tornillos.'],
      ['¿En qué orden se arma?', 'Sigue el manual. Lo habitual es diferenciales y transmisión, suspensión, amortiguadores, dirección, electrónica, ruedas y, al final, la carrocería. Comprueba que todo gire libre antes de pasar a la siguiente etapa.'],
      ['¿Cómo elijo motor, variador y batería?', 'Se eligen juntos: el variador debe soportar la corriente del motor y el voltaje de la batería. Verifica también el espacio de la batería en el chasis y el conector.'],
      ['¿Cuáles son los errores más comunes?', 'Apretar de más en plástico, olvidar el fijador en metal, dejar el piñón muy pegado a la corona y no centrar el servo antes de montar su brazo.'],
      ['¿Se puede hacer un carro RC casero?', 'Sí, con motor, variador, servo, radio y batería compatibles sobre un chasis propio. Un kit resulta más confiable para empezar porque las piezas ya encajan y tienen repuesto.'],
      ['¿Me ayudan con el armado en Quito?', 'Escríbenos por WhatsApp con el kit y los componentes que tienes. Nuestro taller puede orientarte o cotizarte la revisión.'],
    ],
  },
}, {
  secondary: true, path: '/guias/vincular-control-remoto-rc', label: 'Guía: vincular el control', filterUrl: '/categorias/radios', action: 'Ver radios',
  products: ['flysky-fs-gt3b', 'flysky-fs-gt3c', 'flysky-fs-g7p-plus'], productsTitle: 'Radios de volante FlySky',
  content: {
    title: 'Cómo vincular un control RC', h1: 'Cómo vincular el control de un carro RC',
    description: 'Cómo vincular o emparejar el control de un carro RC con su receptor: FlySky y otros equipos de 2.4 GHz, qué hacer si no enlaza y qué control comprar.',
    intro: 'Vincular, emparejar o hacer «bind» es enseñarle al receptor del carro cuál es su control. Hace falta cuando cambias el control o el receptor, o si perdieron el enlace.',
    guide: 'Vinculación paso a paso',
    questions: [
      ['¿Cómo vinculo un control FlySky con el receptor?', 'En los equipos que usan conector de vinculación, apaga todo, colócalo en el puerto indicado del receptor y dale energía. Mantén presionado el botón BIND mientras enciendes el control. Cuando el LED del receptor quede fijo, apaga, retira el conector y prueba. El puerto y los pasos exactos cambian según el modelo: confírmalos en el manual.'],
      ['¿Por qué no se vincula mi control?', 'Lo más común es que el protocolo no coincida. En FlySky existen, por ejemplo, AFHDS, AFHDS 2A y ANT, y no son intercambiables. Revisa también la batería, el conector y la distancia: ni pegados ni a varios metros.'],
      ['¿Puedo usar otro control en mi carro?', 'Si el carro tiene receptor separado, puedes cambiar control y receptor juntos. Si el receptor viene integrado con el variador, como en muchos modelos pequeños, sólo sirve un control compatible con esa placa.'],
      ['Perdí el control de mi carro, ¿qué hago?', 'Busca el modelo del carro y del receptor. A veces se consigue el control original; si no, se instala un conjunto nuevo de radio y receptor. Mándanos fotos por WhatsApp y te decimos qué opción es viable.'],
      ['¿Qué hago después de vincularlo?', 'Con las ruedas en el aire, comprueba que la dirección y el acelerador vayan en el sentido correcto, centra el trim y configura el fail-safe para que el carro se detenga si pierde señal.'],
    ],
  },
}, {
  secondary: true, path: '/guias/como-funciona-un-carro-a-control-remoto', label: 'Guía: cómo funciona un RC', filterUrl: '/categorias/carros-4x4', action: 'Ver carros 4x4',
  products: ['volcano-16', 'flysky-fs-gt3c', 'hexfly-nimh-7s'], productsTitle: 'Carro, radio y batería',
  content: {
    title: 'Cómo funciona un carro RC', h1: 'Cómo funciona un carro a control remoto',
    description: 'Cómo funciona un carro a control remoto: emisora, receptor, variador, motor y servo explicados fácil, además de velocidad, alcance y duración de batería.',
    intro: 'Un carro a control remoto convierte lo que haces con las manos en una señal de radio, y esa señal en movimiento. Conocer sus partes te ayuda a comprar mejor y a encontrar fallas.',
    guide: 'Las partes y lo que hace cada una',
    questions: [
      ['¿Cómo funcionan los carros a control remoto?', 'El control envía una señal de radio al receptor del carro. El receptor da dos órdenes: al servo, que gira las ruedas, y al variador, que regula cuánta energía de la batería llega al motor.'],
      ['¿Qué motor usan los carros a control remoto?', 'Los eléctricos usan motor con escobillas (brushed), simple y económico, o sin escobillas (brushless), más eficiente y rápido. Los de combustión usan motor nitro o de gasolina.'],
      ['¿Qué es el ESC o variador?', 'Es el controlador electrónico de velocidad. Dosifica la energía del motor, permite frenar y retroceder, y en muchos casos corta cuando la batería LiPo está baja.'],
      ['¿Qué tan rápido corre un carro a control remoto?', 'Depende del tipo. Un crawler va casi a paso de persona porque busca fuerza. Un monster truck o un buggy corre mucho más, según motor, batería y relación de piñones. Desconfía de cifras sin indicar con qué batería se midieron.'],
      ['¿Cuánto dura la batería?', 'Varía con la capacidad, el terreno y la forma de manejar. Los mAh sirven para comparar: con el mismo carro, una batería de 5000 mAh dura bastante más que una de 3000 mAh.'],
      ['¿Hasta dónde llega el control?', 'Los equipos de hobby de 2.4 GHz suelen alcanzar más distancia de la que puedes ver bien el carro. Paredes, vehículos y una batería baja reducen el alcance.'],
      ['¿Se pueden mojar?', 'Sólo si el fabricante indica resistencia al agua, y aun así conviene secar y lubricar después. Si se mojó uno que no la tiene, quita la batería enseguida y déjalo secar antes de probar.'],
    ],
  },
}, {
  secondary: true, path: '/guias/aeromodelismo-ecuador', label: 'Guía: aeromodelismo', filterUrl: '/categorias/aviones', action: 'Ver aviones',
  products: ['hh-mini-vapor', 'night-vapor', 'ultra-stick', 'blade-mcx2'], productsTitle: 'Aviones y helicóptero del catálogo',
  content: {
    title: 'Aeromodelismo en Quito y Ecuador', h1: 'Aeromodelismo en Quito y Ecuador: cómo empezar',
    description: 'Aeromodelismo en Quito y Ecuador: qué es, cómo empezar, qué avión RC elegir, cómo influye la altura y dónde comprar y reparar tu modelo.',
    intro: 'El aeromodelismo es el hobby de construir y volar aeronaves a escala. Para empezar bien necesitas un modelo noble, un lugar seguro y alguien con experiencia que te acompañe en los primeros vuelos.',
    guide: 'Primeros pasos en aeromodelismo',
    questions: [
      ['¿Qué es el aeromodelismo?', 'Es diseñar, armar y volar aviones, planeadores o helicópteros a escala. Hay modelos de vuelo libre y modelos a radio control, que se pilotan desde tierra.'],
      ['¿Qué avión RC es mejor para principiantes?', 'Uno de ala alta, liviano, estable y de vuelo lento, mejor si es de espuma porque se repara fácil. Evita empezar por un jet, un ala delta o un acrobático, aunque sean más llamativos.'],
      ['¿Con cuántos canales empiezo?', 'Con tres o cuatro: motor, profundidad y dirección, más alerones en el cuarto. Practicar antes en un simulador ahorra golpes.'],
      ['¿Cómo influye la altura de Quito?', 'A unos 2.800 metros el aire es menos denso: el avión necesita más velocidad para sostenerse, más pista para despegar y una hélice adecuada. Un modelo pesado se nota mucho más que en la Costa.'],
      ['¿Dónde se puede volar?', 'En un espacio amplio, con permiso del dueño, lejos de personas, cables, vías y aeropuertos. Consulta antes las normas vigentes de la Dirección General de Aviación Civil. Un club local es la mejor opción para aprender.'],
      ['¿Hay clubes de aeromodelismo en Quito?', 'Pregúntanos en la tienda o por WhatsApp y te orientamos con lo que conocemos de la comunidad local.'],
      ['¿Dónde comprar y reparar aviones RC en Ecuador?', 'En Racing Hobbies tenemos aviones, baterías y cargadores, y un taller en Quito que atiende aviones y helicópteros RC. También enviamos a otras ciudades por Servientrega.'],
    ],
  },
}, {
  secondary: true, path: '/guias/envios-guayaquil-cuenca-ecuador', label: 'Envíos a todo Ecuador', filterUrl: '/catalogo', action: 'Ver catálogo',
  products: ['volcano-16', 'redcat-ascent-118', 'mt18', 'everest-gen7'], productsTitle: 'Carros para empezar a comparar',
  content: {
    title: 'Carros RC en Guayaquil y Cuenca', h1: 'Carros a control remoto en Guayaquil y Cuenca',
    description: 'Compra carros a control remoto desde Guayaquil, Cuenca, Ambato o cualquier ciudad de Ecuador. Enviamos desde nuestra tienda de Quito por Servientrega.',
    intro: 'Nuestra tienda está en Quito, y desde ahí enviamos carros, aviones, baterías y repuestos RC a todo el país por Servientrega. Así funciona un pedido si vives en otra ciudad.',
    guide: 'Cómo comprar desde otra ciudad',
    questions: [
      ['¿Dónde comprar carros a control remoto en Guayaquil?', 'Puedes comprarnos a distancia: eliges el modelo en el catálogo, confirmas disponibilidad por WhatsApp y lo enviamos por Servientrega desde nuestra tienda de Quito.'],
      ['¿Envían a Cuenca, Ambato, Loja o Manta?', 'Sí, enviamos a todo Ecuador. Danos tu ciudad y la dirección, y te confirmamos el costo antes de cerrar el pedido.'],
      ['¿Cuánto cuesta y cuánto tarda el envío?', 'Depende del peso, del tamaño de la caja y del destino. Te damos el costo y el tiempo estimado al cotizar, antes de que pagues.'],
      ['¿Cómo sé que elijo bien sin ver el carro?', 'Cuéntanos dónde lo vas a usar, quién lo va a manejar y tu presupuesto. Te ayudamos a comparar y puedes pedirnos fotos del producto.'],
      ['¿Puedo enviar mi carro a reparar desde otra ciudad?', 'Escríbenos primero con el modelo y un video de la falla. A veces basta con enviarte un repuesto; si conviene revisarlo en el taller, coordinamos el envío. No mandes baterías sin consultarnos.'],
    ],
  },
}, ...[...moreGuides, ...usageGuides].map(guide => ({ ...guide, secondary: true }))];

// Páginas índice. Reúnen en un solo lugar lo que antes sólo se alcanzaba por
// los enlaces al pie de cada listado.
export const hubs = {
  guias: {
    path: '/guias', label: 'Guías RC', title: 'Guías de radio control en español', h1: 'Guías RC: carros, aviones y baterías',
    description: 'Guías RC en español: qué carro a control remoto comprar, cómo repararlo, baterías LiPo, crawlers, drift, aviones y helicópteros. Desde Quito.',
    intro: 'Respuestas claras a las dudas que más escuchamos en la tienda y en el taller: cómo elegir, usar, cargar, mantener y reparar un modelo a control remoto.',
    guide: 'Todas las guías',
    topics: [
      { id: 'empezar', label: 'Para empezar', guides: ['que-carro-a-control-remoto-comprar', 'cuanto-cuesta-un-carro-a-control-remoto', 'tipos-de-carros-rc', 'escalas-rc', 'carros-a-control-remoto-para-ninos', 'regalos-control-remoto', 'como-funciona-un-carro-a-control-remoto', 'primeros-pasos-carro-rc', 'mejores-marcas-carros-rc', 'glosario-rc'] },
      { id: 'carros', label: 'Carros y camiones', guides: ['que-es-un-crawler-rc', 'carros-rc-rapidos', 'carros-drift-a-control-remoto', 'carros-a-control-remoto-a-gasolina', 'crawler-o-monster-truck', 'camiones-tamiya-1-14', 'pista-para-carros-rc', 'carros-rc-agua-lluvia-barro'] },
      { id: 'taller', label: 'Taller y baterías', guides: ['arreglar-carro-a-control-remoto', 'mantenimiento-carro-rc', 'cargar-bateria-lipo', 'lipo-o-nimh', 'bateria-para-carro-a-control-remoto', 'motor-brushed-o-brushless', 'vincular-control-remoto-rc', 'como-armar-un-carro-rc', 'pintar-carroceria-rc', 'repuestos-para-carros-a-control-remoto', 'cuanto-dura-la-bateria-de-un-carro-rc', 'que-radio-control-comprar'] },
      { id: 'aire', label: 'Aviones y helicópteros', guides: ['aeromodelismo-ecuador', 'primer-avion-a-control-remoto', 'avion-helicoptero-o-drone-rc', 'como-volar-un-avion-rc', 'como-volar-un-helicoptero-rc', 'camara-fpv-rc', 'radio-control-en-la-altura'] },
      { id: 'tienda', label: 'La tienda', guides: ['tienda-rc-modelismo-quito', 'envios-guayaquil-cuenca-ecuador'] },
    ],
  },
  marcas: {
    path: '/marcas', label: 'Marcas RC', title: 'Marcas de radio control en Ecuador', h1: 'Marcas RC en Ecuador',
    description: 'Marcas de radio control en Ecuador: Tamiya, Redcat, FMS, E-flite, SkyRC y FlySky. Conoce qué ofrece cada una y compara precios en Quito.',
    intro: 'Cada marca tiene su especialidad: camiones y kits, crawlers, aviones, cargadores o radios. Entra a la que te interesa para ver sus productos y precios.',
    guide: 'Marcas con más productos en el catálogo',
  },
};

// Cómo busca la gente cada tipo de producto. El nombre comercial («Volcano 16»)
// no dice qué es, así que el título de la ficha lo añade.
const kinds = {
  crawlers: 'crawler a control remoto', pista: 'auto RC de pista', monster: 'monster truck a control remoto',
  aviones: 'avión a control remoto', helis: 'helicóptero a control remoto', radios: 'radio para carros RC',
};
const productKinds = {
  excavadora: 'excavadora a control remoto', ridgerunner: 'buggy a control remoto', mt18: 'carro 4x4 a control remoto', 'grand-hauler': 'camión a control remoto',
  'fuel-tank-trailer': 'remolque RC', wendigo: 'kit crawler para armar',
};
export function productTitle(product) {
  const type = product.cat === 'louis' && product.code ? spec(product, 'Tipo') : '';
  // «Escala 1/10» y similares no caben en el título: basta la pieza y el código.
  if (type) return type[0].toUpperCase() + type.slice(1).replace(/, escala.*/, '') + ' Louis ' + product.code;
  const name = product.name + (product.code && !product.name.includes(product.code) ? ' ' + product.code : '');
  const kind = productKinds[product.id] || kinds[product.cat];
  if (product.id === 'excavadora') return 'Excavadora a control remoto Caterpillar 1/24';
  return kind ? `${name}: ${kind}` : name;
}
