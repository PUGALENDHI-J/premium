import re, json, sys
SRC='./tools/tests.txt'
SITE='.'
SMALL={'and','of','for','the','to','or','by','in','at','on','with','per','vs'}
KEEPW={'pus','test','free','urine','stool','swab','body','fluid','any','ear','eye','tip','blood','serum','bile','stain','drop','rapid','plbs','fasting'}
def tc(name):
    out=[]; depth=0
    for w in name.split(' '):
        raw=w
        inparen = depth>0 or w.startswith('(')
        depth += w.count('(')-w.count(')')
        core=re.sub(r'[^A-Za-z0-9]','',w)
        if inparen or re.search(r'\d',core) and not core.isdigit() and len(core)<=6:
            out.append(raw if inparen else raw.upper()); continue
        lw=w.lower()
        if lw in SMALL: out.append(lw)
        elif len(core)<=3 and lw not in KEEPW and core.isalpha(): out.append(w.upper())
        elif core.upper() in ('TSH','FSH','PSA','CBC','ESR','CUE','HDL','LDL','LFT','KFT','NIPT','DNA','HIV','HCV','HBSAG','AFB','PCR','IGG','IGM','IGA','IGE','CRP','ANCA','TORCH','HLA','LDH','CPK','ADA','AFP','CEA','EBV','DOA','GGT','AMH','BNP','NT','FT3','FT4','TIBC','VDRL','TPHA','LKM','PAP','LBC','FNAC','RBC','WBC','PCV','TLC','CSF','ACTH','SHBG','EPO','IPTH','GAD','ATG','TPO','AMA','OGTT','GCT','HCG','BUN','EGFR','ER/PR','CCP','ASO','PT','APTT','FDP','TRIDOT','CD3/CD4/CD8','COVID-19','SARS-COV-2','HAV-IGM','HEV','NIPT','G6PD','DHEA-S','HBV','BOH','ANA'): out.append(w.upper())
        else:
            out.append('-'.join('/'.join(q.capitalize() for q in p.split('/')) for p in w.split('-')) if ('-' in w or '/' in w) else w.capitalize())
    s=' '.join(out)
    s=s.replace('Hba1c','HbA1c').replace('Hb ','Hb ').replace('Igg','IgG').replace('Igm','IgM').replace('Iga','IgA').replace('Ige','IgE')
    return s
def tat(t):
    t=t.strip()
    if not t: return None
    t=t.replace('4h (STAT 1h)','4 hours (STAT 1 hour)')
    t=re.sub(r'^(\d+)h$',lambda m:m.group(1)+(' hour' if m.group(1)=='1' else ' hours'),t)
    return t[0].upper()+t[1:]
