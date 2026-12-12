/* Archéologie expérimentale : époques, arrivée des aliments, substituts, bibliographie.
   Niveaux de confiance : A = attesté par un texte ou une fouille ; B = admis par la plupart des historiens ; C = tradition ou débat. */
window.ARCH = (function () {
  const W = t => "https://fr.wikipedia.org/wiki/" + encodeURIComponent(t).replace(/%2F/g, "/").replace(/%27/g, "'").replace(/%28/g, "(").replace(/%29/g, ")");

  // Bibliographie : sources primaires (textes de l'époque) et secondaires (historiens)
  const SRC = {
    apicius: { t: "Apicius, De re coquinaria (recueil romain tardif, IVe-Ve s.), éd. J. André, Les Belles Lettres, 1965", k: "primaire", u: W("Apicius") },
    caton: { t: "Caton l'Ancien, De agricultura (IIe s. av. J.-C.)", k: "primaire", u: W("Caton l'Ancien") },
    archestrate: { t: "Archestrate, Hedypatheia (IVe s. av. J.-C.), fragments cités par Athénée", k: "primaire", u: W("Archestrate") },
    athenee: { t: "Athénée de Naucratis, Deipnosophistes (IIIe s.)", k: "primaire", u: W("Athénée de Naucratis") },
    herodote: { t: "Hérodote, Histoires, livre II (Égypte)", k: "primaire", u: W("Hérodote") },
    pline: { t: "Pline l'Ancien, Histoire naturelle (Ier s.)", k: "primaire", u: W("Pline l'Ancien") },
    viandier: { t: "Taillevent, Le Viandier (XIVe s.), éd. Pichon et Vicaire, 1892 ; éd. T. Scully, 1988", k: "primaire", u: W("Taillevent") },
    menagier: { t: "Le Ménagier de Paris (vers 1393), éd. Brereton et Ferrier, Oxford, 1981", k: "primaire" },
    platina: { t: "Platina, De honesta voluptate et valetudine (vers 1470)", k: "primaire", u: W("Platina") },
    scappi: { t: "Bartolomeo Scappi, Opera dell'arte del cucinare (1570)", k: "primaire", u: W("Bartolomeo Scappi") },
    varenne: { t: "La Varenne, Le Cuisinier françois (1651)", k: "primaire", u: W("François Pierre de La Varenne") },
    massialot: { t: "Massialot, Le Cuisinier roïal et bourgeois (1691)", k: "primaire", u: W("François Massialot") },
    menon: { t: "Menon, La Cuisinière bourgeoise (1746)", k: "primaire" },
    parmentier: { t: "A.-A. Parmentier, Examen chymique des pommes de terre (1773)", k: "primaire", u: W("Antoine-Augustin Parmentier") },
    careme: { t: "A. Carême, L'Art de la cuisine française au XIXe siècle (1833-1847)", k: "primaire", u: W("Marie-Antoine Carême") },
    brillat: { t: "Brillat-Savarin, Physiologie du goût (1825)", k: "primaire", u: W("Jean Anthelme Brillat-Savarin") },
    escoffier: { t: "A. Escoffier, Le Guide culinaire (1903)", k: "primaire", u: W("Auguste Escoffier") },
    mathiot: { t: "Ginette Mathiot, Je sais cuisiner (1932)", k: "primaire" },
    bottero95: { t: "J. Bottéro, Textes culinaires mésopotamiens, Eisenbrauns, 1995 (tablettes de la Yale Babylonian Collection)", k: "secondaire", u: W("Jean Bottéro") },
    bottero02: { t: "J. Bottéro, La plus vieille cuisine du monde, Louis Audibert, 2002", k: "secondaire", u: W("Jean Bottéro") },
    flandrin: { t: "J.-L. Flandrin et M. Montanari (dir.), Histoire de l'alimentation, Fayard, 1996", k: "secondaire", u: W("Jean-Louis Flandrin") },
    laurioux: { t: "B. Laurioux, Manger au Moyen Âge, Hachette, 2002", k: "secondaire", u: W("Cuisine médiévale") },
    dalby: { t: "A. Dalby, Food in the Ancient World from A to Z, Routledge, 2003", k: "secondaire" },
    crosby: { t: "A. W. Crosby, The Columbian Exchange, 1972", k: "secondaire", u: W("Échange colombien") },
    shubayqa: { t: "A. Arranz-Otaegui et al., « Archaeobotanical evidence reveals the origins of bread 14,400 years ago in northeastern Jordan », PNAS, 2018", k: "secondaire", u: "https://doi.org/10.1073/pnas.1801071115" },
    expe: { t: "Archéologie expérimentale : reconstituer un geste ou un objet pour tester une hypothèse (principes et limites)", k: "secondaire", u: W("Archéologie expérimentale") },
    wrome: { t: "Cuisine de la Rome antique (article de synthèse)", k: "secondaire", u: W("Cuisine de la Rome antique") },
    wgrece: { t: "Cuisine de la Grèce antique (article de synthèse)", k: "secondaire", u: W("Cuisine de la Grèce antique") },
    wmed: { t: "Cuisine médiévale (article de synthèse)", k: "secondaire", u: W("Cuisine médiévale") },
  };

  // Époques (même noms que le filtre « Époque » des recettes)
  const ERAS = [
    { n: "Préhistoire", d: "jusqu'à environ 3000 av. J.-C.", s: "Cueillette, chasse, pêche, puis premières céréales cultivées. Le feu est maîtrisé de longue date. Aucun texte : tout vient des fouilles (foyers, os, graines, poteries).",
      ok: ["Gibier, poisson, œufs", "Fruits à coque, baies, racines", "Céréales sauvages puis blé, orge (Néolithique)", "Miel", "Sel (à partir du Néolithique)"],
      no: ["Sucre, café, thé", "Huile d'olive pressée (apparaît plus tard)", "Pain levé", "Fromage affiné (lait et poterie : Néolithique)"],
      te: ["Cuisson sur braises ou sur pierre chaude", "Cuisson en fosse tapissée de feuilles ou de pierres", "Séchage, fumage", "Poterie (cuisson à l'eau), meules"],
      pr: "Cuire une galette de farine d'orge ou de blé sur une pierre chauffée au feu. Noter : température de la pierre, durée, texture, goût. Comparer avec une poêle sèche.",
      src: ["shubayqa", "flandrin", "expe"] },
    { n: "Antiquité : Mésopotamie et Égypte", d: "env. 3000 – 500 av. J.-C.", s: "Premières villes, premiers textes. Les tablettes cunéiformes de Yale (vers 1750 av. J.-C.) sont les plus anciennes recettes connues. En Égypte, pain et bière sont la base, connus par les tombes et les papyrus.",
      ok: ["Orge, engrain, amidonnier, blé", "Lentilles, pois chiches, fèves", "Oignon, ail, poireau, laitue", "Dattes, figues, raisin", "Mouton, chèvre, bœuf, canard, oie", "Bière, huile de sésame, graisses animales"],
      no: ["Citron et agrumes", "Poivre noir (rare)", "Poulet (arrive plus tard)", "Pomme de terre, tomate, piment", "Sucre de canne"],
      te: ["Four à pain en argile, galettes", "Brasserie (pain-bière)", "Mortier, meule", "Fonds à base de graisse et d'alliacées"],
      pr: "Cuire un ragoût d'agneau avec poireau, ail et oignon, sans épices ni sucre, et noter ce que la graisse et les alliacées apportent seuls.",
      src: ["bottero95", "bottero02", "herodote", "flandrin"] },
    { n: "Antiquité : Grèce", d: "env. 800 – 150 av. J.-C.", s: "Triade méditerranéenne : blé et orge, olive, vigne. Les poètes et les médecins décrivent les repas ; Archestrate rédige un poème gastronomique au IVe siècle av. J.-C.",
      ok: ["Orge (maza), blé", "Huile d'olive, olives, vin", "Fromage de chèvre et de brebis", "Figues, raisin, grenade", "Poisson frais, sardines, thon", "Lentilles, pois chiches, fèves"],
      no: ["Citron (rare)", "Poulet courant (arrive à l'époque classique)", "Poivre noir (importation rare)", "Sucre", "Pâtes sèches"],
      te: ["Grillades et broche", "Cuisson en feuilles de figuier", "Four en terre", "Mortier de pierre"],
      pr: "Préparer un poisson en feuilles de figuier avec un peu d'origan, comme le conseille Archestrate. Noter l'effet des feuilles sur la chair.",
      src: ["archestrate", "athenee", "wgrece", "dalby"] },
    { n: "Antiquité : Rome", d: "env. 200 av. J.-C. – 476 apr. J.-C.", s: "Cuisine de l'empire : épices importées d'Inde, sauces de poisson (garum, liquamen), sucré-salé. Le recueil attribué à Apicius est la source principale.",
      ok: ["Poivre noir, cumin, coriandre, laser/asa foetida", "Garum et liquamen", "Miel, vin cuit (defrutum, sapa)", "Fromages, œufs, volailles, loir", "Poires, pommes, abricots, pêches", "Pâtes de farine (lagana : galettes)"],
      no: ["Sucre courant", "Tomate, pomme de terre, haricot, maïs", "Pâtes sèches", "Beurre en cuisine (jugé barbare)", "Vrai citron courant (arrive tard)"],
      te: ["Mortier (pilage des sauces)", "Cuisson en terre et en bronze", "Four à pain", "Conserves au sel, au miel, à l'huile"],
      pr: "Faire une sauce poivrée au vin cuit, miel et vinaigre (type Apicius) et goûter chaud puis froid. Noter l'équilibre sucré, salé, acide.",
      src: ["apicius", "caton", "pline", "wrome", "dalby"] },
    { n: "Moyen Âge", d: "476 – 1492", s: "Recueils du XIVe siècle (Viandier, Ménagier de Paris). Épices chères (gingembre, cannelle, safran), sucre en luxe, verjus, amandes. Le calendrier religieux impose les jours maigres.",
      ok: ["Gingembre, cannelle, clou, safran, poivre, graines de paradis", "Verjus, vinaigre, amandes, lait d'amande", "Pois, fèves, lentilles, navet, chou", "Riz (luxe), sucre (luxe)", "Sarrasin (fin du Moyen Âge)", "Épinard, aubergine (via l'Espagne arabe)"],
      no: ["Tomate, pomme de terre, haricot, maïs, piment", "Dinde, chocolat, vanille", "Café, thé", "Pâte feuilletée telle qu'on la connaît"],
      te: ["Marmite sur cheminée, broche", "Four banal", "Mortier et tamis (potages liés au pain)", "Cuisson au bain-marie rare"],
      pr: "Lier une sauce avec du pain trempé et des épices (cameline), sans farine ni roux. Comparer la texture avec une sauce moderne.",
      src: ["viandier", "menagier", "laurioux", "wmed", "flandrin"] },
    { n: "Renaissance", d: "XVe – XVIe siècles", s: "Textes italiens (Platina, Scappi). Arrivée des plantes d'Amérique, d'abord comme curiosités. Le sucre, les agrumes et les artichauts gagnent les tables.",
      ok: ["Dinde, maïs, haricot, tomate (curiosités)", "Orange douce, artichaut, chou-fleur", "Sucre plus courant", "Pâtes et gnocchi", "Salades assaisonnées", "Fourchette (à partir de la fin du XVIe en France)"],
      no: ["Pomme de terre en cuisine courante", "Café, thé", "Vanille en cuisine", "Fraise cultivée moderne"],
      te: ["Four à bois, pâtés en croûte", "Broche mécanique", "Distillation", "Pâtisserie au sucre"],
      pr: "Rôtir une volaille à la broche en l'arrosant, puis la servir avec une sauce verte aux herbes et au pain.",
      src: ["platina", "scappi", "crosby", "flandrin"] },
    { n: "XVIIe siècle", d: "1600 – 1700", s: "La cuisine française se fixe : sauces liées au roux, bouquets garnis, légumes frais (petits pois, asperges). Café et chocolat entrent à la cour.",
      ok: ["Petits pois frais, asperges, champignons", "Beurre, crème, farine (roux)", "Chocolat et café (boissons)", "Dinde, haricot, maïs dans le Sud-Ouest", "Sucre en confiserie"],
      no: ["Pomme de terre en cuisine courante", "Vanille en pâtisserie courante", "Fraise cultivée moderne", "Pâtes sèches industrielles"],
      te: ["Fourneau à potager (braises)", "Fonds, jus, coulis", "Tamis et chinois", "Four à pâtisserie"],
      pr: "Faire un roux léger et lier un bouillon de légumes, comme dans La Varenne. Noter ce que le roux change à la bouche.",
      src: ["varenne", "massialot", "flandrin"] },
    { n: "XVIIIe siècle", d: "1700 – 1789", s: "Cuisine bourgeoise (Menon), crèmes, soufflés, desserts. La pomme de terre est promue par Parmentier. La tomate se répand en Provence. Sucre des Antilles moins cher.",
      ok: ["Pomme de terre (promotion)", "Tomate (Provence)", "Chocolat, café, thé", "Sucre moins cher", "Fraise cultivée (Frézier, 1714)", "Ananas (serres)"],
      no: ["Levure chimique", "Sucre de betterave", "Conserves industrielles", "Cuisinière à gaz"],
      te: ["Fourneau en fonte", "Moules à pâtisserie", "Bain-marie, étuvée", "Glace (sorbetières)"],
      pr: "Pocher des blancs en neige dans du lait, comme pour des œufs à la neige. Observer la tenue des blancs selon le sucre.",
      src: ["menon", "parmentier", "crosby", "flandrin"] },
    { n: "XIXe siècle", d: "1789 – 1900", s: "Restaurants, cuisine classique (Carême, Escoffier). Conserve (Appert, 1810), sucre de betterave (1810-1812), levure chimique, pomme de terre généralisée, cuisinière en fonte.",
      ok: ["Pomme de terre courante", "Sucre de betterave", "Conserves (Appert)", "Levure chimique", "Chocolat en tablette (1828 et suivantes)", "Vanille cultivée (Réunion, 1841)"],
      no: ["Gaz de ville dans toutes les cuisines", "Réfrigérateur domestique", "Four électrique", "Micro-ondes"],
      te: ["Cuisinière à charbon", "Batterie en cuivre", "Mise en place en brigade", "Glace de ménage"],
      pr: "Monter une hollandaise au bain-marie. Noter la température où elle tranche et comment la rattraper.",
      src: ["careme", "brillat", "escoffier", "flandrin"] },
    { n: "XXe siècle", d: "1900 – 2000", s: "Cuisine ménagère et industrielle : réfrigérateur, surgélation, nouvelle cuisine des années 1970, cuisines du monde, plats préparés.",
      ok: ["Réfrigérateur, congélateur", "Gaz, électricité, micro-ondes", "Fruits tropicaux toute l'année (kiwi, avocat…)", "Épices et sauces du monde", "Huile de tournesol, margarine"],
      no: [],
      te: ["Cuisinière à gaz, four thermostat", "Autocuiseur", "Robot ménager", "Cuisson sous vide (fin du siècle)"],
      pr: "Refaire une recette de ménage (gâteau au yaourt) et noter ce que la tradition de la mesure au pot change.",
      src: ["mathiot", "escoffier", "flandrin"] },
  ];

  // intro / usage : indices dans ERAS ; usage = époque où l'aliment devient courant en cuisine française
  // k = mots-clés (regex sur le nom normalisé sans accents) ; subs = substituts d'époque
  const IN = [
    { n: "Tomate", k: "tomate|tomconc|concentre de tomate|coulis de tomate", i: 5, u: 7, note: "Introduite en Europe au XVIe siècle, d'abord plante d'ornement. Entre dans la cuisine française surtout aux XVIIIe-XIXe siècles.", subs: ["verjus", "oseille", "grenade", "cerises aigres", "citron ou vinaigre"], src: ["crosby", "flandrin"] },
    { n: "Pomme de terre", k: "pomme de terre|pdt|patate", i: 5, u: 8, note: "Arrive en Europe au XVIe siècle ; longtemps méfiance, usage fourrager. Promue par Parmentier à la fin du XVIIIe siècle, courante au XIXe.", subs: ["panais", "navet", "châtaigne", "rave", "pois"], src: ["parmentier", "crosby", "flandrin"] },
    { n: "Maïs, polenta", k: "mais|polenta|semoule de mais", i: 5, u: 7, note: "Importé au XVIe siècle ; devient base de la polenta (Italie) et des millas (Sud-Ouest) aux XVIIe-XVIIIe.", subs: ["millet", "orge", "épeautre", "sarrasin (à partir du Moyen Âge)"], src: ["crosby"] },
    { n: "Haricot (commun, vert, blanc, rouge)", k: "haricot|flageolet|lingot|cassoulet", i: 5, u: 7, note: "Le haricot commun vient d'Amérique (XVIe siècle). Avant lui : fève, dolique à œil noir, pois chiche, lentille.", subs: ["fève", "pois chiche", "lentille", "dolique à œil noir"], src: ["crosby", "flandrin"] },
    { n: "Piment, poivron, paprika, Espelette, harissa", k: "piment|poivron|paprika|espelette|harissa|cayenne|chili", i: 5, u: 7, note: "Piment et poivron arrivent d'Amérique au XVIe siècle. Le piquant venait avant du poivre, du gingembre, de la moutarde et du raifort.", subs: ["poivre noir", "poivre long", "gingembre", "moutarde", "raifort"], src: ["crosby", "flandrin"] },
    { n: "Courges, potiron, courgette", k: "courge|potiron|citrouille|courgette|butternut|potimarron|giraumon|patisson", i: 5, u: 8, note: "Les courges du genre Cucurbita viennent d'Amérique. Les Romains utilisaient la gourde (calebasse). La courgette telle qu'on la connaît est une sélection italienne tardive.", subs: ["gourde (calebasse)", "concombre", "navet", "melon"], src: ["crosby", "dalby"] },
    { n: "Dinde", k: "dinde|dindon", i: 5, u: 6, note: "Rapportée d'Amérique au XVIe siècle ; sert d'abord aux tables nobles.", subs: ["oie", "chapon", "poularde", "paon"], src: ["crosby", "flandrin"] },
    { n: "Chocolat, cacao", k: "chocolat|cacao|choco", i: 5, u: 8, note: "Connu des Espagnols au XVIe siècle ; boisson de cour en France au XVIIe. Le chocolat solide et la pâtisserie au chocolat se développent au XIXe siècle.", subs: ["amande", "miel et épices", "caroube (cuisine moderne)"], src: ["crosby", "flandrin"] },
    { n: "Vanille", k: "vanille", i: 5, u: 8, note: "Plante mexicaine ; l'usage culinaire courant date du XIXe siècle, après la pollinisation manuelle (Réunion, 1841).", subs: ["cannelle", "zeste de citron", "eau de rose", "clou de girofle"], src: ["crosby"] },
    { n: "Café", k: "cafe", i: 6, u: 7, note: "Arrive en Europe au XVIIe siècle (Marseille, Paris) ; cafés au XVIIIe siècle.", subs: ["chicorée (plus tard)", "orge grillée"], src: ["flandrin"] },
    { n: "Sucre de canne", k: "sucre|cassonade|sucre glace|vergeoise", i: 4, u: 8, note: "Épice de luxe au Moyen Âge, vendu en pains. Se généralise avec les Antilles (XVIIIe siècle) puis la betterave (1810-1812).", subs: ["miel", "raisiné (moût cuit)", "vin cuit", "dattes", "figues", "sirop de raisin"], src: ["flandrin", "laurioux"] },
    { n: "Pâtes", k: "pates|lasagne|gnocchi|spaghetti|macaroni|vermicelle", i: 4, u: 5, note: "Pâtes sèches attestées en Sicile au XIIe siècle. Les Romains faisaient des galettes de pâte (lagana), pas des pâtes sèches.", subs: ["galette de farine", "bouillie de semoule", "boulettes de pâte"], src: ["flandrin", "laurioux"] },
    { n: "Riz", k: "riz", i: 3, u: 5, note: "Connu des Romains comme denrée de luxe, surtout médicinale. Culture européenne au Moyen Âge (Espagne arabe, puis Italie). Plat cher pendant des siècles.", subs: ["orge mondé", "épeautre", "semoule", "boulgour"], src: ["pline", "laurioux"] },
    { n: "Aubergine", k: "aubergine", i: 4, u: 7, note: "Introduite via le monde arabe au Moyen Âge, cuisine courante en Provence au XVIIIe siècle.", subs: ["champignons", "courge (à partir de la Renaissance)", "artichaut"], src: ["laurioux", "flandrin"] },
    { n: "Épinard", k: "epinard", i: 4, u: 4, note: "Connu en Europe à partir du XIe-XIIe siècle via l'Espagne arabe.", subs: ["blette", "oseille", "arroche", "bette"], src: ["laurioux"] },
    { n: "Artichaut", k: "artichaut", i: 5, u: 5, note: "Cultivé en Italie au XVe siècle, gagne la France au XVIe. Avant : le cardon.", subs: ["cardon", "chou", "asperge"], src: ["flandrin"] },
    { n: "Chou-fleur", k: "chou-fleur|chou fleur", i: 5, u: 6, note: "Variété venue d'Orient, cultivée en Europe à partir du XVIe siècle.", subs: ["chou vert", "navet", "rave"], src: ["flandrin"] },
    { n: "Citron", k: "citron|citron vert|cedrat", i: 3, u: 4, note: "Le cédrat est connu dans l'Antiquité ; le citron se diffuse par le monde arabe au Moyen Âge.", subs: ["verjus", "vinaigre", "jus d'oseille"], src: ["dalby", "laurioux"] },
    { n: "Orange", k: "orange|clementine|mandarine", i: 4, u: 6, note: "L'orange amère arrive au Moyen Âge via le monde arabe ; l'orange douce se diffuse aux XVe-XVIe siècles. Mandarine et clémentine sont du XIXe siècle.", subs: ["verjus", "citron", "grenade"], src: ["laurioux", "flandrin"] },
    { n: "Carotte (orange)", k: "carotte", i: 6, u: 6, note: "Les carottes anciennes étaient blanches, jaunes ou violettes. La carotte orange moderne se fixe aux Pays-Bas au XVIIe siècle selon la tradition.", subs: ["panais", "navet", "betterave"], src: ["flandrin"] },
    { n: "Fraise (cultivée)", k: "fraise", i: 7, u: 8, note: "La fraise des bois est ancienne ; la grosse fraise cultivée naît de croisements au XVIIIe siècle (Frézier, 1714).", subs: ["fraises des bois", "framboises", "cerises"], src: ["flandrin"] },
    { n: "Ananas", k: "ananas", i: 6, u: 8, note: "Connu au XVIe siècle, cultivé en serre au XVIIIe, courant au XIXe.", subs: ["coings", "poires", "pommes"], src: ["flandrin"] },
    { n: "Banane", k: "banane", i: 8, u: 9, note: "Connue par des récits de voyage ; consommée en France à partir de la fin du XIXe siècle.", subs: ["figues", "dattes", "pommes"], src: ["flandrin"] },
    { n: "Kiwi, avocat", k: "kiwi|avocat", i: 9, u: 9, note: "Arrivent en cuisine française au XXe siècle (kiwi vers 1960-1970).", subs: ["poires", "concombre"], src: ["flandrin"] },
    { n: "Tournesol (huile)", k: "huile de tournesol", i: 5, u: 9, note: "Plante d'ornement au XVIe siècle ; huile alimentaire industrielle au XIXe-XXe siècle.", subs: ["huile d'olive", "huile de noix", "huile de colza", "saindoux", "beurre"], src: ["crosby", "flandrin"] },
    { n: "Cacahuète, arachide", k: "cacahuete|arachide", i: 5, u: 8, note: "Arrive d'Amérique, longtemps rare en Europe.", subs: ["noisettes", "amandes", "noix"], src: ["crosby"] },
    { n: "Topinambour", k: "topinambour", i: 6, u: 7, note: "Importé d'Amérique du Nord au début du XVIIe siècle.", subs: ["navet", "panais", "salsifis"], src: ["crosby"] },
    { n: "Petits pois frais", k: "petits pois|petitspois", i: 5, u: 6, note: "Les pois secs sont très anciens ; les petits pois frais deviennent une mode à la cour de Louis XIV.", subs: ["pois secs cassés", "fèves fraîches"], src: ["flandrin", "varenne"] },
    { n: "Sarrasin", k: "sarrasin", i: 4, u: 5, note: "Céréale venue d'Asie, arrive en Europe au Moyen Âge (XIVe-XVe siècles).", subs: ["millet", "orge", "épeautre"], src: ["laurioux"] },
    { n: "Beurre", k: "beurre", i: 1, u: 4, note: "Peu utilisé en cuisine dans le monde grec et romain, qui préfère huile d'olive et saindoux. Courant au nord de la France au Moyen Âge.", subs: ["huile d'olive", "saindoux", "graisse d'oie"], src: ["dalby", "laurioux"] },
    { n: "Levure chimique, bicarbonate", k: "levure chimique|bicarbonate", i: 8, u: 8, note: "Poudre levante industrielle du XIXe siècle. Avant : levain, œufs montés, levure de bière.", subs: ["levain", "levure de bière", "œufs en neige"], src: ["flandrin"] },
    { n: "Maïzena (fécule de maïs)", k: "maizena|fecule", i: 8, u: 9, note: "Produit industriel du milieu du XIXe siècle.", subs: ["amidon de blé", "farine", "jaunes d'œufs"], src: ["flandrin"] },
    { n: "Mozzarella", k: "mozzarella", i: 5, u: 6, note: "Mentionnée par Scappi en 1570 ; fromage de bufflonne.", subs: ["fromage frais", "caillé"], src: ["scappi"] },
    { n: "Sauce soja", k: "sauce soja|tofu|soja", i: 7, u: 9, note: "Connue en Europe par les marchands hollandais aux XVIIe-XVIIIe siècles ; courante au XXe.", subs: ["sauce de poisson", "anchois", "sel et jus de viande"], src: ["flandrin"] },
    { n: "Curry en poudre, pâte de curry", k: "curry", i: 8, u: 9, note: "Mélange anglo-indien du XVIIIe-XIXe siècle.", subs: ["gingembre", "safran", "poivre", "cumin"], src: ["flandrin"] },
    { n: "Pesto", k: "pesto", i: 8, u: 9, note: "Sauce génoise formalisée au XIXe siècle.", subs: ["moretum (ail, fromage, herbes)", "ail pilé aux herbes"], src: ["apicius"] },
    { n: "Pâte feuilletée", k: "pate feuilletee|feuilletage", i: 6, u: 7, note: "Le feuilletage est attesté dans les livres du XVIIe siècle ; l'origine reste débattue.", subs: ["pâte brisée", "pâte à l'huile", "pain azyme"], src: ["varenne"] },
    { n: "Gélatine en feuilles", k: "gelatine", i: 7, u: 8, note: "Avant la gélatine industrielle, les gelées se font avec pieds de veau, couennes et ichtyocolle.", subs: ["pieds de veau", "couenne", "colle de poisson"], src: ["flandrin"] },
  ];

  // Ingrédients disparus ou introuvables : comment les remplacer
  const LOST = [
    { n: "Garum / liquamen", e: 3, note: "Sauce de poissons fermentés, base de la cuisine romaine. Disparu sous cette forme.", subs: ["colatura di alici (Cetara)", "anchois pilés", "nuoc-mâm de qualité", "sauce de poisson"], src: ["apicius", "dalby"], u: W("Garum") },
    { n: "Laser / silphium", e: 3, note: "Plante possiblement éteinte dès l'Antiquité. Apicius le remplace déjà par l'asa foetida.", subs: ["asa foetida (en pincée)", "ail et poireau"], src: ["apicius", "pline"], u: W("Silphium") },
    { n: "Defrutum, sapa, passum", e: 3, note: "Moûts de raisin réduits (vin cuit) ou vin de raisins secs, très employés par Apicius.", subs: ["vin cuit", "mélasse de raisin", "sirop de raisin", "vin liquoreux + miel"], src: ["apicius", "dalby"] },
    { n: "Verjus", e: 4, note: "Jus de raisins non mûrs, base de nombreuses sauces médiévales.", subs: ["jus de citron + vin blanc", "vinaigre doux", "jus de raisin vert"], src: ["viandier", "laurioux"], u: W("Verjus") },
    { n: "Graines de paradis (maniguette)", e: 4, note: "Épice piquante, prisée au Moyen Âge, aujourd'hui rare.", subs: ["poivre noir", "poivre long", "cardamome en pointe"], src: ["viandier", "laurioux"] },
    { n: "Poivre long", e: 3, note: "Très prisé dans l'Antiquité et au Moyen Âge, encore en vente chez les épiciers spécialisés.", subs: ["poivre noir + un peu de cannelle"], src: ["apicius", "laurioux"], u: W("Poivre long") },
    { n: "Lait d'amande", e: 4, note: "Remplace le lait et les œufs les jours maigres au Moyen Âge.", subs: ["amandes en poudre délayées dans de l'eau chaude puis filtrées"], src: ["viandier", "laurioux"] },
    { n: "Blés anciens : engrain, amidonnier, épeautre", e: 1, note: "Céréales de l'Antiquité, encore disponibles en petite quantité.", subs: ["épeautre", "petit épeautre", "orge mondé"], src: ["bottero95", "flandrin"], u: W("Épeautre") },
    { n: "Cervoise / bière sans houblon", e: 4, note: "Boisson fermentée de céréales, sans houblon avant le Moyen Âge tardif.", subs: ["bière blonde sans houblon amer", "jus de céréales fermenté (kvas)"], src: ["laurioux"], u: W("Cervoise") },
    { n: "Hypocras", e: 4, note: "Vin sucré et épicé, très présent aux banquets.", subs: ["vin rouge, miel, cannelle, gingembre, poivre"], src: ["viandier", "menagier"], u: W("Hypocras") },
  ];

  // Moteur : repère les anachronismes dans une recette pour une époque donnée
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function check(r, eraIdx, nameOf) {
    const out = [], seen = new Set();
    (r.i || []).forEach(([id]) => {
      const nm = norm(nameOf(id)), idn = norm(id);
      IN.forEach((e, j) => {
        if (seen.has(j)) return;
        const re = new RegExp("(^|[^a-z])(" + e.k + ")([^a-z]|$)");
        if (re.test(nm) || re.test(idn)) {
          if (eraIdx < e.i) { seen.add(j); out.push({ e, lvl: "absent", nm: nameOf(id) }); }
          else if (eraIdx < e.u) { seen.add(j); out.push({ e, lvl: "rare", nm: nameOf(id) }); }
        }
      });
    });
    return out;
  }
  const ERAIDX = {}; ERAS.forEach((e, i) => { ERAIDX[e.n] = i; });
  return { SRC, ERAS, IN, LOST, check, ERAIDX, W };
})();
