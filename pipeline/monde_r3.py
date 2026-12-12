from monde_r2 import R, r

# ───────── AMÉRIQUES ─────────
r("w-chili-con-carne","Chili con carne","Plat",4,15,60,1,"p","États-Unis","Le chili con carne est un ragoût de bœuf épicé aux haricots, associé au Texas.",
 {"boeuf":500,"oignon":200,"ail":4,"l-poivron-rouge":150,"tomconc":400,"l-haricots-rouges-en-boite":300,"cumin":4,"l-paprika-fume":6,"l-piment-poudre":2,"huile":20,"sel":5,"riz":280},
 ["Faire revenir oignon, ail et poivron 5 min, puis la viande hachée 6 min en émiettant.","Ajouter épices, tomates et 150 mL d'eau, mijoter 35 min.","Ajouter les haricots rouges rincés, cuire 10 min.","Servir avec du riz."])
r("w-tacos-boeuf","Tacos de bœuf aux haricots noirs","Plat",4,20,20,1,"p","Mexique","Les tacos, tortilla garnie, sont à la base de la cuisine de rue mexicaine ; les garnitures varient à l'infini.",
 {"boeuf":500,"l-tortilla-mais":12,"l-haricots-noirs":250,"oignon":100,"l-avocat":2,"l-citron-vert":2,"tomate":250,"cumin":4,"l-paprika-fume":5,"ail":3,"l-coriandre-fraiche":0.5,"huile":20,"sel":4},
 ["Faire revenir l'oignon et l'ail, ajouter la viande hachée, les épices et le sel, cuire 8 min.","Réchauffer les haricots noirs avec un peu d'eau et d'ail, les écraser légèrement.","Préparer une salsa : tomate en dés, coriandre, jus de citron vert, sel.","Chauffer les tortillas à sec, garnir de haricots, viande, salsa et avocat en tranches."])
r("w-enchiladas-poulet","Enchiladas au poulet","Plat",4,25,30,2,"p","Mexique","Les enchiladas sont des tortillas roulées autour d'une garniture et nappées de sauce au piment.",
 {"l-poulet-blanc":450,"l-tortilla-mais":8,"tomconc":400,"oignon":150,"ail":3,"cumin":3,"l-piment-poudre":2,"l-mozzarella":150,"l-mais-conserve":100,"huile":20,"sel":4},
 ["Cuire le poulet 12 min dans l'eau frémissante, l'effilocher.","Réduire tomates, oignon, ail et épices 12 min, mixer.","Rouler le poulet et le maïs dans les tortillas, les ranger dans un plat.","Napper de sauce, couvrir de fromage, gratiner 15 min à 200 °C."])
r("w-ceviche-dorade","Ceviche de dorade","Plat",4,25,0,2,"s","Pérou","Le ceviche, poisson cru « cuit » par le citron vert, est le plat national du Pérou.",
 {"l-dorade":600,"l-citron-vert":6,"oignon":100,"l-piment-frais":8,"l-coriandre-fraiche":0.5,"l-patate-douce":300,"l-mais-conserve":100,"sel":4},
 ["Utiliser un poisson ultra-frais, destiné à être mangé cru (achat le jour même, conservé au froid).","Couper en cubes, mélanger au jus des citrons verts et au sel, laisser mariner 10 à 15 min seulement.","Ajouter oignon rouge en lamelles, piment et coriandre.","Servir aussitôt avec patate douce cuite et maïs."])
r("w-lomo-saltado","Lomo saltado (bœuf sauté à la péruvienne)","Plat",4,15,15,1,"p","Pérou","Le lomo saltado est un sauté de bœuf, d'oignons et de tomates au wok, fruit de la rencontre des cuisines péruvienne et chinoise.",
 {"l-boeuf-tranches":500,"oignon":200,"tomate":300,"l-sauce-soja":40,"vinaigre":20,"ail":3,"cumin":2,"pdt":600,"huile":100,"l-coriandre-fraiche":0.5,"riz":280,"sel":4},
 ["Frire les pommes de terre en bâtonnets, saler.","Saisir le bœuf à feu très vif 2 min, retirer.","Dans la même poêle, faire sauter l'oignon en quartiers et la tomate avec l'ail et le cumin, déglacer sauce soja et vinaigre.","Remettre le bœuf et les frites, mélanger, parsemer de coriandre. Servir avec du riz."])
