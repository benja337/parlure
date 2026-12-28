// Contenido del curso. Escrito para este proyecto; el francés debe pasar por revisión de una persona de Quebec antes de la versión final.
'use strict';
// Ficha del curso: lo primero que se cambia para hacer otro programa (ver COMO_CREAR_OTRO_CURSO.md)
const CURSO = {
  id: 'parlure', // nombre del guardado: cada curso necesita uno distinto
  puerto: 8790, // cada curso necesita uno distinto
  nombre: 'Parlure', lema: 'El francés de acá', saludo: 'Salut, Camila!',
  animo: ['Je me sens chez nous.', 'Lâche pas la patate!', 'Ça va bien aller!', 'Tranquillement, pas vite.', 'On est bien ici.'], exacto: ['Exact!', 'C’est ça!', 'En plein ça!', 'Parfait!'], // la frase que se llena de tinta y las que resuenan al acertar
  lang: 'fr', region: 'fr-CA', // idioma que se aprende y su variante preferida para la voz
  avisoVoz: { otra: 'Estás oyendo una voz de Francia. Toca para poner la de Canadá.', nada: 'Este aparato no tiene voz francesa. Toca para poner la de Canadá.' },
  tildes: ['é', 'è', 'ê', 'à', 'ç', 'ù', 'î', 'ô', 'œ'],
};
// q = quién habla: 'o' la otra persona, 's' Camila. p = pista en español para responder. alt = otras respuestas buenas.
const SITS = [
  { id: 'cafe', t: 'Au café', es: 'Pedir en un café', puedo: 'Puedo pedir, pagar y despedirme en un café.', ic: 'cafe',
    preg: ['¿Qué pasa con el pedido?', ['Se lo lleva', 'Lo toma en el local', 'Lo cambia por un té']],
    l: [
      { q: 'o', fr: "Bonjour! Qu'est-ce que je peux vous servir?", es: '¡Hola! ¿Qué le sirvo?' },
      { q: 's', fr: "Bonjour! Je vais prendre un café au lait, s'il vous plaît.", es: '¡Hola! Voy a querer un café con leche, por favor.', p: 'Saluda y pide un café con leche.', alt: ["Bonjour! Je voudrais un café au lait, s'il vous plaît.", "Bonjour! Je prendrais un café au lait, s'il vous plaît."], n: '«Je vais prendre…» suena más natural que «je veux», que puede sonar brusco.' },
      { q: 'o', fr: "C'est pour ici ou pour emporter?", es: '¿Es para servirse aquí o para llevar?' },
      { q: 's', fr: 'Pour emporter. Est-ce que vous avez des muffins aux bleuets?', es: 'Para llevar. ¿Tienen muffins de arándanos?', p: 'Para llevar. Pregunta si tienen muffins de arándanos.', alt: ['Pour emporter. Avez-vous des muffins aux bleuets?'], n: 'En Quebec el arándano es «bleuet». En Francia dicen «myrtille».' },
      { q: 'o', fr: 'Oui, il en reste deux. Voulez-vous autre chose?', es: 'Sí, quedan dos. ¿Quiere algo más?' },
      { q: 's', fr: 'Non merci, ça va être tout.', es: 'No, gracias, eso sería todo.', p: 'Di que no, que eso es todo.', alt: ["Non merci, c'est tout.", 'Non merci, ce sera tout.'], n: '«Ça va être tout» es la forma típica de cerrar un pedido.' },
      { q: 'o', fr: 'Parfait. Vous payez par carte?', es: 'Perfecto. ¿Paga con tarjeta?' },
      { q: 's', fr: 'Oui, par carte. Merci, bonne journée!', es: 'Sí, con tarjeta. Gracias, ¡que tenga buen día!', p: 'Con tarjeta. Agradece y desea un buen día.', alt: ['Oui, par carte. Merci et bonne journée!'] },
      { q: 'o', fr: 'Bienvenue! Bonne journée à vous aussi!', es: '¡De nada! ¡Buen día para usted también!', n: 'Oirás «bienvenue» como «de nada», pero la Office lo desaconseja: calca «you\'re welcome». Tú responde «je vous en prie» o «de rien».' },
    ] },
  { id: 'voisins', t: 'Les voisins', es: 'Conversar con una vecina', puedo: 'Puedo conversar del clima y presentarme a mis vecinos.', ic: 'voisins',
    preg: ['¿Qué anuncian para mañana?', ['Una tormenta de nieve', 'Lluvia', 'Mucho calor']],
    l: [
      { q: 'o', fr: 'Allô! Il fait frette, hein?', es: '¡Hola! Está helado, ¿no?', n: '«Frette» es más fuerte y más familiar que «froid». «Allô» también se usa para saludar en persona.' },
      { q: 's', fr: 'Mets-en! Je suis pas encore habituée.', es: '¡Ni que lo digas! Todavía no me acostumbro.', p: 'Dale toda la razón y di que todavía no te acostumbras.', alt: ['Mets-en! Je ne suis pas encore habituée.', 'Oui, vraiment! Je ne suis pas encore habituée.'], n: '«Mets-en!» = «¡ni que lo digas!». Al hablar casi siempre cae el «ne»; al escribir se pone: «je ne suis pas».' },
      { q: 'o', fr: "Tu viens d'où?", es: '¿De dónde eres?' },
      { q: 's', fr: "Je viens du Chili. Et toi, tu viens d'ici?", es: 'Soy de Chile. ¿Y tú, eres de acá?', p: 'Eres de Chile. Pregúntale si es de acá.', alt: ["Je viens du Chili. Et toi, est-ce que tu viens d'ici?", "Je viens du Chili. Et toi, es-tu d'ici?", "Je viens du Chili. Et toi, tu es d'ici?"] },
      { q: 'o', fr: 'Oui, de Trois-Rivières. As-tu déjà vu une tempête de neige?', es: 'Sí, de Trois-Rivières. ¿Has visto alguna vez una tormenta de nieve?' },
      { q: 's', fr: "Pas encore, mais j'ai hâte!", es: 'Todavía no, ¡pero tengo muchas ganas!', p: 'Todavía no, pero tienes muchas ganas.', alt: ["Pas encore, mais j'ai vraiment hâte!"], n: '«Avoir hâte» = esperar algo con ganas. Se usa muchísimo en Quebec.' },
      { q: 'o', fr: 'Attache ta tuque, ils en annoncent une demain!', es: '¡Agárrate, que anuncian una para mañana!', n: '«Attache ta tuque!»: literalmente «amárrate el gorro»; significa «prepárate».' },
      { q: 's', fr: "Merci de m'avertir! À bientôt!", es: '¡Gracias por avisarme! ¡Nos vemos!', p: 'Agradece el aviso y despídete.', alt: ["Merci de m'avoir avertie! À bientôt!"] },
    ] },
  { id: 'logement', t: 'Le logement', es: 'Avisar que falla la calefacción', puedo: 'Puedo explicar un problema del departamento y pedir una respuesta por escrito.', ic: 'logement',
    preg: ['¿Cuándo va a pasar el propietario?', ['Al final del día', 'La próxima semana', 'Mañana temprano']],
    l: [
      { q: 'o', fr: 'Oui, allô?', es: '¿Sí, aló?' },
      { q: 's', fr: "Bonjour, c'est Camila, la locataire du troisième.", es: 'Hola, habla Camila, la arrendataria del tercero.', p: 'Saluda y di que eres la arrendataria del tercer piso.', ord: ["Bonjour, c'est la locataire du troisième, Camila."], alt: ['Bonjour, ici Camila, la locataire du troisième.'] },
      { q: 'o', fr: "Bonjour, Camila! Qu'est-ce qui se passe?", es: '¡Hola, Camila! ¿Qué pasa?' },
      { q: 's', fr: 'Le chauffage ne fonctionne plus depuis hier.', es: 'La calefacción no funciona desde ayer.', p: 'La calefacción no funciona desde ayer.', ord: ["Depuis hier, le chauffage ne fonctionne plus."], alt: ['Le chauffage ne marche plus depuis hier.', 'Le chauffage marche plus depuis hier.'], n: '«Ne… plus» = ya no. «Depuis hier» va con el verbo en presente, igual que «desde ayer no funciona».' },
      { q: 'o', fr: 'Ah non! Avez-vous vérifié le thermostat?', es: '¡Oh, no! ¿Revisó el termostato?' },
      { q: 's', fr: 'Oui, mais il fait encore froid dans la chambre.', es: 'Sí, pero sigue haciendo frío en el dormitorio.', p: 'Sí, pero sigue haciendo frío en el dormitorio.', alt: ['Oui, mais il fait toujours froid dans la chambre.'], n: 'El frío del ambiente es «il fait froid», no «c\'est froid».' },
      { q: 'o', fr: "D'accord. Je vais passer en fin de journée.", es: 'De acuerdo. Voy a pasar al final del día.' },
      { q: 's', fr: 'Parfait. Pouvez-vous me le confirmer par courriel?', es: 'Perfecto. ¿Me lo puede confirmar por correo?', p: 'Pide que te lo confirme por correo electrónico.', alt: ['Parfait. Est-ce que vous pouvez me le confirmer par courriel?'], n: '«Courriel» es la palabra normal en Quebec, no «mail».' },
    ] },
  { id: 'sante', t: 'La santé', es: 'Llamar al 811', puedo: 'Puedo describir síntomas por teléfono y responder preguntas.', ic: 'sante',
    aviso: 'Dato real: 811, opción 1 (Info-Santé), atiende gratis a toda hora problemas no urgentes. Si es grave o urgente, llama al 911. Este diálogo es práctica de idioma, no consejo médico.',
    preg: ['¿Qué le cuesta hacer?', ['Tragar', 'Respirar', 'Dormir']],
    l: [
      { q: 'o', fr: 'Info-Santé, bonjour. Comment puis-je vous aider?', es: 'Info-Santé, buenos días. ¿Cómo puedo ayudarle?' },
      { q: 's', fr: "Bonjour. J'ai mal à la gorge depuis trois jours.", es: 'Buenos días. Me duele la garganta desde hace tres días.', p: 'Te duele la garganta desde hace tres días.', alt: ["Bonjour. Ça fait trois jours que j'ai mal à la gorge."], n: '«Avoir mal à» + parte del cuerpo. «Depuis trois jours» = desde hace tres días.' },
      { q: 'o', fr: 'Est-ce que vous faites de la fièvre?', es: '¿Tiene fiebre?' },
      { q: 's', fr: "Oui, j'ai fait de la fièvre hier soir.", es: 'Sí, tuve fiebre anoche.', p: 'Sí, tuviste fiebre anoche.', ord: ["Oui, hier soir j'ai fait de la fièvre"], alt: ["Oui, j'ai eu de la fièvre hier soir."] },
      { q: 'o', fr: 'Avez-vous de la difficulté à respirer?', es: '¿Le cuesta respirar?' },
      { q: 's', fr: "Non, mais j'ai de la misère à avaler.", es: 'No, pero me cuesta tragar.', p: 'No, pero te cuesta tragar.', alt: ["Non, mais j'ai de la difficulté à avaler."], n: '«Avoir de la misère à» = costarle a uno. Muy quebequense y familiar; «de la difficulté» es neutro.' },
      { q: 'o', fr: 'Je comprends. Prenez-vous des médicaments?', es: 'Entiendo. ¿Toma algún medicamento?' },
      { q: 's', fr: "Non. Pouvez-vous répéter plus lentement, s'il vous plaît?", es: 'No. ¿Puede repetir más lento, por favor?', p: 'No. Pide que repita más lento.', alt: ["Non. Est-ce que vous pouvez répéter plus lentement, s'il vous plaît?"], n: 'Pedir esto es normal y muy útil: apréndelo de memoria.' },
    ] },
  { id: 'travail', t: 'Au travail', es: 'Conversar con un colega', puedo: 'Puedo hablar del fin de semana y coordinar una reunión.', ic: 'travail',
    preg: ['¿Cuándo llega el documento?', ['Dentro de un rato', 'La próxima semana', 'Ya llegó']],
    l: [
      { q: 'o', fr: 'Salut! As-tu passé une belle fin de semaine?', es: '¡Hola! ¿Pasaste un buen fin de semana?', n: 'En Quebec se dice «fin de semaine», no «week-end».' },
      { q: 's', fr: "Oui, j'ai fait de la raquette avec des amis. Et toi?", es: 'Sí, anduve en raquetas de nieve con unos amigos. ¿Y tú?', p: 'Sí, anduviste en raquetas de nieve con amigos. Devuelve la pregunta.', alt: ['Oui, je suis allée faire de la raquette avec des amis. Et toi?'] },
      { q: 'o', fr: "Moi, j'ai pelleté tout le dimanche!", es: '¡Yo paleé nieve todo el domingo!' },
      { q: 's', fr: 'Pauvre toi! La réunion est à quelle heure?', es: '¡Pobre! ¿A qué hora es la reunión?', p: 'Compadécelo y pregunta a qué hora es la reunión.', alt: ['Pauvre toi! À quelle heure est la réunion?', "Pauvre toi! C'est à quelle heure, la réunion?"] },
      { q: 'o', fr: 'À dix heures, dans la grande salle.', es: 'A las diez, en la sala grande.' },
      { q: 's', fr: "Est-ce que tu peux m'envoyer le document avant?", es: '¿Me puedes mandar el documento antes?', p: 'Pide que te mande el documento antes.', alt: ["Peux-tu m'envoyer le document avant?", "Tu peux m'envoyer le document avant?"] },
      { q: 'o', fr: "Oui, je t'envoie ça tantôt.", es: 'Sí, te lo mando dentro de un rato.', n: '«Tantôt» puede ser «dentro de un rato» o «hace un rato»: lo dice el tiempo del verbo.' },
      { q: 's', fr: "Merci, c'est gentil!", es: '¡Gracias, qué amable!', p: 'Agradece y di que es muy amable.', alt: ["Merci, c'est très gentil!"] },
    ] },
  { id: 'services', t: 'Au comptoir', es: 'Hacer un trámite', puedo: 'Puedo hacer un trámite y pedir que me hablen más lento.', ic: 'services',
    preg: ['¿Qué le piden llenar?', ['Un formulario', 'Una encuesta', 'Un cheque']],
    l: [
      { q: 'o', fr: 'Bonjour! Avez-vous un rendez-vous?', es: '¡Hola! ¿Tiene hora?' },
      { q: 's', fr: "Oui, j'ai un rendez-vous à dix heures et quart.", es: 'Sí, tengo hora a las diez y cuarto.', p: 'Sí, tienes hora a las diez y cuarto.', alt: ['Oui, à dix heures et quart.'] },
      { q: 'o', fr: "Avez-vous une pièce d'identité?", es: '¿Tiene un documento de identidad?' },
      { q: 's', fr: 'Oui, la voici. Est-ce que je dois remplir un formulaire?', es: 'Sí, aquí está. ¿Tengo que llenar un formulario?', p: 'Entrégala y pregunta si tienes que llenar un formulario.', alt: ['Oui, la voici. Dois-je remplir un formulaire?', "Oui, la voilà. Est-ce que je dois remplir un formulaire?"], n: '«Une pièce» es femenino, por eso «la voici».' },
      { q: 'o', fr: 'Oui, celui-ci. Il faut signer en bas de la page.', es: 'Sí, este. Hay que firmar al final de la página.' },
      { q: 's', fr: "Excusez-moi, qu'est-ce que ce mot veut dire?", es: 'Disculpe, ¿qué quiere decir esta palabra?', p: 'Disculpa y pregunta qué quiere decir esta palabra.', alt: ["Excusez-moi, qu'est-ce que ça veut dire?", 'Excusez-moi, que veut dire ce mot?'] },
      { q: 'o', fr: "C'est l'endroit où vous êtes née. Prenez votre temps.", es: 'Es el lugar donde usted nació. Tómese su tiempo.' },
      { q: 's', fr: "D'accord, je comprends. Merci pour votre aide!", es: 'De acuerdo, entiendo. ¡Gracias por su ayuda!', p: 'Di que entiendes y agradece la ayuda.', alt: ["D'accord, je comprends. Merci de votre aide!"] },
    ] },
];

