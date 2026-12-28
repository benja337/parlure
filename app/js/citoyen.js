// Examen de ciudadanía: preguntas propias escritas a partir de «Découvrir le Canada» (guía oficial, gratis en canada.ca).
// Forma: [pregunta, [la correcta primero, otras...], explicación]. Agregar siempre AL FINAL de cada tema: el avance se guarda por posición.
'use strict';
const EXAMEN = { n: 20, min: 45, pasa: 15, url: 'https://www.canada.ca/fr/immigration-refugies-citoyennete/organisation/publications-guides/decouvrir-canada.html' };
const TEMAS = [
  { id: 'droits', t: 'Droits et responsabilités', q: [
    ['Quel document de 1982 résume les droits et libertés des Canadiens?', ['La Charte canadienne des droits et libertés', 'La Magna Carta (Grande Charte)', 'La Proclamation royale de George III', "L'Acte de l'Amérique du Nord britannique"], 'La Constitution a été modifiée en 1982 pour y inclure la Charte.'],
    ["Qu'est-ce que l'habeas corpus?", ["Le droit de contester une détention illégale par l'État", 'Le droit de voter à toutes les élections dès 18 ans', "Le droit de recevoir les services de l'État en français", "L'obligation de témoigner devant un tribunal"], 'Ce droit vient de la common law britannique.'],
    ['En quelle année la Magna Carta a-t-elle été signée en Angleterre?', ['1215', '1492', '1763', '1867'], 'La tradition de liberté ordonnée remonte à 800 ans.'],
    ['Laquelle est une responsabilité liée à la citoyenneté?', ["Faire partie d'un jury quand on vous le demande", 'Faire son service militaire à 18 ans', "Être membre d'un parti politique canadien", 'Apprendre les deux langues officielles'], "Servir comme juré est une obligation prévue par la loi."],
    ['Le service militaire est-il obligatoire au Canada?', ['Non', 'Oui, pour les hommes', 'Oui, pour tous', 'Seulement au Québec'], "On peut s'engager dans les Forces canadiennes, mais rien n'y oblige."],
    ['Laquelle est une liberté fondamentale?', ["La liberté de conscience et de religion", "La liberté de ne pas payer d'impôts", 'La liberté de conduire sans permis', "La liberté de refuser d'obéir à la loi"], "Avec elle : la liberté de pensée et d'expression, de réunion pacifique et d'association."],
    ["Que veut dire « la primauté du droit »?", ["Personne n'est au-dessus des lois", 'Les juges dirigent le pays', 'La police décide des lois', 'Les lois changent chaque année'], 'Les individus et les gouvernements sont régis par des lois, pas par des mesures arbitraires.'],
    ["Que permet la liberté de circulation et d'établissement?", ["Vivre et travailler n'importe où au Canada", 'Voyager gratuitement en train', 'Vivre dans tous les pays du Commonwealth', 'Entrer aux États-Unis sans passeport'], 'Elle permet aussi de quitter le Canada et d\'y revenir librement, et de demander un passeport.'],
    ['Au Canada, les hommes et les femmes sont égaux devant la loi.', ['Vrai', 'Faux'], "La loi punit sévèrement la violence conjugale et les mariages forcés."],
    ["Laquelle de ces activités est du bénévolat?", ["Aider à une banque d'alimentation sans être payé", "Travailler à temps partiel dans un bureau", 'Payer ses impôts', "Voter par anticipation"], 'Aider les autres dans la communauté est une responsabilité de la citoyenneté.'],
  ] },
  { id: 'qui', t: 'Qui sont les Canadiens', q: [
    ['Quels sont les trois peuples fondateurs du Canada?', ['Les Autochtones, les Français et les Britanniques', 'Les Français, les Américains et les Irlandais', 'Les Vikings, les Inuits et les Anglais', 'Les Écossais, les Acadiens et les Métis'], "Il faut connaître ces trois peuples pour comprendre l'identité canadienne."],
    ['Quels sont les trois groupes de peuples autochtones?', ['Les Premières Nations, les Inuits et les Métis', 'Les Cris, les Acadiens et les Inuits', 'Les Hurons, les Iroquois et les Sioux', 'Les Métis, les Québécois et les Dénés'], 'Le terme « peuples autochtones » désigne ces trois groupes distincts.'],
    ["Que signifie le mot « Inuit »?", ['Le peuple', 'La neige', 'Notre terre', 'Le village'], "C'est un mot de la langue inuktitute."],
    ['Qui sont les Métis?', ["Un peuple distinct né de l'union d'Autochtones et d'Européens", "Les premiers habitants de l'Arctique, venus d'Asie il y a longtemps", 'Les descendants des loyalistes arrivés des États-Unis', 'Les descendants des colons français des Maritimes'], 'La plupart vivent dans les Prairies. Leur dialecte est le michif.'],
    ["Qui sont les Acadiens?", ["Les descendants de colons français établis dans les Maritimes dès 1604", 'Les descendants des Français arrivés au Québec après 1900', "Les habitants francophones de l'Ouest, établis au Manitoba", 'Les soldats de Montcalm restés après la défaite de 1759'], 'Ils ont survécu à la déportation et gardé leur identité.'],
    ["Qu'est-ce que le « Grand Dérangement »?", ['La déportation des Acadiens', 'La rébellion de 1837', 'La crise économique de 1929', "L'incendie du Parlement"], 'Entre 1755 et 1763, plus des deux tiers des Acadiens ont été déportés.'],
    ['Quelle est la seule province officiellement bilingue?', ['Le Nouveau-Brunswick', 'Le Québec', "L'Ontario", 'Le Manitoba'], "Environ le tiers de sa population vit et travaille en français."],
    ["Qu'a reconnu la Chambre des communes en 2006?", ["Que les Québécois forment une nation au sein d'un Canada uni", "Que le français est la seule langue officielle au fédéral", "Que le Québec est un pays indépendant du Canada", 'Que le Nunavut est la onzième province du Canada'], "Cette reconnaissance porte sur les Québécois, au sein d'un Canada uni."],
    ['Pour quoi le gouvernement fédéral a-t-il présenté des excuses en 2008?', ['Pour les pensionnats indiens', 'Pour la guerre de 1812', "Pour la pendaison de Louis Riel", 'Pour la déportation des Acadiens'], "On y plaçait des enfants autochtones pour les assimiler."],
    ['Quelles sont les deux langues officielles du Canada?', ["Le français et l'anglais", "L'anglais et l'inuktitut", 'Le français et le michif', "L'anglais et l'espagnol"], 'Le gouvernement fédéral doit offrir ses services dans les deux langues.'],
  ] },
  { id: 'histoire', t: "L'histoire du Canada", q: [
    ["D'où vient le nom « Canada »?", ["Du mot iroquois « kanata », qui signifie « village »", "Du nom d'un roi de France", "D'un mot inuit qui signifie « neige »", "Du nom d'un navire de Cartier"], 'Jacques Cartier a entendu ce mot de deux guides.'],
    ['Qui a bâti une forteresse à Québec en 1608?', ['Samuel de Champlain', 'Jacques Cartier', 'Jean Cabot', 'Jean Talon'], "Il s'est allié aux Algonquins, aux Montagnais et aux Hurons."],
    ['Quel commerce était le moteur de la Nouvelle-France?', ['La traite des fourrures', 'La vente de blé', "L'extraction de l'or", 'La construction navale'], 'Les peaux de castor étaient très demandées en Europe.'],
    ["Que s'est-il passé sur les plaines d'Abraham en 1759?", ['Les Britanniques ont vaincu les Français', 'Les Français ont vaincu les Américains', 'La Confédération a été signée', 'Les Patriotes se sont rebellés'], "Cette bataille a mis fin à l'Empire français en Amérique. Wolfe et Montcalm y sont morts."],
    ["Qu'a permis l'Acte de Québec de 1774?", ['La liberté religieuse des catholiques et le retour du droit civil français', "L'élection de la première assemblée du Bas-Canada", "L'abolition de l'esclavage dans tout l'Empire britannique", "L'usage du droit criminel français dans toute la colonie"], 'Le droit criminel est resté britannique.'],
    ['Qui étaient les loyalistes?', ["Des personnes fidèles à la Couronne qui ont fui la Révolution américaine", 'Des soldats français restés à Québec après la défaite de 1759', 'Des Métis alliés de Louis Riel pendant la révolte de 1885', 'Des marchands de Montréal opposés à la Confédération'], "Plus de 40 000 sont venus en Nouvelle-Écosse et au Québec."],
    ["Qu'a créé l'Acte constitutionnel de 1791?", ['Le Haut-Canada et le Bas-Canada', 'Le Dominion du Canada', "L'Alberta et la Saskatchewan", 'La Cour suprême'], "Aujourd'hui, ce sont l'Ontario et le Québec."],
    ['Quel a été le résultat de la guerre de 1812 pour le Canada?', ["L'invasion américaine a échoué", 'Le Canada a perdu le Québec', 'Le Canada est devenu une république', 'La France a repris Québec'], 'La guerre a assuré que le Canada resterait indépendant des États-Unis.'],
    ['Qui était Laura Secord?', ["Une pionnière qui a marché 30 km pour prévenir d'une attaque américaine", 'Une fermière et enseignante devenue la première députée', "La première Canadienne à pratiquer la médecine au pays", 'Une infirmière qui a servi en France en 1917'], 'Elle a contribué à la victoire de Beaver Dams, en 1813.'],
    ["Que veut dire « gouvernement responsable »?", ["Le gouvernement doit garder l'appui de la majorité des élus, sinon il démissionne", 'Le gouvernement doit payer les dettes des provinces et des municipalités', 'Le souverain doit approuver le choix de chaque ministre', 'Les ministres doivent consulter la population avant chaque loi'], "C'est le système que nous avons encore aujourd'hui."],
    ['Qui était sir Louis-Hippolyte La Fontaine?', ["Le premier chef d'un gouvernement responsable des deux Canadas", 'Le premier premier ministre du Canada après 1867', 'Le fondateur de la ville de Montréal, au XVIIe siècle', 'Un général de la Nouvelle-France mort à Québec'], 'Il a défendu la démocratie et les droits des francophones.'],
    ['Quand le Dominion du Canada a-t-il été créé?', ['Le 1er juillet 1867', 'Le 24 juin 1834', 'Le 11 novembre 1918', 'Le 17 avril 1982'], "C'est la date de la fête du Canada."],
    ['Quelles provinces ont formé la Confédération en 1867?', ['Ontario, Québec, Nouvelle-Écosse et Nouveau-Brunswick', 'Québec, Ontario, Manitoba et Colombie-Britannique', 'Ontario, Québec, Île-du-Prince-Édouard et Manitoba', 'Toutes les provinces actuelles, sauf Terre-Neuve'], "Le Manitoba et les Territoires du Nord-Ouest ont suivi en 1870."],
    ['Qui a été le premier premier ministre du Canada?', ['Sir John A. Macdonald', 'Sir Wilfrid Laurier', 'Sir George-Étienne Cartier', 'Lord Durham'], 'Il a pris ses fonctions en 1867.'],
    ['Qui était Louis Riel?', ['Un chef qui a défendu les droits des Métis', 'Un explorateur de la baie d\'Hudson', 'Le constructeur du chemin de fer', 'Un gouverneur de la Nouvelle-France'], 'Beaucoup le voient comme le père du Manitoba. Il a été exécuté en 1885.'],
    ['Que symbolise le chemin de fer Canadien Pacifique?', ["L'unité du pays, d'un océan à l'autre", 'La victoire dans la guerre de 1812', "L'amitié entre le Canada et la France", 'La richesse agricole des Prairies'], 'Le dernier crampon a été posé le 7 novembre 1885.'],
    ['Quand le Québec a-t-il accordé le droit de vote aux femmes?', ['En 1940', 'En 1916', 'En 1867', 'En 1960'], 'Thérèse Casgrain y a beaucoup contribué. Le Manitoba avait été la première province, en 1916.'],
    ['Quelle bataille d\'avril 1917 est un symbole pour le Canada?', ['La bataille de la crête de Vimy', 'La bataille de Dieppe', 'La bataille des plaines d\'Abraham', 'La bataille de Châteauguay'], 'Le Corps canadien a pris la crête, avec 10 000 morts et blessés.'],
    ['Quelle plage les Canadiens ont-ils prise le 6 juin 1944?', ['La plage Juno', 'La plage Omaha', 'La plage de Dieppe', 'La plage de Peggy\'s Cove'], "C'était le jour J, en Normandie."],
    ['Que commémore le coquelicot du jour du Souvenir?', ['Le sacrifice des Canadiens qui ont servi ou sont morts à la guerre', 'La naissance de la Confédération et le travail de ses fondateurs', "L'anniversaire du souverain et sa visite au Canada", 'La fin de l\'esclavage dans l\'Empire britannique'], 'On le porte en novembre; le jour du Souvenir est le 11.'],
  ] },
  { id: 'moderne', t: 'Le Canada moderne', q: [
    ["Qu'est-ce que la Révolution tranquille?", ['Une époque de changements rapides au Québec dans les années 1960', 'Une rébellion armée aux environs de Montréal en 1837', 'La période de prospérité des années 1920', "L'arrivée pacifique des loyalistes au Québec"], 'La société québécoise a beaucoup changé en peu de temps.'],
    ['Quelle loi de 1969 garantit les services fédéraux en français et en anglais?', ['La Loi sur les langues officielles', 'La Charte de la langue française', "L'Acte de Québec", 'La Loi canadienne sur la santé'], 'Elle a suivi la Commission sur le bilinguisme et le biculturalisme.'],
    ['En quelles années le Québec a-t-il tenu des référendums sur la souveraineté?', ['1980 et 1995', '1967 et 1982', '1970 et 1976', '1992 et 2006'], 'La souveraineté a été défaite les deux fois.'],
    ['En 1982, la Constitution a été modifiée sans l\'accord du Québec.', ['Vrai', 'Faux'], 'Le guide le mentionne en parlant du mouvement souverainiste.'],
    ["Qui a découvert l'insuline?", ['Frederick Banting et Charles Best', 'Wilder Penfield et John Hopps', 'Alexander Graham Bell', 'Norman Bethune'], "Elle sert à traiter le diabète et a sauvé des millions de vies."],
    ['Qui a inventé la motoneige?', ['Joseph-Armand Bombardier', 'Sandford Fleming', 'Reginald Fessenden', 'James Naismith'], "Le guide la décrit comme un véhicule léger pour l'hiver."],
    ['Pourquoi Terry Fox est-il un héros?', ['Il a entrepris de traverser le pays en courant pour la recherche sur le cancer', 'Il a gagné la Coupe Stanley', "Il a fait le tour du monde en fauteuil roulant", 'Il a été le premier astronaute canadien'], "Son « marathon de l'espoir » a commencé en 1980."],
    ["Qu'est-ce que l'OTAN?", ['Une alliance militaire de pays occidentaux', 'Une association de pays francophones', 'Une banque internationale', 'Un parti politique'], "Le Canada s'y est joint pendant la guerre froide."],
    ['Quand les Autochtones ont-ils obtenu le droit de vote fédéral, selon le guide?', ['En 1960', 'En 1867', 'En 1918', 'En 1982'], 'Les Canadiens d\'origine japonaise l\'avaient obtenu en 1948.'],
    ["Que recherchait le Groupe des sept, fondé en 1920?", ['Peindre les paysages sauvages du Canada', 'Créer un nouveau parti politique', 'Explorer les îles de l\'Arctique', 'Fonder la Ligue nationale de hockey'], "C'était un groupe de peintres."],
  ] },
  { id: 'gouv', t: 'Le système de gouvernement', q: [
    ["Qui est le chef d'État du Canada?", ['Le roi Charles III', 'Le premier ministre', 'Le gouverneur général', 'Le président du Sénat'], 'Le guide écrit de 2012 parle encore de la reine Elizabeth II; le souverain est maintenant Charles III.'],
    ['Qui est le chef du gouvernement?', ['Le premier ministre', 'Le souverain', 'Le gouverneur général', 'Le juge en chef'], 'Il dirige réellement le pays.'],
    ['Quelles sont les trois parties du Parlement?', ['Le souverain, le Sénat et la Chambre des communes', 'Le Cabinet, la police et les cours', 'Le premier ministre, les maires et les juges', 'Le fédéral, le provincial et le municipal'], 'Un projet de loi doit passer par les deux Chambres et recevoir la sanction royale.'],
    ['Quels sont les trois pouvoirs du gouvernement?', ["L'exécutif, le législatif et le judiciaire", 'Le fédéral, le provincial et le municipal', "L'armée, la police et la justice", 'Le roi, le Sénat et la Chambre'], 'Leur interaction protège les droits des Canadiens.'],
    ['Qui représente le souverain au Canada?', ['Le gouverneur général', 'Le premier ministre', "Le chef de l'opposition", 'Le maire d\'Ottawa'], "Il est nommé sur recommandation du premier ministre, habituellement pour cinq ans."],
    ['Qui représente le souverain dans une province?', ['Le lieutenant-gouverneur', 'Le commissaire', 'Le premier ministre provincial', 'Le sénateur'], 'Dans les territoires, le commissaire représente le gouvernement fédéral.'],
    ['Comment les sénateurs sont-ils choisis?', ['Nommés par le gouverneur général, sur recommandation du premier ministre', 'Élus par la population, tous les quatre ans, en octobre', 'Choisis par les juges de la Cour suprême du Canada', 'Désignés par les assemblées législatives des provinces'], "Ils peuvent rester en poste jusqu'à 75 ans."],
    ['Qui est responsable de l\'éducation et de la santé?', ['Les provinces', 'Le gouvernement fédéral', 'Les municipalités', 'Le Sénat'], "Le fédéral s'occupe de la défense, de la monnaie et de la citoyenneté, entre autres."],
    ["Quelle est la dernière étape avant qu'un projet de loi devienne une loi?", ['La sanction royale', 'La première lecture', "L'étape du comité", 'Le référendum'], 'Le gouverneur général l\'accorde au nom du souverain.'],
    ['Quels domaines le fédéral et les provinces se partagent-ils?', ["L'agriculture et l'immigration", 'La défense et la monnaie', "L'éducation et les autoroutes", 'La citoyenneté et le droit criminel'], "Le fédéralisme permet à chaque province d'adapter ses politiques."],
  ] },
  { id: 'elections', t: 'Les élections fédérales', q: [
    ['Qui peut voter à une élection fédérale?', ["Un citoyen canadien d'au moins 18 ans inscrit sur la liste électorale", 'Tout résident permanent qui vit au pays depuis trois ans', 'Toute personne de 18 ans ou plus qui paie des impôts', "Un citoyen canadien d'au moins 21 ans"], "On peut s'inscrire même le jour du vote."],
    ['Comment les députés sont-ils choisis?', ['Ils sont élus par les citoyens de leur circonscription', 'Ils sont nommés par les Nations Unies', 'Ils sont choisis par les premiers ministres provinciaux', 'Ils sont nommés par le Sénat'], 'Le candidat qui obtient le plus de votes devient député.'],
    ["Qu'est-ce qu'une circonscription?", ['Une zone géographique représentée par un député', 'Une réunion des ministres du Cabinet', 'Une liste des personnes qui peuvent voter', 'Un bureau où on dépose son bulletin'], 'Leur nombre change avec la population : vérifiez le chiffre actuel, celui du guide a vieilli.'],
    ['Devez-vous dire à votre employeur pour qui vous avez voté?', ['Non, le vote est secret', "Oui, s'il le demande par écrit", 'Oui, pendant une élection fédérale', 'Seulement si vous êtes fonctionnaire'], "Personne n'a le droit d'insister, pas même la famille."],
    ['Après une élection, qui forme habituellement le gouvernement?', ['Le parti qui a le plus de sièges à la Chambre des communes', 'Le parti qui a le plus de sénateurs au Parlement', "Le parti choisi par les premiers ministres provinciaux", 'Le parti qui a présenté le plus de candidats'], 'Son chef devient premier ministre.'],
    ["Qu'est-ce qu'un gouvernement minoritaire?", ['Le parti au pouvoir a moins de la moitié des sièges', "Le gouvernement d'une province peu peuplée", 'Le parti au pouvoir n\'a pas encore de chef', 'Le parti au pouvoir a perdu l\'appui du Sénat'], 'Il a besoin de votes des autres partis pour garder la confiance.'],
    ["Que fait l'opposition officielle?", ["Elle s'oppose pacifiquement aux propositions du gouvernement ou essaie de les améliorer", 'Elle nomme les juges et surveille le travail des tribunaux', 'Elle remplace le Sénat quand il ne peut pas se réunir', 'Elle organise les élections et compte les votes dans chaque circonscription'], "C'est le parti d'opposition qui a le plus de députés."],
    ['Que marquez-vous sur le bulletin de vote?', ['Un X à côté du nom du candidat choisi', 'Votre nom et votre adresse complète', 'Un numéro à côté de chaque candidat', 'Votre signature au bas de la feuille'], "Ensuite, on plie le bulletin et on le remet au personnel, puis il va dans l'urne."],
    ['Quand les élections fédérales ont-elles lieu, selon la loi?', ["Le troisième lundi d'octobre, tous les quatre ans", 'Le 1er juillet, tous les cinq ans', 'Le premier mardi de novembre', 'Chaque année, en juin'], 'Le premier ministre peut demander une élection plus tôt.'],
    ['De quoi la municipalité est-elle responsable?', ['Du déneigement et du recyclage', 'De la défense nationale', 'De la monnaie', 'De la citoyenneté'], 'Le conseil municipal adopte des règlements locaux.'],
  ] },
  { id: 'justice', t: 'Le système de justice', q: [
    ["Que veut dire la présomption d'innocence?", ["Chacun est innocent jusqu'à preuve du contraire", 'Un accusé doit prouver son innocence', 'Les mineurs sont toujours innocents', 'Un juge ne peut pas être accusé'], "C'est la base du système dans les affaires criminelles."],
    ['Quel est le plus haut tribunal du pays?', ['La Cour suprême du Canada', 'La Cour fédérale', "La cour d'appel du Québec", 'Le Sénat'], "La Cour fédérale s'occupe des questions du gouvernement fédéral."],
    ['Quelles provinces ont leur propre police provinciale, selon le guide?', ["L'Ontario et le Québec", "L'Alberta et le Manitoba", 'Toutes les provinces', 'Aucune'], 'Ailleurs, la GRC sert de police provinciale.'],
    ['Peut-on poser des questions sur la conduite d\'un agent de police?', ['Oui', 'Non', 'Seulement avec un avocat', 'Seulement devant un juge'], 'Presque tous les services de police ont un processus de plainte.'],
    ["Que faire si on ne peut pas payer un avocat?", ["Demander l'aide juridique", "Quitter le pays", 'Aller directement au Sénat', "Rien, l'avocat est obligatoire"], "Elle est gratuite ou peu coûteuse dans la plupart des communautés."],
    ['Quel est le rôle des tribunaux?', ['Régler les conflits en appliquant la loi', 'Écrire les lois et les faire voter', 'Choisir les ministres du Cabinet', 'Organiser les élections fédérales'], 'Les élus écrivent les lois et la police les fait respecter.'],
    ['Au Canada, la loi s\'applique aussi aux juges, aux politiciens et à la police.', ['Vrai', 'Faux'], "C'est la primauté du droit."],
    ["Que veut dire GRC?", ['Gendarmerie royale du Canada', 'Garde régionale canadienne', 'Groupe de recherche criminelle', 'Gouvernement responsable du Canada'], 'Elle applique les lois fédérales dans tout le pays.'],
  ] },
  { id: 'symboles', t: 'Les symboles canadiens', q: [
    ['Quand le drapeau canadien actuel a-t-il été hissé pour la première fois?', ['En 1965', 'En 1867', 'En 1982', 'En 1921'], 'Son motif rappelle celui du drapeau du Collège militaire royal de Kingston.'],
    ["Quelle est la devise du Canada?", ["D'un océan à l'autre", 'Je me souviens', 'Liberté, égalité, fraternité', "L'union fait la force"], 'En latin : A mari usque ad mare. « Je me souviens » est celle du Québec.'],
    ["Quel est l'hymne national?", ['Ô Canada', 'Dieu protège le Roi', 'Gens du pays', 'La Marseillaise'], "Il a été proclamé hymne national en 1980. « Dieu protège le Roi » est l'hymne royal."],
    ['Quel animal figure sur la pièce de cinq cents?', ['Le castor', "L'orignal", 'Le huard', 'Le caribou'], 'Il était déjà le symbole de la Compagnie de la Baie d\'Hudson.'],
    ["Quel est le sport officiel de l'été?", ['La crosse', 'Le soccer', 'Le baseball', 'Le curling'], "Les Autochtones y jouaient déjà. Le hockey est le sport national d'hiver."],
    ['Quelle coupe les équipes de la Ligue nationale de hockey se disputent-elles?', ['La Coupe Stanley', 'La Coupe Grey', 'La Coupe Clarkson', 'La Coupe du monde'], 'La Coupe Grey est celle du football canadien.'],
    ["Quand le Québec a-t-il adopté son drapeau?", ['En 1948', 'En 1867', 'En 1965', 'En 1980'], 'Il est conçu à partir de la croix et de la fleur de lys.'],
    ['Quelle est la plus haute distinction que les Canadiens peuvent recevoir?', ['La Croix de Victoria', "L'Ordre du Canada", 'La Coupe Stanley', 'Le prix Nobel'], 'Elle récompense une bravoure remarquable face à l\'ennemi.'],
    ['Quand célèbre-t-on la fête du Canada?', ['Le 1er juillet', 'Le 24 juin', 'Le 11 novembre', 'Le premier lundi de septembre'], 'Le 24 juin est la fête nationale du Québec.'],
    ["De quoi la Couronne est-elle le symbole?", ["De l'État canadien", 'Du parti au pouvoir', 'Des provinces anglophones', "De l'armée américaine"], 'Le Canada est une monarchie constitutionnelle depuis 1867.'],
  ] },
  { id: 'economie', t: "L'économie", q: [
    ["Quels sont les trois grands secteurs de l'économie canadienne?", ['Les services, la fabrication et les ressources naturelles', 'Le tourisme, la pêche commerciale et le transport', "L'or, le pétrole et la production de blé", 'Les banques, les écoles et les hôpitaux publics'], "Plus de 75 % des travailleurs sont dans les services, selon le guide."],
    ['Quel est le plus important partenaire commercial du Canada?', ['Les États-Unis', 'La Chine', 'Le Royaume-Uni', 'La France'], 'Le guide dit que plus des trois quarts des exportations y vont.'],
    ['Quel pays s\'est joint au libre-échange nord-américain en 1994?', ['Le Mexique', 'Le Chili', 'Cuba', 'Le Brésil'], "L'accord de l'époque était l'ALENA."],
    ["Lequel est un emploi du secteur des services?", ["Enseigner dans une école", 'Extraire du pétrole', 'Assembler des automobiles', 'Pêcher le homard'], "Le transport, la santé et le tourisme en font aussi partie."],
    ["Laquelle est une industrie des ressources naturelles?", ['La foresterie', 'La vente au détail', 'La banque', "L'aérospatiale"], "Avec la pêche, l'agriculture, les mines et l'énergie."],
    ["Comment appelle-t-on souvent la frontière entre le Canada et les États-Unis?", ['La plus longue frontière non défendue du monde', 'La frontière la plus surveillée du monde', 'La grande ligne des loyalistes', 'La porte d\'entrée du Pacifique'], "Des millions de personnes la traversent chaque année."],
  ] },
  { id: 'regions', t: 'Les régions', q: [
    ['Quelle est la capitale du Canada?', ['Ottawa', 'Toronto', 'Montréal', 'Québec'], 'La reine Victoria l\'a choisie en 1857.'],
    ['Quelle est la capitale de la province de Québec?', ['Québec', 'Montréal', 'Gatineau', 'Trois-Rivières'], 'Montréal est la plus grande ville de la province, mais pas la capitale.'],
    ['Combien y a-t-il de provinces et de territoires?', ['Dix provinces et trois territoires', 'Treize provinces', 'Neuf provinces et quatre territoires', 'Douze provinces et un territoire'], 'Chacun a sa capitale.'],
    ['Quels océans bordent le Canada?', ["Le Pacifique, l'Atlantique et l'Arctique", "Le Pacifique et l'Atlantique seulement", "L'Atlantique et l'Indien", "L'Arctique, l'Indien et le Pacifique"], "Le Pacifique à l'ouest, l'Atlantique à l'est et l'Arctique au nord."],
    ["Quelles sont les provinces de l'Atlantique?", ["Terre-Neuve-et-Labrador, l'Île-du-Prince-Édouard, la Nouvelle-Écosse et le Nouveau-Brunswick", 'Le Québec, la Nouvelle-Écosse et le Manitoba', "L'Ontario, le Québec et le Nouveau-Brunswick", 'La Colombie-Britannique et le Yukon'], 'Leurs capitales : St. John\'s, Charlottetown, Halifax et Fredericton.'],
    ['Quelles sont les provinces des Prairies?', ["Le Manitoba, la Saskatchewan et l'Alberta", "L'Ontario, le Manitoba et l'Alberta", 'Le Yukon, le Nunavut et la Saskatchewan', "L'Alberta et la Colombie-Britannique"], "Leurs capitales : Winnipeg, Regina et Edmonton."],
    ['De quoi le Québec est-il le plus grand producteur au Canada?', ["D'hydroélectricité", 'De pétrole', 'De blé', 'De potasse'], 'Il est aussi le principal producteur de pâtes et papiers.'],
    ['Quel territoire a été créé en 1999?', ['Le Nunavut', 'Le Yukon', "Les Territoires du Nord-Ouest", 'Le Labrador'], 'Son nom veut dire « notre terre » en inuktitut. Sa capitale est Iqaluit.'],
    ['Quelle province est le plus grand producteur de pétrole et de gaz?', ["L'Alberta", "L'Ontario", 'Le Québec', 'La Nouvelle-Écosse'], 'On y trouve aussi le parc national Banff.'],
    ['Quelle est la capitale de la Colombie-Britannique?', ['Victoria', 'Vancouver', 'Calgary', 'Whitehorse'], 'Vancouver a le plus grand port du Canada.'],
    ['Où vit plus de la moitié de la population du pays?', ['Dans le sud du Québec et de l\'Ontario', 'Dans les Prairies', "Sur la côte Ouest", "Dans les provinces de l'Atlantique"], 'Près des Grands Lacs et du fleuve Saint-Laurent.'],
    ['Quelle est la plus haute montagne du Canada?', ['Le mont Logan', 'Le mont Royal', 'Le mont Tremblant', 'Le mont Robson'], 'Elle est au Yukon.'],
  ] },
];
// Lo que cambia con las elecciones o los nombramientos: la app no lo afirma, manda a la fuente oficial.
const VERIFICAR = [
  ['El primer ministro de Canadá y su partido', 'https://www.canada.ca/fr.html'],
  ['El gobernador o gobernadora general', 'https://www.gg.ca/fr'],
  ['Tu diputado federal, tu circunscripción y la oposición', 'https://www.noscommunes.ca/members/fr'],
  ['El primer ministro de Quebec y tu diputado provincial', 'https://www.assnat.qc.ca/fr/deputes/index.html'],
];
// Práctica oral. Las seis primeras son del tipo de conversación que puede haber con un agente; el resto son temas de estudio de la guía.
const ENTREVUE = [
  ['Depuis combien de temps vivez-vous au Canada?', "Je vis au Québec depuis dix ans. Je suis arrivée du Chili, et j'ai fait ma vie ici."],
  ['Pourquoi voulez-vous devenir citoyenne canadienne?', "Parce que c'est ici que j'ai fait ma vie. Je veux pouvoir voter et participer pleinement à la société où je vis."],
  ['Avez-vous voyagé à l\'extérieur du Canada ces dernières années?', "Oui, je suis allée au Chili pour voir ma famille. J'ai noté les dates exactes de chaque voyage."],
  ['Parlez-moi de votre travail ou de vos occupations.', "En ce moment, je travaille à temps plein. Ce que j'aime le plus, c'est le contact avec les gens."],
  ['Comment vous êtes-vous préparée pour l\'examen?', "J'ai lu le guide officiel, puis j'ai répondu à des questions sur chaque chapitre."],
  ["Pouvez-vous répéter la question? Que dites-vous si vous n'avez pas compris?", "Excusez-moi, je n'ai pas bien saisi la question. Pourriez-vous la reformuler, s'il vous plaît?"],
  ['Quelle est la différence entre le rôle du souverain et celui du premier ministre?', "Le souverain est le chef d'État, alors que le premier ministre est le chef du gouvernement. C'est lui qui dirige le pays."],
  ["Qu'est-ce qu'une monarchie constitutionnelle?", "C'est un pays dont le chef d'État est un roi ou une reine, mais qui règne en respectant la Constitution."],
  ['Nommez quatre libertés fondamentales.', "La liberté de religion, la liberté d'expression, la liberté de réunion pacifique et la liberté d'association."],
  ["Quels sont les trois ordres de gouvernement?", "Le gouvernement fédéral, les gouvernements provinciaux et territoriaux, et les administrations municipales."],
  ['Que faites-vous le jour du vote?', "Je me rends à mon bureau de vote avec une preuve d'identité et d'adresse. Je marque un X, puis je dépose mon bulletin dans l'urne."],
  ["Que signifie l'égalité entre les femmes et les hommes?", "Les femmes et les hommes ont les mêmes droits devant la loi. Aucune tradition ne peut justifier la violence."],
];
// Orden de estudio: primero lo que falló, luego lo nuevo, después lo que lleva más tiempo sin verse.
const PREGS = TEMAS.reduce((a, t) => a.concat(t.q.map((q, i) => ({ id: t.id + i, tema: t.id, t: t.t, q: q[0], ok: q[1][0], ops: q[1], exp: q[2] }))), []);
function elegir(lista, vistos, n, azar) {
  const r = azar || Math.random, k = x => { const v = vistos[x.id]; return !v ? 1 : v.n === 0 ? 0 : 1 + Math.min(v.n, 3); };
  return lista.map(x => [k(x), (vistos[x.id] || { t: 0 }).t, r(), x]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).slice(0, n).map(x => x[3]);
}
// Simulacro: reparte las preguntas por igual entre los temas (el reparto real no se publica).
function armarSimulacro(azar) {
  const r = azar || Math.random, mez = a => a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), por = TEMAS.map(t => mez(PREGS.filter(p => p.tema === t.id))), o = [];
  for (let i = 0; o.length < EXAMEN.n; i++) por.forEach(l => { if (l[i] && o.length < EXAMEN.n) o.push(l[i]); });
  return mez(o).map(p => ({ id: p.id, ops: p.ops.length === 2 ? p.ops.slice().sort().reverse() : mez(p.ops) }));
}
if (typeof module !== 'undefined') module.exports = { EXAMEN, TEMAS, PREGS, ENTREVUE, VERIFICAR, elegir, armarSimulacro };
