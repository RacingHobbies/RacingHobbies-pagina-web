// Contenido editorial de las páginas de categoría, colección y marca.
//
// Las preguntas salen de búsquedas reales (Search Console, autocompletado y
// «Otras preguntas de los usuarios» de Google en Ecuador). Las respuestas sólo
// pueden usar datos del catálogo o conocimiento general de radiocontrol: no
// inventan existencias, plazos, garantías ni prestaciones de un modelo.
// `{desde}`, `{hasta}` y `{modelos}` se calculan con el inventario publicado,
// así que los precios nunca quedan desfasados respecto a js/data.js.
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
    ],
  },
  helis: {
    title: 'Helicópteros a control remoto', h1: 'Helicópteros a control remoto en Ecuador',
    description: 'Helicópteros a control remoto Blade en Ecuador, listos para volar. Compara precio, tipo de rotor y uso en interiores. Asesoría y tienda en Quito.',
    intro: 'Consulta helicópteros RC, escalas y configuraciones del catálogo. Revisa los componentes incluidos y pide asesoría para elegir un modelo acorde con tu experiencia.',
    guide: 'Cómo elegir un helicóptero a control remoto',
    questions: [
      ['¿Cuánto cuesta un helicóptero a control remoto?', 'El precio de los helicópteros RC disponibles en nuestro catálogo empieza en {desde}. Si el modelo que buscas aparece agotado, consúltanos por reposición o alternativas.'],
      ['¿Qué helicóptero RC es más fácil para aprender?', 'Los de rotor coaxial, con dos rotores que giran en sentido contrario, son los más estables para empezar en interiores. Los de un solo rotor principal son más ágiles y piden más práctica.'],
      ['¿Se puede volar un helicóptero RC en casa?', 'Un modelo pequeño para interiores sí, en un espacio despejado, sin corrientes de aire y lejos de personas y mascotas. Los modelos más grandes necesitan un lugar abierto.'],
      ['¿Reparan helicópteros a control remoto?', 'Sí. Nuestro servicio técnico en Quito atiende autos, aviones y helicópteros RC. Escríbenos por WhatsApp con el modelo y una foto o video de la falla.'],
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
    title: 'Repuestos RC Monomarca Louis', h1: 'Repuestos y modelos Monomarca Louis en Ecuador',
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

// Colecciones que cruzan categorías. Sólo existen si agrupan inventario real.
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
}];
