export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

export const MAX_CARTA_LENGTH = 500;

type PlantillaRespuesta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},

¡Qué alegría tan grande me dio recibir tu carta desde ${ciudad}! Aquí en el Polo Norte la nieve brilla bajo las luces del taller y los elfos celebraron con chocolate caliente en cuanto leímos tus palabras.

Muchas gracias por tomarte el tiempo de escribirme. Rodolfo ya está puliendo su nariz roja para iluminar el camino y el trineo está casi listo para emprender el vuelo hacia ${ciudad} en Nochebuena.

Sigue compartiendo tu amabilidad con quienes te rodean.

Con mucho cariño navideño,
Diego Claus`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre} de ${ciudad},

Tu carta llegó volando hasta mi escritorio entre copos de nieve y villancicos. Te agradezco de corazón por tus hermosas palabras y por mantener viva la magia de la Navidad.

Los elfos del taller ya anotaron tu nombre en nuestra lista especial y me pidieron que te mande un abrazo enorme. Mientras tanto, Rodolfo practica sus mejores giros en el cielo estrellado para guiar nuestro trineo sin perderse rumbo a ${ciudad}.

Nunca dejes de soñar en grande.

Tu amigo del Polo Norte,
Diego Claus`,

  ({ nombre, ciudad }) =>
    `¡Ho, ho, ho! Hola, ${nombre}:

Gracias por enviarme tu carta desde ${ciudad}. Cada mensaje que recibo llena de calor nuestro hogar aquí en el Polo Norte, incluso en las noches más frías de diciembre.

Esta mañana compartí tu carta con los elfos mientras preparábamos los últimos detalles del taller, y hasta Rodolfo asomó la cabeza por la ventana para escuchar. Prometo pasar con el trineo sobre los cielos de ${ciudad} dejando los mejores deseos para ti y tu familia.

¡Feliz Navidad y un abrazo gigante!
Diego Claus`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},

¡Mil gracias por escribirme desde ${ciudad}! Los elfos carteros me entregaron tu sobre con una sonrisa enorme, y me encantó leer todo lo que me contaste.

En el establo, Rodolfo y los demás renos ya están llenos de energía, listos para tirar del trineo por todo el mundo. Cuando crucemos el cielo de ${ciudad}, recuerda mirar las estrellas: ahí estará brillando la magia que compartimos esta Navidad.

Cuídate mucho y sigue siendo tan especial.

Con todo mi afecto,
Diego Claus`,

  ({ nombre, ciudad }) =>
    `Hola, ${nombre} hasta ${ciudad},

Recibí tu carta justo cuando terminábamos de revisar los mapas de ruta en el Polo Norte, y quiero agradecerte muchísimo por haberme escrito.

Los elfos están trabajando con música navideña y galletas de jengibre para que todo salga perfecto, mientras yo reviso que el trineo esté impecable y que Rodolfo tenga su bufanda lista para el viaje hacia ${ciudad}. Cartas como la tuya hacen que esta época sea verdaderamente inolvidable.

¡Que la alegría de la Navidad ilumine tu hogar!
Diego Claus`,
];

function seleccionarIndicePlantilla({ nombre, ciudad, carta }: CartaInput): number {
  const semilla = `${nombre}|${ciudad}|${carta}`;
  let hash = 0;
  for (let i = 0; i < semilla.length; i += 1) {
    hash = (hash * 31 + semilla.charCodeAt(i)) >>> 0;
  }
  return hash % PLANTILLAS_SANTA.length;
}

/**
 * Genera la carta de respuesta de Santa a partir de los datos del remitente.
 *
 * Nota de arquitectura: esta función encapsula la generación de la respuesta
 * para poder reemplazarse en el futuro por una llamada a un modelo de IA
 * sin modificar los endpoints ni la interfaz de usuario.
 */
export function generarRespuesta(datos: CartaInput): string {
  const indice = seleccionarIndicePlantilla(datos);
  const plantilla = PLANTILLAS_SANTA[indice];
  return plantilla(datos);
}
