/* TOUCHLINE — chismes de la liga: sucesos de los otros clubes para leer en Noticias (no piden decisión)
 *
 * Tono de patio de vecinos y de cine español de siempre: barbaridades, presidentes de pueblo y verbenas.
 * {c} club, {p} un jugador de ese club (nombre corto). g: 'M' o 'F' si solo vale en una partida.
 * Lo usa js/news.js (chisme): como mucho uno por semana.
 */
(function () {
  'use strict';
  window.TL_CHISMES = [
    { cat: 'club', t: 'El presidente de {c} promete pasear en calzoncillos por la plaza mayor si bajan', b: 'Lo dijo en la radio local, pasadas las doce de la noche y con voz de haber cenado fuerte. El ayuntamiento ya ha pedido que, por favor, lo piense.' },
    { cat: 'sucesos', t: '{p} ({c}), encerrado en un ascensor con su exsuegra', b: 'Cuarenta minutos. Los bomberos dicen que nunca habían visto a nadie tan contento de verlos.' },
    { cat: 'sucesos', t: 'Roban la estatua del fundador de {c}', b: 'Aparece al día siguiente en la rotonda del pueblo de al lado, con peluca rubia y un sujetador de leopardo. Nadie ha reivindicado la obra.' },
    { cat: 'ocio', t: 'El masajista de {c} y la concejala de festejos, «muy amigos»', b: 'Les vieron salir juntos de un hotel de carretera a las siete de la mañana. Ella asegura que habían ido a por churros. A cuarenta kilómetros.' },
    { cat: 'redes', t: '{p} ({c}) se tatúa el escudo… del rival', b: 'El tatuador era del otro equipo. Se dio cuenta al quitarse el plástico. Ya ha pedido cita para convertirlo en un dragón.' },
    { cat: 'club', t: 'Huelga de hambre del utillero de {c}', b: 'Exige que le devuelvan la tortilla de patatas que le requisó el nutricionista. La plantilla, en solidaridad, esconde chorizo en las espinilleras.' },
    { cat: 'aficion', t: 'La peña de {c} fleta un autobús a un partido fuera… y se equivoca de ciudad', b: 'Acaban en una boda en Badajoz. Se quedaron tres días y uno volvió casado.' },
    { cat: 'club', t: 'El presidente de {c} ficha a su sobrino de director deportivo', b: 'El chaval tiene diecinueve años, un videojuego de fútbol muy bien llevado y una corbata prestada.' },
    { cat: 'sucesos', t: 'Un jabalí invade el entrenamiento de {c}', b: 'Le dio un repaso al lateral izquierdo. El entrenador dice que el jabalí defendió mejor y que le haría ficha.' },
    { cat: 'vestuario', t: '{p} ({c}) juega con los calzoncillos de la suerte desde 2019', g: 'M', b: 'Sin lavar. Sus compañeros lo sospechaban; el olfato no engaña. Él dice que por eso no le marcan de cerca.' },
    { cat: 'vestuario', t: '{p} ({c}) juega con las medias de la suerte desde 2019', g: 'F', b: 'Sin lavar. Sus compañeras lo sospechaban; el olfato no engaña. Ella dice que por eso no la marcan de cerca.' },
    { cat: 'ocio', t: 'El presidente de {c}, cantando rancheras con el árbitro del domingo', b: 'En un karaoke de Torremolinos, abrazados y a las cuatro de la mañana. Ambos dicen que fue casualidad. El karaoke ha enmarcado la foto.' },
    { cat: 'club', t: 'El médico de {c} recomienda «una copita de anís» antes de jugar', b: 'El colegio de médicos le ha abierto expediente. La plantilla, en cambio, nunca había estado tan a gusto en el calentamiento.' },
    { cat: 'aficion', t: 'La mascota de {c} pierde la cabeza en el descanso', b: 'Literalmente: rodó hasta el banquillo rival. Dentro iba el hermano del presidente, que no quería que se supiera.' },
    { cat: 'vestuario', t: '{p} ({c}) llega al entrenamiento en pijama', b: 'Asegura que se le pegaron las sábanas «y el pijama». Multa de 3.000 euros y un apodo para toda la vida.' },
    { cat: 'aficion', t: 'Un vecino de {c} monta un palco en su tejado', b: 'Sillas de playa, nevera, sombrilla y un primo que cobra la entrada. Tiene lista de espera.' },
    { cat: 'club', t: 'El presidente de {c} amenaza con poner a su suegra de lateral', b: '«Corre más que algunos y no cobra», declaró. La suegra ya ha pedido ficha y dorsal.' },
    { cat: 'vestuario', t: 'Concurso de eructos en el vestuario de {c}', b: 'El ganador pasó de 109 decibelios. Del segundo, mejor no hablar: no fue exactamente un eructo.' },
    { cat: 'club', t: 'El técnico de {c} da la charla táctica con un chorizo de Cantimpalos', b: 'Lo usó de puntero en la pizarra. Al acabar, se lo comió delante de todos. La plantilla no sabe si era un mensaje.' },
    { cat: 'aficion', t: 'Un socio de {c} lleva cuarenta años sin ver un gol en directo', b: 'Siempre está en el bar en el momento del gol. El club le ha regalado una pantalla en la barra y un bocadillo de por vida.' },
    { cat: 'club', t: 'El presidente de {c} quiere cambiar el césped por moqueta', b: '«Para ahorrar en riego.» Los jugadores amenazan con salir en zapatillas de andar por casa.' },
    { cat: 'sucesos', t: 'El autobús de {c} se equivoca de estadio', b: 'Calentaron veinte minutos en un campo de fútbol siete mientras un equipo de alevines les miraba sin entender nada.' },
    { cat: 'sucesos', t: '{p} ({c}) pide el cambio por un retortijón', b: 'Cruzó el campo a la carrera con la mano donde la espalda pierde su nombre. Llegó. Por poco. La grada le despidió en pie.' },
    { cat: 'redes', t: 'El calendario solidario de {c}, agotado en dos horas', g: 'M', b: 'Toda la plantilla en cueros, tapados solo con balones. El de diciembre usa una pelota de tenis y está levantando pasiones.' },
    { cat: 'redes', t: 'El calendario solidario de {c}, agotado en dos horas', g: 'F', b: 'Toda la plantilla posa con un balón y poco más. La de diciembre sale con el presidente disfrazado de Papá Noel, y es él quien da miedo.' },
    { cat: 'ocio', t: '{p} ({c}) se queda dormido en la barrera de una falta', b: 'Le despertó el balón. En la cara. Dice que estaba «visualizando».' },
    { cat: 'club', t: 'El presidente de {c} contrata a un cura para bendecir las porterías', b: 'Agua bendita en los dos palos y en el larguero. En el primer partido, tres goles en contra. El cura dice que fue en la portería sin bendecir.' },
    { cat: 'sucesos', t: 'Una vaca se cuela en el estadio de {c}', b: 'Entró por la puerta 7, se comió media banda y se tumbó en el círculo central. Nadie se atrevió a sacarla. Jugaron alrededor.' },
    { cat: 'vestuario', t: 'Guerra de bromas en {c}: alguien llenó de purpurina el secador', b: 'El capitán salió de la ducha brillando como una bola de discoteca. Lleva tres días brillando.' },
    { cat: 'ocio', t: 'El presidente de {c}, pillado en la feria con un sombrero de cordobés y sin pantalones', b: 'Asegura que se los llevó el toro mecánico de la caseta. El dueño del toro lo niega todo.' }
  ];
})();