r("w-moqueca-poisson","Moqueca de poisson","Plat",4,15,25,1,"p","Brésil","La moqueca est un ragoût de poisson au lait de coco et aux poivrons, typique de Bahia et de l'Espírito Santo.",
 {"l-cabillaud":700,"coco":400,"oignon":150,"l-poivron-rouge":200,"tomate":300,"ail":3,"l-citron-vert":1,"l-coriandre-fraiche":0.5,"l-paprika":3,"huile":20,"sel":4,"riz":280},
 ["Mariner le poisson 15 min avec jus de citron vert, ail et sel.","Faire revenir oignon, poivron et tomate dans l'huile 8 min.","Ajouter paprika, lait de coco, mijoter 5 min, ajouter le poisson.","Cuire 8 à 10 min doucement. Servir avec riz et coriandre."])
r("w-picadillo","Picadillo cubain","Plat",4,15,30,1,"p","Cuba","Le picadillo, bœuf haché aux olives, tomates et raisins secs, est un plat familial cubain servi avec du riz.",
 {"boeuf":500,"oignon":150,"l-poivron-rouge":150,"ail":3,"tomconc":300,"l-olives-noires":60,"l-raisins-secs":40,"cumin":3,"l-origan":2,"vinaigre":15,"huile":20,"sel":4,"riz":280},
 ["Faire revenir oignon, poivron et ail, ajouter la viande hachée, cuire 8 min.","Ajouter tomates, cumin, origan, vinaigre, mijoter 15 min.","Ajouter olives et raisins secs, 5 min.","Servir avec le riz."])
r("w-colombo-poulet","Colombo de poulet","Plat",4,20,45,1,"p","Antilles","Le colombo antillais, ragoût parfumé à la poudre de colombo (proche du curry), vient de la cuisine des Indiens arrivés aux Antilles.",
 {"l-pilon":1000,"l-curry-en-poudre":20,"oignon":200,"ail":4,"pdt":300,"aubergine":300,"courgette":200,"l-citron-vert":1,"l-piment-frais":5,"huile":30,"l-riz-jasmin":280,"sel":5},
 ["Mariner le poulet avec jus de citron vert, ail, curry et sel 1 h.","Dorer à l'huile avec l'oignon, ajouter piment entier et 500 mL d'eau.","Mijoter 20 min, ajouter les pommes de terre en dés, 10 min.","Ajouter aubergine et courgette, cuire 12 min. Servir avec le riz."])
r("w-accras-morue","Accras de morue","Plat",4,20,10,2,"p","Antilles","Les accras, beignets de morue épicés, sont l'amuse-bouche emblématique des Antilles.",
 {"l-morue-salee-dessalee":250,"farine":150,"oeuf":1,"l-oignon-nouveau":1,"ail":2,"persil":0.5,"l-piment-frais":5,"huile":300,"l-levure-chimique":5,"lait":150,"l-citron-vert":1},
 ["Écraser la morue (déjà dessalée) à la fourchette, mélanger avec ail, oignon nouveau, persil et piment hachés.","Ajouter farine, levure, œuf et lait pour une pâte épaisse, laisser reposer 30 min.","Frire par petites cuillerées dans l'huile à 170 °C pendant 3 à 4 min, jusqu'à dorure.","Égoutter, servir avec du citron vert."])
r("w-jambalaya-poulet","Jambalaya au poulet et aux crevettes","Plat",4,20,45,2,"p","États-Unis","Le jambalaya est un riz épicé de Louisiane, héritier de la paella espagnole et de la cuisine créole.",
 {"riz":300,"l-poulet-blanc":350,"l-gambas":250,"l-saucisse-volaille":200,"oignon":200,"l-poivron-rouge":150,"tomate":300,"ail":4,"l-paprika-fume":6,"l-piment-poudre":2,"thym":0.5,"bouillon":8,"huile":30,"sel":4},
 ["Dorer saucisse et poulet en morceaux dans l'huile, retirer.","Faire suer oignon, poivron et ail 5 min, ajouter épices et tomate.","Ajouter le riz, le bouillon et 500 mL d'eau, remettre viandes, couvrir et cuire 20 min.","Ajouter les crevettes 5 min avant la fin."])
r("w-poulet-roti-peruvien","Poulet rôti à la péruvienne","Plat",4,15,60,1,"p","Pérou","Le pollo a la brasa péruvien est un poulet rôti mariné au cumin, au citron vert et aux épices.",
 {"l-poulet-entier":1600,"l-citron-vert":2,"ail":5,"cumin":5,"l-paprika":8,"l-sauce-soja":30,"vinaigre":20,"huile":40,"sel":6,"pdt":800},
 ["Mélanger citron vert, ail pilé, épices, sauce soja, vinaigre, huile et sel, enduire le poulet, mariner au moins 4 h (une nuit idéalement).","Cuire à 200 °C environ 1 h 10, en arrosant ; le jus doit être clair et les cuisses à 74 °C.","Cuire les pommes de terre en quartiers dans le même plat les 40 dernières minutes.","Laisser reposer 10 min avant de découper."])