TAGS=[
 ('thyroid',r'thyroid|\btsh\b|\bt3\b|\bt4\b|\bft3\b|\bft4\b|tt3|tt4|tpo|microsomal'),
 ('hormonal',r'fsh|\blh\b|prolactin|estradiol|progesterone|testosterone|cortisol|insulin|c-peptide|amh|mullerian|estriol|shbg|dhea|17-|acth|adrenocortico|fertility|hormone|thyroid|parathyroid|ipth|erythropoietin|chorionic'),
 ('women',r'fsh|\blh\b|prolactin|estradiol|progesterone|amh|mullerian|pap|pregnancy|chorionic|rubella|torch|natal|woman|ca125|vaginal|estriol|marker|fertility|obstetric|nipt|er/pr|anemia|anaemia|hemoglobin'),
 ('men',r'psa|prostate|semen|testosterone|men\'s|master'),
 ('seniors',r'senior|hypertension|psa|hba1c|glycosylated|lipid|vitamin-d|25 \(oh\)|health check-1|complete health|troponin|bnp'),
 ('kids',r'child|vitamin-d|25 \(oh\)|cbc|haemoglobin|\bige\b|widal|dengue'),
 ('diabetes',r'glucose|hba1c|glycosylated|insulin|c-peptide|diabet|gtt|gct|microalbumin|gad 65|blood sugar|fasting urine sugar'),
 ('heart',r'lipid|cholesterol|triglycer|\bldl\b|\bhdl\b|troponin|bnp|creatinine kinase|homocysteine|hscrp|hypertension|\bldh\b|health check|complete health'),
 ('kidney',r'creatinine|\burea\b|\bbun\b|kidney|renal|egfr|glomerular|uric|electrolyte|sodium|potassium|chloride|microalbumin|urine protein|bicarbonate|\bcue\b|urine analysis'),
 ('liver',r'\balt\b|sgpt|\bast\b|sgot|\balp\b|alkaline|bilirubin|albumin|\bggt\b|liver|\blft\b|hepatitis|protein total|ammonia|bile'),
 ('vitamin',r'vitamin|folate|folic|b12'),
 ('nutrition',r'vitamin|iron|ferritin|folate|folic|zinc|copper|calcium|magnesium|tibc|anemia|anaemia|phosphor|health check|basic health'),
 ('bone',r'calcium|vitamin-d|25 \(oh\)|phosph|parathyroid|ipth|alkaline phosphatase|uric'),
 ('joint',r'uric|rheumatoid|ra test|\bccp\b|cyclic citrullinated|anti nuclear|\bana\b|\bcrp\b|\baso\b|streptolysin|hla b-27|ds-dna|vitamin-d|25 \(oh\)'),
 ('immunity',r'\bige\b|\bcrp\b|complement|cd3|hiv|hbsag|anti nuclear|\bana\b|\baso\b|cardiolipin|phospholipid|antibody|immun'),
 ('respiratory',r'\bige\b|allergy|\bafb\b|m-tb|mtb|sputum|streptolysin|covid|sars|influenza|acid fast|xpert|throat|nasal|h1n1|h3n2|\btb\b'),
 ('allergy',r'\bige\b|allergy|eosinophil'),
 ('blood',r'cbc|hemo|haemo|haemoglobin|platelet|\besr\b|rbc|wbc|blood|coagul|prothrombin|aptt|thromboplastin|fibrinogen|d-dimer|coombs|peripheral|reticulocyte|ferritin|\biron\b|packed cell|differential|\btlc\b|anaemia|anemia|erythro'),
 ('hair',r'thyroid|\btsh\b|ferritin|b12|vitamin-d|25 \(oh\)|zinc|\biron\b|health check-1'),
 ('fever',r'dengue|malaria|widal|salmonella|chikungunya|leptospira|weil|typhi'),
]
SEASON=r'dengue|malaria|widal|salmonella igm|chikungunya|leptospira|weil'
SPECIAL={'BC099':'hba1c','P36':'tft','BC189':'b12','BC199':'vitd','H09':'cbc','P31':'lipid'}
def tags_for(txt):
    t=txt.lower(); r=[k for k,rx in TAGS if re.search(rx,t)]
    return r
def pkg_img(name,t):
    t=t.lower()
    for rx,i in [(r'woman|natal|women',"pkg-female"),(r'men\'s|master',"pkg-male"),(r'senior|hypertension','cat-seniors'),(r'child','cat-kids'),(r'diabet|sugar','cond-diabetes'),(r'kidney|kft','sys-kidney'),(r'thyroid|ft3','sys-thyroid'),(r'vitamin','sys-nutrition'),(r'fsh|prolactin','sys-hormonal'),(r'hiv','sys-immunity'),(r'anemia|anaemia','sys-blood'),(r'advance|complete|health check','pkg-advanced')]:
        if re.search(rx,t): return i
    return 'pkg-essential'
prods=[]; dept=None
for line in open(SRC,encoding='utf8'):
    line=line.rstrip('\n')
    if not line: continue
    if line.startswith('## '): dept=line[3:].title().replace('Biochemistry - ','Biochemistry · ').replace('Immuno Hematology','Immuno-Haematology').replace('Immuno Histochemistry','Immuno-Histochemistry').replace('Hematology','Haematology'); continue
    code,t,name,net,mrp=line.split('|')
    net=int(net); mrp=int(mrp) if mrp else net
    nm=tc(name); tg=tags_for(name)
    ispk=dept=='Package'
    typ='checkup' if ispk else ('season' if re.search(SEASON,name.lower()) else 'test')
    pid=SPECIAL.get(code) or code.lower()
    p=dict(id=pid,type=typ,name=nm,params=None,report=('Report: '+tat(t)) if tat(t) else None,mrp=mrp,price=mrp,tags=tg,code=code,dept=dept)
    if ispk: p['img']=pkg_img(name,name); p['tags']=[x for x in tg if x not in('kids',)] 
    prods.append(p)
