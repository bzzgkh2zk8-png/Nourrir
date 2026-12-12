import json,unicodedata,re,sys
def norm(s): return re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).strip()
a=json.load(open('../alim.json')); G=a['groups']
seen={norm(i['n']) for i in a['items']}
SEAS={ 'Fraise':[4,5,6],'Fraise gariguette':[4,5,6],'Framboise noire':[6,7,8],'Cerise burlat':[5,6],'Cerise griotte':[6,7],'Abricot de Provence':[6,7,8],'Mirabelle de Nancy':[8,9],'Prune d\'Agen':[8,9],'Quetsche':[8,9,10],'Groseille rouge':[6,7,8],'Groseille blanche':[6,7,8],'Mûre sauvage':[8,9,10],'Poire Comice':[9,10,11,12],'Pomme Reinette':[10,11,12,1,2],'Pomme Boskoop':[10,11,12,1,2,3],'Raisin chasselas':[8,9,10],'Figue de Solliès':[8,9,10],'Figue violette':[8,9,10],'Nèfle':[10,11,12],'Coing':[10,11,12],'Rhubarbe':[3,4,5,6],'Asperge blanche':[4,5,6],'Asperge violette':[4,5,6],'Salsifis':[10,11,12,1,2,3],'Scorsonère':[10,11,12,1,2,3],'Topinambour':[10,11,12,1,2,3],'Panais':[10,11,12,1,2,3],'Rutabaga':[10,11,12,1,2,3],'Navet':[10,11,12,1,2,3,4,5],'Potimarron':[9,10,11,12],'Potiron':[9,10,11,12],'Courge butternut':[9,10,11,12,1],'Tomate':[6,7,8,9],'Tomate cerise':[6,7,8,9],'Tomate cœur de bœuf':[7,8,9],'Courgette ronde':[6,7,8,9],'Courgette jaune':[6,7,8,9],'Aubergine blanche':[7,8,9],'Poivron rouge':[7,8,9,10],'Poivron vert':[7,8,9,10],'Poivron jaune':[7,8,9,10],'Piment d\'Espelette':[8,9,10],'Haricot vert':[6,7,8,9],'Petit pois':[5,6,7],'Pois gourmand':[5,6,7],'Fève fraîche':[5,6,7],'Girolle':[6,7,8,9,10],'Cèpe':[8,9,10,11],'Trompette de la mort':[8,9,10,11],'Morille':[3,4,5],'Mâche':[10,11,12,1,2,3],'Roquette':[3,4,5,6,9,10],'Oseille':[3,4,5,6,7],'Pissenlit':[3,4,5],'Ail des ours':[3,4,5],'Ortie':[3,4,5,6],'Salicorne':[6,7,8,9],'Pourpier':[6,7,8,9],'Endive rouge':[11,12,1,2,3],'Trévise':[10,11,12,1,2,3],'Scarole':[9,10,11,12,1,2],'Carotte fane':[5,6,7],'Radis rose':[4,5,6,9,10],'Radis noir':[10,11,12,1,2,3],'Chou kale':[10,11,12,1,2,3],'Chou de Milan':[10,11,12,1,2,3],'Chou-fleur romanesco':[9,10,11,12],'Maïs doux':[7,8,9,10],'Artichaut poivrade':[5,6,7,8,9],'Oignon nouveau':[4,5,6,7]}
vegG={'Fruits','Légumes','Légumineuses','Champignons & algues','Noix & graines','Épices & herbes'}
out=[];n=0
for line in open('foods.txt',encoding='utf8'):
    line=line.strip()
    if not line or line.startswith('#'): continue
    g,rest=line.split('|',1)
    if g not in G: sys.exit('groupe inconnu '+g)
    gi=G.index(g)
    for ent in rest.split('|'):
        if ';' in ent: nm,en=ent.split(';',1)
        else: nm,en=ent,''
        nm=nm.strip()
        k=norm(nm)
        if not nm or k in seen: continue
        seen.add(k); n+=1
        it={'i':'x%04d'%n,'c':1,'n':nm,'g':gi,'p':[],'t':({'en':en.strip()} if en.strip() else {}),'X':1}
        if nm in SEAS: it['m']=SEAS[nm]
        if g in vegG: it['V']=1
        out.append(it)
json.dump(out,open('../alim_extra.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'nouveaux aliments')
import collections;print(collections.Counter(G[i['g']] for i in out))
