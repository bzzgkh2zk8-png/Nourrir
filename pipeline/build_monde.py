import json, re, subprocess, sys
sys.path.insert(0,'/home/claude/enc')
from monde_ing import ING as NI
from monde_r3 import R
# ids existants
js = subprocess.run(['node','-e',"require('/tmp/ld.js');console.log(JSON.stringify([...ING,...ENC.ing].map(x=>[x.id,x.u,x.fl||'']))); "],capture_output=True,text=True).stdout
base = {a:(b,c) for a,b,c in json.loads(js)}
FL = json.loads(subprocess.run(['node','-e',"require('/tmp/ld.js');console.log(JSON.stringify(DIETF))"],capture_output=True,text=True).stdout)
PROF = {"Viandes":[0,1,0,0,3,0,2],"Poissons":[0,2,0,0,3,0,1],"Épices & herbes":[0,1,0,0,1,3,0],"Légumes":[1,1,0,1,1,0,0],"Fruits":[2,0,1,0,0,0,0],
 "Légumineuses & céréales":[0,1,0,0,1,0,0],"Huiles & condiments":[0,2,1,0,3,1,1],"Œufs & laitages":[0,1,1,0,2,0,3]}
ing=[]
for t in NI:
    i,n,c,u,pr,fl,em = t[:7]; pl = t[7] if len(t)>7 else None
    d={"id":i,"n":n,"c":c,"u":u,"pr":pr,"fl":fl,"p":PROF.get(c,[0]*7),"em":em,"light":1}
    if pl: d["pl"]=pl
    ing.append(d); base[i]=(u,fl)
SF_V=["Viande : cuire à cœur, sans trace de rose pour la volaille et la viande hachée. Ne pas laver la viande crue.","Refroidir vite et mettre au frigo dans les 2 h. Réchauffer une seule fois, à cœur."]
SF_F=["Poisson et fruits de mer : très frais, gardés au froid jusqu'à la cuisson ; jeter les coquillages restés fermés après cuisson.","Consommer dans les 24 h après cuisson."]
rec=[];err=[];seen=set()
DROP={'w-poulet-tikka-masala','w-poulet-yassa','w-chili-con-carne','w-fish-and-chips'}
for (rid,n,cat,po,pt,ct,lv,mood,reg,o,ings,steps) in R:
    if rid in DROP: continue
    if rid in seen: err.append("dup "+rid)
    seen.add(rid); I=[]; flags=""
    for k,q in ings.items():
        if q<=0: continue
        if k not in base: err.append(f"{rid}: ingrédient inconnu {k}"); continue
        I.append([k,q]); flags+= (FL.get(k) or base[k][1] or "")
    sf=[]
    if "V" in flags: sf+=SF_V
    if "F" in flags: sf+=SF_F
    d={"id":rid,"n":n,"cat":cat,"po":po,"pt":pt,"ct":ct,"lv":lv,"mood":mood,"reg":reg,"o":o,"i":I,"e":steps,"monde":1}
    if sf: d["sf"]=sf
    d["cs"]="Frigo 2 à 3 jours, récipient fermé." if "F" not in flags else "Frigo 1 jour. Ne pas recongeler un poisson décongelé."
    if rid=="w-ceviche-dorade": d["cs"]="À manger tout de suite : ne se garde pas."
    rec.append(d)
print(len(rec),"recettes",len(ing),"ingrédients"); print("\n".join(err))
open('/home/claude/appli/monde.js','w').write("window.MONDE="+json.dumps({"ing":ing,"rec":rec},ensure_ascii=False,separators=(',',':'))+";")
