// La guía del informe de CIE-1681, pasada al esquema: fixture de los tests y ejemplo del contrato.
export const EJEMPLO = {
  tipo: "museo",
  titulo: "Museo Nacional de Antropología: visita guiada",
  ciudad: "Ciudad de México",
  fecha: "2026-12-03",
  practicos: [
    "Abre de martes a domingo, de 9:00 a 18:00, y cierra los lunes. La entrada general cuesta 210 pesos (prensa, 24-11-2026; la web oficial del museo no se pudo abrir).",
    "El museo tiene 23 salas. Esta ruta solo para en lo que merece la pena: los grandes monolitos, Teotihuacán, la sala Mexica, Oaxaca, el Golfo y la sala Maya.",
    "La ruta sigue el orden de las salas de la planta baja, que es la de arqueología. Pide el plano en la taquilla, porque no he podido comprobar el plano oficial.",
    "Si tienes que ir con prisa, haz solo el Tláloc, el paraguas, Teotihuacán, la sala Mexica y la sala Maya. Son unos 70 minutos.",
  ],
  avisos: [
    {
      texto:
        "La exposición del Códice Azcatitlan abrió el 17 de septiembre de 2026. La prensa y musa.guide dicen que cierra el 6 de diciembre, y el boletín del INAH de julio decía que el 31.",
      fecha: "2026-11-24",
      fuente:
        "https://www.musa.guide/en/discover/mexico-city/exhibitions/museo-nacional-de-antropologia/el-codice-de-azcatitlan",
    },
  ],
  tramos: [
    {
      numero: 0,
      titulo: "Tláloc de la entrada y el paraguas del patio",
      lugar: "Fuera y en el vestíbulo",
      minutos: 10,
      corta: true,
      apartados: [
        {
          titulo: "El Tláloc de Reforma",
          texto: [
            "Es el monolito de 7 m que hay junto a la avenida, antes de entrar. Lo trajeron de una cañada cerca de Coatlinchán, en el Estado de México, el 16 de abril de 1964, pocos meses antes de que se inaugurara el museo.",
          ],
          mirar: ["Es un bloque enorme y sin terminar. Se nota que se quedó a medio tallar."],
          curiosidades: [
            "El día del traslado \"llovió copiosamente\", y los periódicos dijeron que era Tláloc mandando agua. Además, no está claro que sea Tláloc. Hay quien lo identificó como Chalchiuhtlicue, la diosa del agua, y Eduardo Matos Moctezuma dice que el monolito no permite dar una opinión definitiva (Arqueología Mexicana).",
          ],
        },
        {
          titulo: "El edificio",
          texto: [
            "Es obra de Pedro Ramírez Vázquez, con Rafael Mijares y Jorge Campuzano. Se construyó en 19 meses y se inauguró el 17 de septiembre de 1964.",
          ],
          mirar: [
            "El \"paraguas\" del patio. Es una cubierta de 84 × 54 m apoyada en una sola columna, que tiene relieves de Chávez Morado.",
          ],
          curiosidades: ["El museo guarda unas 600.000 piezas y en 2024 recibió 3,7 millones de visitantes."],
        },
      ],
    },
    {
      numero: 1,
      titulo: "Exposición temporal: Códice Azcatitlan",
      lugar: "Sala de exposiciones temporales",
      minutos: 15,
      contexto: [
        "Vela al principio, porque cierra en pocos días. El Códice Azcatitlan es un manuscrito mexica de finales del siglo XVI que cuenta la peregrinación desde Aztlan, la fundación de Tenochtitlan, la dinastía de sus gobernantes, la llegada de los españoles y la evangelización. Mezcla el sistema pictográfico prehispánico con el europeo.",
      ],
      apartados: [
        {
          mirar: [
            "El original. Se expone abierto en una vitrina con luz controlada y lo ha prestado la Biblioteca Nacional de Francia. Al lado hay facsímiles de los códices Mendoza y Boturini, y unas 25 piezas sobre cómo se hacía el papel y se pintaba.",
          ],
          curiosidades: [
            "Es la primera vez que vuelve a México desde que salió del país en 1840. Es un intercambio: mientras el Azcatitlan está aquí, el Códice Boturini se expone en París.",
          ],
        },
      ],
    },
    {
      numero: 2,
      titulo: "Preclásico en el Altiplano",
      lugar: "Sala 3",
      minutos: 5,
      contexto: [
        "Son las primeras aldeas y la primera cerámica del Valle de México, siglos antes de Teotihuacán. Es una parada de paso.",
      ],
      apartados: [
        {
          mirar: [
            "\"El Acróbata\", una figura de Tlatilco (Estado de México) que salió del Entierro 154. Es del Preclásico Medio.",
          ],
          curiosidades: [
            "Las salas 1 y 2 (Introducción y Poblamiento de América) se pueden saltar. Si las cruzas, la sala 1 tiene una reproducción del esqueleto de Lucy.",
          ],
        },
      ],
    },
    {
      numero: 3,
      titulo: "Teotihuacán",
      lugar: "Sala 4",
      minutos: 12,
      corta: true,
      contexto: [
        "Teotihuacán fue la gran ciudad del Altiplano. Se construyó desde finales del Preclásico, entre 100 y 200 a. C., hasta hacia el 650 d. C. Es varios siglos anterior a los mexicas.",
      ],
      apartados: [
        {
          mirar: [
            "La reproducción a escala real de la fachada del Templo de la Serpiente Emplumada, de hacia 150-200 d. C. Fíjate en que las cabezas de la serpiente emplumada se alternan con las de Tláloc.",
            "El disco de Mictlantecuhtli (el señor de los muertos), el monolito de Chalchiuhtlicue y la reproducción de los murales de Tepantitla.",
          ],
          curiosidades: [
            "En los cimientos de ese templo se encontraron más de doscientas personas sacrificadas como ofrenda de fundación. En 2003 apareció al pie del edificio la entrada de un túnel que pasa por debajo y lleva a varias cámaras con ofrendas.",
          ],
        },
      ],
    },
    {
      numero: 4,
      titulo: "Toltecas y Epiclásico",
      lugar: "Sala 5",
      minutos: 7,
      contexto: [
        "Es lo que vino tras la caída de Teotihuacán. La protagonista es Tula, en Hidalgo, una ciudad del Posclásico Temprano (900-1200 d. C.).",
      ],
      apartados: [
        {
          mirar: [
            "El atlante tolteca. En Tula hay cuatro, de unos 4,5 m, sobre la Pirámide B. Representan a Quetzalcóatl como Estrella de la Mañana vestido de guerrero, con un pectoral de mariposa y un átlatl (el lanzadardos).",
            "El chac mool, la coraza de cuentas de concha del Palacio Quemado de Tula y la reproducción de las pinturas de Cacaxtla.",
          ],
          curiosidades: [
            "Busca el pectoral de mariposa en el pecho del atlante. Es el detalle que lo identifica como guerrero.",
          ],
        },
      ],
    },
    {
      numero: 5,
      titulo: "Mexica",
      lugar: "Sala 6",
      minutos: 25,
      corta: true,
      contexto: [
        "La parada principal. Es el Posclásico Tardío (1250-1521). Aquí están las piezas que salieron del subsuelo del Zócalo.",
      ],
      apartados: [
        {
          titulo: "Piedra del Sol",
          texto: [
            "Pesa 24,5 toneladas y mide 3,6 m de diámetro. Apareció por casualidad el 17 de diciembre de 1790 en el costado sur de la Plaza Mayor, cuando se estaba nivelando el suelo para empedrarla.",
          ],
          mirar: [
            "El centro. Es el glifo 4 Movimiento (nahui ollin), el nombre del Quinto Sol, la era en la que creían vivir los mexicas.",
          ],
          curiosidades: [
            "Casi todo el mundo la llama \"calendario azteca\", pero es un disco solar con elementos del registro del tiempo, no un calendario de uso diario. Después de encontrarla la empotraron de pie en la torre poniente de la Catedral, y allí estuvo casi cien años. En 1885 pasó al antiguo Museo Nacional y en 1964 llegó aquí.",
          ],
        },
        {
          titulo: "Coatlicue",
          texto: [
            "Mide 2,52 m y apareció el 13 de agosto de 1790, cuatro meses antes que la Piedra del Sol, en la misma obra.",
          ],
          mirar: [
            "La falda de serpientes, que es lo que significa su nombre (\"la de la falda de serpientes\"), y cómo se inclina hacia delante. Debajo de la base está tallado Tlaltecuhtli, el señor de la tierra, aunque estando de pie nunca se iba a ver.",
          ],
          curiosidades: [
            "La llevaron a la Universidad, pero el clero mandó enterrarla en el patio porque la gente le rendía culto. En 1803 la desenterraron para que Alexander von Humboldt la dibujara, y la volvieron a enterrar. En 1823 la sacaron otra vez para que William Bullock hiciera un molde, y ya no volvió bajo tierra.",
          ],
        },
        {
          titulo: "Otras piezas de la sala",
          mirar: [
            "La Piedra de Tízoc.",
            "El cuauhxicalli en forma de felino, un recipiente ceremonial.",
            "La vasija de obsidiana en forma de mono.",
            "La reproducción del Penacho de Moctezuma. Se hizo en 1940, y el original está desde 1928 en el Weltmuseum de Viena. Lleva plumas de cola de quetzal de unos 55 cm, además de plumas de cotinga azul y de espátula rosada, y pequeños adornos de oro.",
          ],
          curiosidades: ["La vasija del mono fue una de las piezas del \"robo del siglo\". Lo cuento en la sala Maya."],
        },
      ],
    },
    {
      numero: 6,
      titulo: "Oaxaca",
      lugar: "Sala 7",
      minutos: 8,
      contexto: [
        "Aquí están los zapotecas de Monte Albán, desde hacia el 500 a. C., y los mixtecos, en el Posclásico (850-1521). Los mixtecos fueron los grandes orfebres y pintores de códices.",
      ],
      apartados: [
        {
          mirar: [
            "La máscara-pectoral del Dios Murciélago, en jade.",
            "Las reproducciones de las tumbas 104 y 7 de Monte Albán, y los facsímiles de cuatro códices mixtecos (Selden, Vindobonensis, Nuttall y Colombino).",
          ],
          curiosidades: ["El Dios Murciélago también se lo llevaron en el robo de 1985, y volvió en 1989."],
        },
      ],
    },
    {
      numero: 7,
      titulo: "Costa del Golfo, los olmecas",
      lugar: "Sala 8",
      minutos: 10,
      contexto: [
        "Los olmecas son la primera gran cultura de Mesoamérica. Después de ellos vienen El Tajín y los huastecos.",
      ],
      apartados: [
        {
          mirar: [
            "Las dos cabezas colosales de San Lorenzo. La Cabeza 2 mide 2,69 m y pesa unas 20 toneladas. La Cabeza 6 mide 1,67 m y pesa entre 8 y 10 toneladas.",
            "La Ofrenda 4 de La Venta, la Estatuilla de Tuxtla, la máscara sonriente de Remojadas y la reproducción del relieve del juego de pelota de El Tajín.",
          ],
          curiosidades: [
            "Son de basalto de la Sierra de los Tuxtlas, en Veracruz, y los bloques se movieron más de 150 km. Probablemente son retratos de gobernantes. Lo que llevan en la cabeza podría ser un casco de guerra o del juego de pelota, pero la idea de que fueran jugadores ya no tiene mucho apoyo.",
          ],
        },
      ],
    },
    {
      numero: 8,
      titulo: "Maya",
      lugar: "Sala 9",
      minutos: 15,
      corta: true,
      contexto: [
        "Recorre los mayas del Clásico, con Palenque, Yaxchilán y Calakmul, y del Posclásico, con Chichén Itzá.",
      ],
      apartados: [
        {
          mirar: [
            "La reproducción de la tumba de K'inich Janaab' Pakal, el rey de Palenque, con su ajuar y la máscara funeraria. La máscara tiene más de 340 teselas de jade en al menos seis tonos de verde, y los ojos son de concha y obsidiana. Alberto Ruz Lhuillier encontró la tumba en 1952 dentro del Templo de las Inscripciones tras dos años de exploración.",
            "El Dintel 26 de Yaxchilán, la Estela 51 de Calakmul, las figurillas de la isla de Jaina (que muestran quién era quién en la sociedad maya) y el chac mool de Chichén Itzá.",
          ],
          curiosidades: [
            "El \"robo del siglo\": la madrugada del 25 de diciembre de 1985, entre la 1 y las 4, dos estudiantes de Veterinaria de la UNAM de 21 años, Carlos Perches y Ramón Sardina, entraron por los conductos del aire acondicionado mientras los vigilantes celebraban la Navidad. Se llevaron 124 piezas de las salas Maya, Mixteca y Mexica, y la prensa cuenta entre ellas la máscara de Pakal.",
            "Las piezas estuvieron tres años y medio en un clóset de la casa de los padres de Perches, en Ciudad Satélite. El 10 de junio de 1989 la policía recuperó 111, y cuatro no han aparecido nunca. García Márquez fue a la ceremonia de devolución porque pensaba escribir una novela, y la historia acabó en la película \"Museo\" (Alonso Ruizpalacios).",
          ],
        },
      ],
    },
  ],
  ampliacion: [
    {
      titulo: "Si sobra tiempo: Occidente, Norte y la planta alta",
      minutosMin: 15,
      minutosMax: 30,
      apartados: [
        {
          titulo: "Sala 10, Occidente",
          texto: [
            "Tumbas de tiro de Colima, Nayarit y Jalisco, con pozos de 2 a 16 m de profundidad, y el trono de coyote de Ihuatzio.",
          ],
        },
        {
          titulo: "Sala 11, Norte",
          texto: [
            "Paquimé, que tuvo su apogeo hacia 1100-1400, y los textiles de la Cueva de la Candelaria, la colección textil prehispánica más importante del norte.",
          ],
        },
        {
          titulo: "Planta alta, etnografía",
          texto: [
            "Son 11 salas con unos 6.000 objetos de los pueblos indígenas de hoy. Si solo ves una, que sea la del Gran Nayar (coras y huicholes) o la de las máscaras purépechas.",
          ],
        },
      ],
    },
  ],
  sinComprobar: [
    "La web oficial del museo (mna.inah.gob.mx) dio error dos veces. Por eso el horario y el precio vienen de la prensa del 24-11-2026, y el plano y el orden físico de las salas no están comprobados (la numeración es la de Wikipedia).",
    "Si la exposición del Museo Nacional de Tokio (\"Japón milenario\", anunciada para noviembre de 2026) ya está abierta. No encontré ninguna noticia de su inauguración.",
    "Si la exposición del Códice Azcatitlan va incluida en la entrada o es gratis. Las fuentes se contradicen.",
    "El peso del Tláloc. La prensa habla de unas 168 toneladas, pero no lo pude comprobar en una fuente abierta.",
    "Si el atlante que se expone es original o una réplica, y la altura del de la sala.",
  ],
  fuentes: [
    {
      descripcion: "Prensa: horario, precio y exposiciones. Maya Comunicación, \"Los nahuas, exposición en el Museo de Antropología\", 24-11-2026",
      url: "https://mayacomunicacion.com.mx/los-nahuas-museo-de-antropologia/",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Organismo oficial: Códice Azcatitlan (boletín del INAH)",
      url: "https://inah.gob.mx/boletines/en-el-marco-de-los-200-anos-de-relaciones-mexico-francia-inauguran-exposicion-sobre-el-codice-azcatitlan",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Guía cultural: Códice Azcatitlan (fechas y contenido), musa.guide",
      url: "https://www.musa.guide/en/discover/mexico-city/exhibitions/museo-nacional-de-antropologia/el-codice-de-azcatitlan",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Revista especializada: el Tláloc, Arqueología Mexicana",
      url: "https://arqueologiamexicana.mx/mexico-antiguo/es-tlaloc-la-escultura-que-esta-en-el-museo-nacional-de-antropologia-en-chapultepec",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Prensa: Piedra del Sol (datos del INAH), El Informador",
      url: "https://www.informador.mx/Cultura/El-INAH-celebra-224-anos-del-descubrimiento-de-la-Piedra-de-Sol-20141216-0052.html",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Prensa: el robo de 1985, La Nación",
      url: "https://www.lanacion.com.ar/lifestyle/el-robo-del-siglo-en-mexico-como-dos-estudiantes-hurtaron-124-piezas-del-museo-nacional-de-nid25092024/",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Wikipedia: el museo, sus salas y sus piezas",
      url: "https://es.wikipedia.org/wiki/Museo_Nacional_de_Antropolog%C3%ADa_(M%C3%A9xico)",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Wikipedia (en inglés): el museo, sus salas y sus piezas",
      url: "https://en.wikipedia.org/wiki/National_Museum_of_Anthropology_(Mexico)",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Wikipedia: Coatlicue",
      url: "https://en.wikipedia.org/wiki/Coatlicue_statue",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Wikipedia: Penacho de Moctezuma",
      url: "https://en.wikipedia.org/wiki/Moctezuma%27s_headdress",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Wikipedia: cabezas olmecas",
      url: "https://en.wikipedia.org/wiki/Olmec_colossal_heads",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Wikipedia: máscara de Pakal",
      url: "https://es.wikipedia.org/wiki/M%C3%A1scara_de_Pakal",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Wikipedia: Templo de la Serpiente Emplumada",
      url: "https://es.wikipedia.org/wiki/Templo_de_la_Serpiente_Emplumada",
      consultada: "2026-12-03",
    },
    {
      descripcion: "Wikipedia: Atlantes de Tula",
      url: "https://es.wikipedia.org/wiki/Atlantes_de_Tula",
      consultada: "2026-12-03",
    },
  ],
};