// Sonidos elegidos para una hablante de español de Chile. pares: palabras que solo cambian en ese sonido.
const SONS = [
  { id: 'u', t: 'tu / tout', es: 'La U francesa y la OU', como: ['Di una «i» larga y sonriente.', 'Sin mover la lengua, redondea los labios como para silbar.', 'Eso es la «u» de «tu». La «ou» de «tout» es nuestra «u».'], pares: [['tu', 'tout'], ['vu', 'vous'], ['rue', 'roue'], ['dessus', 'dessous'], ['pur', 'pour']], fr: 'As-tu vu la rue?', fes: '¿Viste la calle?' },
  { id: 'nas', t: 'bon / banc', es: 'Las vocales de la nariz', como: ['El aire sale por la boca y la nariz a la vez.', 'No cierres con la «n»: la lengua no toca los dientes.', '«on»: labios redondos. «an»: boca abierta. «in»: boca estirada.'], pares: [['bon', 'banc'], ['vent', 'vin'], ['pont', 'pain'], ['son', 'cent'], ['long', 'lent']], fr: 'Il y a du bon pain blanc.', fes: 'Hay buen pan blanco.' },
  { id: 'v', t: 'vu / bu', es: 'La V, distinta de la B', como: ['Apoya los dientes de arriba en el labio de abajo.', 'Haz que vibre: vvvv. Tiene que hacer cosquillas.', 'Para la «b», en cambio, los dos labios se cierran del todo.'], pares: [['vu', 'bu'], ['voir', 'boire'], ['vin', 'bain'], ['vont', 'bon'], ['vache', 'bâche']], fr: 'Vous avez vu la voisine?', fes: '¿Vio a la vecina?' },
  { id: 'z', t: 'poison / poisson', es: 'La S que zumba', como: ['Di «sss» y luego ponle voz, como una abeja: «zzz».', 'Una sola «s» entre vocales zumba: «poison».', 'Con «ss» no zumba: «poisson». También cambia «ils ont» (tienen) y «ils sont» (son).'], pares: [['poison', 'poisson'], ['désert', 'dessert'], ['base', 'basse'], ['ils ont', 'ils sont'], ['cousin', 'coussin']], fr: 'Ils ont choisi le dessert.', fes: 'Ellos eligieron el postre.' },
  { id: 'j', t: 'joue / chou', es: 'La J suave y la CH', como: ['La «ch» francesa es la «sh» de «Shile», nunca la «ch» fuerte.', 'La «j» es ese mismo sonido con voz: pon la mano en la garganta y siente que vibra.', 'No digas «ye»: «je» se dice sin tocar el paladar.'], pares: [['joue', 'chou'], ["j'ai", 'chez'], ['cage', 'cache'], ['bouge', 'bouche'], ['jante', 'chante']], fr: "J'ai déjà mangé chez Jean.", fes: 'Ya comí donde Jean.' },
  { id: 'les', t: 'le livre / les livres', es: 'Oír el plural y el pasado', como: ['La «s» del plural casi nunca suena: lo que cambia es «le» y «les».', '«le»: labios redondos. «les»: como una «e» española cerrada.', 'También separa «je mange» (como) de «j\'ai mangé» (comí).'], pares: [['le livre', 'les livres'], ['ce mot', 'ces mots'], ['de', 'des'], ['je mange', "j'ai mangé"], ['je dis', "j'ai dit"]], fr: "J'ai rangé les livres.", fes: 'Ordené los libros.' },
  { id: 'aff', t: 'petit, lundi', es: 'El acento de acá: «ts» y «dz»', regla: 1, como: ['En Quebec, la «t» y la «d» cambian justo antes de los sonidos «i» y «u» francesa, también en «tiens».', '«tu» suena parecido a «tsu»; «lundi», a «lundzi».', 'Antes de otras vocales no cambia: «table», «dollar», «tout».'], si: ['tu', 'petit', 'lundi', 'dix', 'dur', 'tirer', 'étude', 'mardi'], no: ['table', 'tout', 'dollar', 'dent', 'temps', 'douze'], fr: 'Mardi, tu as dit dix heures.', fes: 'El martes dijiste a las diez.' },
];