r("w-mac-and-cheese","Mac and cheese","Plat",4,10,30,1,"p","États-Unis","Les macaronis au fromage sont un plat réconfortant américain, version familiale de pâtes gratinées.",
 {"pates":350,"beurre":40,"farine":40,"lait":600,"l-emmental":200,"l-gruyere-rape":100,"l-muscade":1,"l-chapelure":30,"sel":4,"poivre":1},
 ["Cuire les pâtes 2 min de moins que le temps indiqué.","Faire fondre le beurre, ajouter la farine, cuire 1 min, verser le lait en fouettant, épaissir 6 min.","Hors du feu, ajouter fromages, muscade, sel et poivre, mélanger aux pâtes.","Verser dans un plat, saupoudrer de chapelure, gratiner 15 min à 200 °C."])
r("w-poulet-frit-southern","Poulet frit à la américaine","Plat",4,20,25,2,"p","États-Unis","Le poulet frit du sud des États-Unis est mariné au babeurre (ou yaourt) avant d'être enrobé de farine épicée.",
 {"l-pilon":1000,"l-yaourt-nature":300,"farine":200,"l-paprika":8,"ail":3,"l-piment-poudre":1,"sel":6,"huile":400,"l-mais-conserve":150},
 ["Mariner les pilons 4 h dans le yaourt avec ail et sel.","Mélanger la farine, le paprika, le piment et du sel, enrober les pilons.","Frire à 170 °C 12 à 15 min en plusieurs fois, jusqu'à dorure et cuisson à cœur (jus clair).","Égoutter sur du papier absorbant, servir avec du maïs."])
r("w-burger-maison","Burger maison au bœuf","Plat",4,15,15,1,"p","États-Unis","Le hamburger, devenu emblème américain, vient d'une tradition de steaks hachés immigrés d'Allemagne.",
 {"boeuf":600,"oignon":100,"l-cheddar":0,"l-emmental":100,"l-pita":0,"l-salade-verte":1,"tomate":200,"l-cornichons":60,"moutarde":15,"sel":4,"poivre":1,"huile":15,"l-pain-rassis":0},
 ["Former 4 steaks de 150 g, saler et poivrer juste avant la cuisson.","Cuire à la poêle chaude 4 min par face (viande hachée : cuite à cœur, sans trace rose).","Ajouter une tranche d'emmental pour la fonte.","Monter avec salade, tomate, oignon et cornichons dans des petits pains."])

# ───────── EUROPE ─────────
r("w-goulash-boeuf","Goulasch hongrois","Plat",4,20,120,2,"p","Hongrie","Le gulyás est à l'origine un ragoût de bergers hongrois ; le paprika lui donne sa couleur et son goût.",
 {"l-buf-a-braiser":800,"oignon":400,"l-paprika":20,"ail":3,"l-poivron-rouge":150,"tomate":200,"carotte":150,"pdt":400,"cumin":2,"huile":30,"sel":5},
 ["Faire fondre l'oignon dans l'huile 10 min, hors du feu ajouter le paprika (il brûle vite).","Ajouter la viande en cubes, saisir 5 min, ajouter ail, cumin, poivron, tomate et 500 mL d'eau.","Couvrir et mijoter 1 h 30.","Ajouter carottes et pommes de terre, cuire 25 min."])
r("w-boeuf-stroganoff","Bœuf Stroganov","Plat",4,15,20,1,"p","Russie","Plat russe du XIXe siècle, associé à la famille Stroganov : de fines lanières de bœuf nappées d'une sauce à la crème.",
 {"l-boeuf-tranches":500,"champi":300,"oignon":150,"creme":150,"moutarde":15,"l-cornichons":60,"beurre":30,"farine":10,"sel":4,"poivre":1,"riz":280},
 ["Saisir le bœuf en lanières à la poêle très chaude dans la moitié du beurre, 2 min, réserver.","Faire revenir l'oignon, puis les champignons émincés, 8 min.","Ajouter farine, un peu d'eau, la crème et la moutarde, cuire 4 min.","Remettre le bœuf avec les cornichons coupés, chauffer 1 min. Servir avec du riz."])