IMG_PK=[
 dict(id='drl049',name='DRL Health Check-1',code='DRL049',mrp=2398,price=1199,img='pkg-advanced',feat=1,inc=['Calcium','Vitamin B12','Lipid Profile','Phosphorus','Thyroid Profile-I','25 (OH) Vitamin D','Basic Iron Profile','Renal Function Test','Liver Function Test (LFT)','Folate Serum (Folic Acid)','Complete Blood Count (CBC)','CUE - Complete Urine Analysis','Glomerular Filtration Rate (eGFR)','Glycosylated Haemoglobin (HbA1c)','Erythrocyte Sedimentation Rate (ESR)']),
 dict(id='drl053',name="DRL Men's Master",code='DRL053',mrp=2200,price=1100,img='pkg-male',feat=1,inc=['Vitamin B12','Lipid Profile','Thyroid Profile-I','25 (OH) Vitamin D','Basic Iron Profile','Renal Function Test','Glucose - PLBS (PPBS)','Liver Function Test (LFT)','Glucose - Fasting (FBS)','Rheumatoid Factor (RA Test)','Complete Blood Count (CBC)','CUE - Complete Urine Analysis','Prostate Specific Antigen (Total) - PSA','Erythrocyte Sedimentation Rate (ESR)','Glycosylated Haemoglobin (HbA1c)']),
 dict(id='drl083',name='DRL-72 Health Check',code='DRL083',mrp=1700,price=850,img='pkg-essential',feat=1,inc=['Iron','Vitamin B12','Lipid Profile','25 (OH) Vitamin D','Thyroid Profile-I','Renal Function Test','Glucose - Fasting (FBS)','Liver Function Test (LFT)','Complete Blood Count (CBC)','CUE - Complete Urine Analysis','Erythrocyte Sedimentation Rate (ESR)','Glycosylated Haemoglobin (HbA1c)']),
 dict(id='drl082',name='DRL-42 Health Check',code='DRL082',mrp=1000,price=500,img='pkg-female',feat=1,inc=['Lipid Profile','Thyroid Profile-I','Renal Function Test','Fasting Urine Sugar','Liver Function Test (LFT)','Glucose - Fasting (FBS)','Complete Blood Count (CBC)','CUE - Complete Urine Analysis','Erythrocyte Sedimentation Rate (ESR)']),
 dict(id='lab56',name='Anaemia Profile',code='LAB56',mrp=1300,price=650,img='sys-blood',feat=1,inc=['HIV - TRIDOT','Vitamin B12','Bleeding Time','Iron Deficiency Profile','Rapid Plasma Reagin - VDRL','Complete Blood Count (CBC)','Hepatitis B Surface Antibody Total (Anti HBs)']),
]
for k in IMG_PK:
    t=' '.join(k['inc']); tg=[x for x in tags_for(k['name']+' '+t) if x!='kids']
    if 'men' in k['name'].lower(): tg.append('men')
    k.update(type='checkup',params=None,report=None,tags=sorted(set(tg)),dept='Package')
# Keep image packages first, then others (packages first in list so home/featured works)
pk=[p for p in prods if p['type']=='checkup']; rest=[p for p in prods if p['type']!='checkup']
for p in pk[:]:
    if p['id']=='p1': p['name']='Anemia Profile'
# featured: add some to home carousel
for pid in ('sgo850','pk032','pk038','pk031'):
    for p in pk:
        if p['id']==pid: p['feat']=1
allp=IMG_PK+pk+rest
for p in allp:
    p['price']=p['mrp']
    p['mrp']=p['price']+500
js='const PRODUCTS = '+json.dumps(allp,ensure_ascii=False,separators=(',',':'))+';\n'
d=open(SITE+'/js/data.js',encoding='utf8').read()
if 'const P = (id' in d:
    a=d.index('/* All sample content'); b=d.index('const PROMOS')
    d=d[:a]+'/* Existing catalogue prices are payable offers; original price is offer + ₹500. Regenerate with tools/gen_data.py. */\n'+js+d[b:]
else:
    a=d.index('const PRODUCTS'); b=d.index('const PROMOS'); d=d[:a]+js+d[b:]
d=d.replace('/* Catalogue: Granada Labs price list (Karnataka net rates 2024-25). Net rate = price, MRP = struck-through. Regenerate with build/gen_data.py */',
            '/* Existing catalogue prices are payable offers; original price is offer + ₹500. Regenerate with tools/gen_data.py. */')
d=d.replace('/* Catalogue price uses MRP as the actual payable price. Regenerate with tools/gen_data.py. */',
            '/* Existing catalogue prices are payable offers; original price is offer + ₹500. Regenerate with tools/gen_data.py. */')
open(SITE+'/js/data.js','w',encoding='utf8').write(d)
with open('./tools/products.json','w',encoding='utf8') as f:
    json.dump(allp,f,ensure_ascii=False)
print(len(allp),'items;',len(IMG_PK+pk),'packages;',sum(p['type']=='season' for p in allp),'seasonal')
for p in allp[:3]+rest[:6]: print(p['name'],p['tags'])