// La misma idea en tres niveles
const REGS = [
  { es: 'Estoy cansada.', f: 'Chu fatiguée.', n: 'Je suis fatiguée.', e: 'Je suis fatiguée.' },
  { es: 'No sé.', f: 'Je sais pas.', n: 'Je ne sais pas.', e: 'Je ne sais pas.' },
  { es: '¿Vienes con nosotros?', f: 'Tu viens-tu avec nous autres?', n: 'Est-ce que tu viens avec nous?', e: 'Viens-tu avec nous?' },
  { es: 'Hace mucho frío.', f: 'Y fait frette!', n: 'Il fait très froid.', e: 'Il fait très froid.' },
  { es: 'Me cuesta entender.', f: "J'ai de la misère à comprendre.", n: "J'ai de la difficulté à comprendre.", e: "J'éprouve de la difficulté à comprendre." },
  { es: '¿Queda lejos?', f: "C'est-tu loin?", n: "Est-ce que c'est loin?", e: 'Est-ce loin?' },
  { es: 'Él no está.', f: 'Y est pas là.', n: "Il n'est pas là.", e: "Il n'est pas là." },
];

const TACHES = [
  { id: 'proprio', t: 'Correo al propietario', cons: 'La ventana del dormitorio no cierra bien y entra frío desde el lunes. Escribe al propietario: saluda, explica el problema, pide una fecha de reparación y despídete.',
    pasos: ['Saludo formal', 'Qué pasa y desde cuándo', 'Qué pides', 'Despedida y nombre'], min: 25,
    frases: ['Bonjour,', 'Je vous écris au sujet de…', 'La fenêtre de la chambre ne ferme pas bien.', 'depuis lundi', 'Pourriez-vous me dire quand…?', 'Merci à l\'avance.', 'Cordialement,'],
    mod: "Objet : Fenêtre de la chambre\n\nBonjour,\n\nJe vous écris au sujet de la fenêtre de la chambre. Elle ne ferme pas bien depuis lundi et l'air froid entre dans l'appartement.\n\nPourriez-vous me dire quand vous pourrez la réparer? Je suis disponible en fin de journée.\n\nMerci à l'avance.\n\nCordialement,\n\nCamila" },
  { id: 'absence', t: 'Avisar que faltas al trabajo', cons: 'Estás enferma y hoy no puedes ir a trabajar. Escribe a tu jefa: di qué pasa, cuándo crees volver y pide que te avise si necesita algo.',
    pasos: ['Saludo', 'Que faltas hoy y por qué', 'Cuándo crees volver', 'Cierre'], min: 20,
    frases: ['Je suis malade.', 'Je ne pourrai pas travailler aujourd\'hui.', 'Je pense être de retour demain.', "N'hésite pas à m'écrire.", 'Bonne journée,'],
    mod: "Bonjour Julie,\n\nJe suis malade et je ne pourrai pas travailler aujourd'hui. Je pense être de retour demain, mais je te le confirmerai ce soir.\n\nSi tu as besoin de quelque chose, n'hésite pas à m'écrire.\n\nBonne journée,\n\nCamila" },
  { id: 'voisine', t: 'Mensaje a una vecina', cons: 'Invita a tu vecina Annie a tomar un café el sábado en la tarde en tu casa. Usa «tu» y un tono cercano.',
    pasos: ['Saludo cercano', 'Invitación', 'Día y hora', 'Cierre'], min: 15,
    frases: ['Allô Annie!', 'Est-ce que ça te tente de…?', 'samedi après-midi', 'chez moi', 'Dis-moi si ça te convient.', 'À bientôt!'],
    mod: "Allô Annie!\n\nEst-ce que ça te tente de venir prendre un café chez moi samedi après-midi, vers deux heures?\n\nDis-moi si ça te convient. J'ai hâte de te voir!\n\nÀ bientôt,\n\nCamila" },
];