r("w-borchtch","Bortsch (soupe de betterave)","Soupe",6,25,70,2,"n","Ukraine","Le bortsch est la soupe de betteraves de toute l'Europe de l'Est, plat emblématique de l'Ukraine.",
 {"l-buf-a-braiser":400,"l-betterave-cuite":400,"l-chou-vert":300,"carotte":150,"pdt":300,"oignon":150,"tomconc":60,"vinaigre":20,"laurier":0,"l-laurier":1,"creme":100,"l-aneth":0.5,"sel":6,"huile":20},
 ["Mijoter la viande dans 1,5 L d'eau 45 min en écumant.","Faire revenir oignon, carotte râpée et betterave en dés avec le concentré et le vinaigre.","Ajouter pommes de terre, chou émincé, laurier et la préparation à la viande, cuire 25 min.","Servir avec crème et aneth."])
r("w-pierogi-viande","Pierogi à la viande","Plat",4,40,20,2,"n","Pologne","Les pierogi, raviolis polonais, se garnissent de pommes de terre, de fromage frais ou de viande.",
 {"farine":400,"oeuf":1,"boeuf":300,"oignon":150,"champi":150,"persil":0.5,"beurre":40,"creme":100,"sel":6,"poivre":1},
 ["Pétrir la farine avec l'œuf, du sel et 200 mL d'eau tiède, reposer 30 min.","Cuire la viande hachée avec l'oignon et les champignons, assaisonner, refroidir.","Étaler la pâte, détailler des disques, garnir, souder.","Cuire à l'eau bouillante 4 à 5 min après la remontée, napper de beurre, servir avec la crème."])
r("w-kottbullar","Köttbullar (boulettes suédoises)","Plat",4,25,25,1,"p","Suède","Les köttbullar, boulettes de viande à la sauce crémée, sont le plat suédois le plus connu à l'étranger ; elles s'accompagnent de purée et de confiture d'airelles.",
 {"boeuf":500,"oignon":100,"l-chapelure":50,"lait":100,"oeuf":1,"l-muscade":1,"beurre":40,"farine":25,"creme":150,"bouillon":6,"pdt":800,"sel":5},
 ["Tremper la chapelure dans le lait, mélanger avec la viande, l'oignon haché, l'œuf, la muscade et le sel.","Former des boulettes, les dorer au beurre 8 min, réserver.","Faire un roux avec la farine, ajouter bouillon (300 mL d'eau) et crème, épaissir 5 min.","Remettre les boulettes dans la sauce 5 min. Servir avec la purée."])
r("w-schnitzel","Escalope panée (schnitzel)","Plat",4,15,10,1,"p","Autriche","Le Wiener Schnitzel autrichien est une escalope de veau panée ; la dinde ou le poulet donnent une version simple.",
 {"l-dinde-escalope":600,"farine":60,"oeuf":2,"l-chapelure":120,"beurre":40,"huile":40,"citron":1,"pdt":800,"sel":4},
 ["Aplatir les escalopes finement entre deux feuilles.","Passer dans la farine, l'œuf battu, puis la chapelure.","Frire dans beurre et huile 3 min par face, jusqu'à dorure.","Servir avec du citron et des pommes de terre."])
r("w-bacalhau-bras","Bacalhau à Brás","Plat",4,20,25,2,"n","Portugal","Plat portugais de morue effilochée, de pommes de terre en allumettes et d'œufs brouillés.",
 {"l-morue-salee-dessalee":500,"pdt":500,"oignon":200,"ail":2,"oeuf":6,"l-olives-noires":60,"persil":0.5,"huile":100,"poivre":1},
 ["Faire frire les pommes de terre en fines allumettes à l'huile 4 à 5 min, égoutter.","Faire revenir oignon et ail, ajouter la morue effeuillée, 5 min.","Ajouter les pommes de terre, puis les œufs battus, remuer à feu doux jusqu'à une texture crémeuse.","Parsemer de persil et d'olives."])
r("w-gambas-ajillo","Gambas al ajillo","Plat",4,10,10,1,"p","Espagne","Les gambas à l'ail et au piment sont des tapas classiques, servies encore grésillantes.",
 {"l-gambas":600,"ail":8,"l-piment-frais":6,"huile":100,"persil":0.5,"citron":1,"sel":3,"l-pain-rassis":100},
 ["Chauffer l'huile avec l'ail en lamelles et le piment, 1 à 2 min sans les roussir.","Ajouter les gambas, cuire 2 à 3 min par face, jusqu'à ce qu'elles soient roses.","Saler, ajouter persil et citron.","Servir bien chaud avec du pain pour saucer."])