// Errores frecuentes de hispanohablantes: [patrón, explicación]. No es un corrector completo.
const REGLAS = [
  [/(?:^|[^a-zà-ÿ])je suis (\d+|vingt|trente|quarante|cinquante|soixante)[\w-]* ?ans/i, 'La edad va con «avoir»: «j\'ai … ans».'],
  [/(?:^|[^a-zà-ÿ])je suis (faim|soif|froid|chaud|sommeil|peur)(?![a-zà-ÿ])/i, 'Va con «avoir»: «j\'ai faim», «j\'ai froid».'],
  [/(?:^|[^a-zà-ÿ])j['’]ai (all[ée]+|venue?|arriv[ée]+e?|parti[e]?|rest[ée]+e?|tomb[ée]+e?)(?![a-zà-ÿ])/i, 'Este verbo forma el pasado con «être»: «je suis allée», «je suis arrivée».'],
  [/(?:^|[^a-zà-ÿ])c['’]est (très )?(froid|chaud) (dehors|aujourd|dans)/i, 'Para el ambiente se dice «il fait froid», «il fait chaud».'],
  [/(?:^|[^a-zà-ÿ])(je|me|te|se|le|la|ne|que|de) (ai|aime|habite|appelle|est|a|en|un|une|il|elle|appartement|école|hôpital)(?![a-zà-ÿ])/i, 'Falta el apóstrofo: «j\'ai», «j\'habite», «l\'appartement», «qu\'il».'],
  [/(?:^|[^a-zà-ÿ])la (problème|système|programme|voyage|message)(?![a-zà-ÿ])/i, 'Es masculino en francés: «le problème», «le voyage», «le message».'],
  [/(?:^|[^a-zà-ÿ])le (voiture|fin de semaine|fenêtre|réunion|chambre)(?![a-zà-ÿ])/i, 'Es femenino: «la voiture», «la fenêtre», «la réunion».'],
  [/(?:^|[^a-zà-ÿ])beaucoup des(?![a-zà-ÿ])/i, 'Se dice «beaucoup de», sin «des» en la mayoría de los casos.'],
  [/(?:^|[.;:!?,]\s+|\n)si j['’]aurais(?![a-zà-ÿ])/i, 'Cuando «si» pone una condición, va el imperfecto: «si j\'avais».'],
  [/(?:^|[^a-zà-ÿ])(mail|e-mail|email)(?![a-zà-ÿ])/i, 'En Quebec se escribe «courriel».'],
  [/(?:^|[^a-zà-ÿ])week-?end(?![a-zà-ÿ])/i, 'En Quebec se dice «fin de semaine».'],
  [/(?:^|[^a-zà-ÿ])apartement(?![a-zà-ÿ])/i, 'Se escribe con dos p: «appartement».'],
  [/(^|\s)(tres|apres|deja|etre|meme|fenetre|fievre|probleme|reunion|fevrier)(?=[\s.,!?]|$)/i, 'Faltan tildes: «très, après, déjà, être, même, fenêtre, fièvre, problème, réunion».'],
  [/(^|\s)ca (va|te|me|fait|ne)(?![a-zà-ÿ])/i, '«Ça» lleva cedilla.'],
  [/(?:^|[^a-zà-ÿ])pour ?que je peux(?![a-zà-ÿ])/i, 'Después de «pour que» va el subjuntivo: «pour que je puisse».'],
  [/\s[!?]/, 'En Quebec no se deja espacio antes de «!» ni de «?».'],
  [/[¿¡]/, 'En francés no se usan «¿» ni «¡».'],
];

// Palabras de acá con voz real (Commons). [palabra, significado, uso]
const MOTS = [
  ['tuque', 'gorro de lana', 'N\'oublie pas ta tuque!'], ['dépanneur', 'almacén de barrio', 'Je vais au dépanneur.'], ['courriel', 'correo electrónico', 'Je t\'envoie un courriel.'],
  ['frette', 'helado, muy frío (familiar)', 'Il fait frette!'], ['chum', 'pololo, o amigo (familiar)', 'C\'est mon chum.'], ['blonde', 'polola (familiar)', 'C\'est sa blonde.'],
  ['jaser', 'conversar', 'On va jaser un peu.'], ['pantoute', 'para nada (familiar)', 'J\'aime pas ça pantoute.'], ['dispendieux', 'caro', 'C\'est trop dispendieux.'],
  ['stationnement', 'estacionamiento', 'Où est le stationnement?'], ['tanné', 'harto', 'Je suis tanné de l\'hiver.'], ['char', 'auto (familiar; por escrito, «voiture»)', 'Mon char est en panne.'],
  ['loyer', 'arriendo', 'Le loyer est payé.'], ['souper', 'cena, cenar', 'On soupe à six heures.'], ['dîner', 'almuerzo, almorzar', 'On dîne à midi.'], ['déjeuner', 'desayuno', 'J\'ai pris mon déjeuner.'],
  ['balayeuse', 'aspiradora', 'Je passe la balayeuse.'], ['niaiser', 'bromear o perder el tiempo (familiar)', 'Arrête de niaiser!'], ['attache ta tuque', '¡prepárate!', 'Attache ta tuque!'], ['pas pire', 'nada mal (familiar)', 'C\'est pas pire!'],
];
if (typeof module !== 'undefined') module.exports = { CURSO, SITS, SONS, REGS, TACHES, REGLAS, MOTS };