r("w-paella-poulet-fruits-mer","Paella au poulet et aux fruits de mer","Plat",6,25,45,2,"p","Espagne","La paella naît à Valence ; cette version « mixte » associe poulet et fruits de mer.",
 {"l-riz-rond":400,"l-pilon":600,"l-gambas":300,"l-moules":500,"l-poivron-rouge":150,"tomate":250,"ail":4,"l-safran":0.3,"l-paprika-fume":5,"petitspois":150,"huile":60,"bouillon":8,"sel":5},
 ["Dorer le poulet à l'huile dans une large poêle, ajouter poivron, ail, tomate râpée et paprika.","Ajouter le riz, 1 min, puis 900 mL de bouillon chaud avec le safran.","Cuire 15 min sans remuer, disposer gambas, moules et petits pois, cuire 10 min.","Laisser reposer 5 min, jeter les moules fermées."])
r("w-souvlaki-poulet","Souvlaki de poulet","Plat",4,15,15,1,"p","Grèce","Le souvlaki, brochette de viande marinée, est un plat de rue grec ; on le sert avec pain pita, tomate et tzatziki.",
 {"l-poulet-blanc":600,"citron":1,"huile":40,"l-origan":3,"ail":3,"l-pita":4,"tomate":200,"oignon":80,"l-yaourt-nature":200,"l-concombre":1,"sel":4},
 ["Mariner le poulet en cubes avec citron, huile, origan, ail et sel 1 h minimum.","Piquer sur brochettes, griller 10 à 12 min en tournant.","Préparer le tzatziki : yaourt, concombre râpé et essoré, ail, sel.","Servir dans les pitas avec tomate et oignon."])
r("w-moussaka-agneau","Moussaka à l'agneau","Plat",6,40,60,3,"n","Grèce","La moussaka grecque superpose aubergines, viande hachée et béchamel, puis gratine au four.",
 {"aubergine":800,"l-agneau-epaule":500,"oignon":200,"tomconc":300,"ail":3,"l-cannelle":1,"huile":80,"beurre":50,"farine":50,"lait":500,"oeuf":1,"l-parmesan":50,"sel":6},
 ["Griller les aubergines en tranches huilées 10 min à 220 °C.","Cuire la viande hachée avec oignon, ail, tomates, cannelle, 20 min.","Préparer une béchamel avec beurre, farine, lait, hors du feu ajouter l'œuf et le parmesan.","Monter : aubergines, viande, aubergines, béchamel. Cuire 35 min à 180 °C."])
r("w-fish-and-chips","Fish and chips","Plat",4,20,25,2,"p","Royaume-Uni","Le fish and chips, poisson en beignet et frites épaisses, est un plat emblématique de la cuisine britannique populaire.",
 {"l-cabillaud":600,"farine":200,"l-levure-chimique":5,"l-biere-blonde":200,"pdt":1000,"huile":500,"citron":1,"sel":6,"l-cornichons":40},
 ["Couper les pommes de terre en gros bâtonnets, les blanchir 6 min à l'eau, les sécher.","Mélanger farine, levure, sel et bière pour une pâte épaisse.","Frire les frites une première fois à 160 °C 5 min, puis les finir à 180 °C. Frire le poisson trempé dans la pâte à 180 °C 6 à 8 min.","Égoutter, servir avec du citron."])
r("w-shepherds-pie","Hachis Parmentier d'agneau (shepherd's pie)","Plat",4,25,45,1,"p","Royaume-Uni","Le shepherd's pie britannique est un hachis d'agneau couvert de purée ; au bœuf, il s'appelle cottage pie.",
 {"l-agneau-epaule":500,"pdt":900,"oignon":150,"carotte":150,"petitspois":150,"tomconc":60,"beurre":60,"lait":100,"thym":0.5,"sel":6},
 ["Faire cuire les pommes de terre, les écraser avec beurre et lait.","Faire revenir oignon, carotte, la viande hachée 8 min, ajouter concentré, thym, 150 mL d'eau, mijoter 15 min.","Ajouter les petits pois.","Couvrir de purée, gratiner 20 min à 200 °C."])
r("w-irish-stew","Irish stew d'agneau","Plat",4,20,120,1,"n","Irlande","L'Irish stew est un ragoût rustique d'agneau, de pommes de terre et d'oignons mijoté longuement.",
 {"l-agneau-epaule":800,"pdt":800,"oignon":300,"carotte":200,"thym":0.5,"persil":0.5,"sel":6,"poivre":1},
 ["Placer viande, oignons, carottes dans une cocotte avec thym et sel, couvrir d'eau.","Porter à frémissement, mijoter 1 h.","Ajouter les pommes de terre, cuire 45 min.","Servir avec du persil."])
