import sys,pypdf,re,json
doc=pypdf.PdfReader(sys.argv[1])
classify={'业主选择与评价':'回访','巡检、工艺与整改':'工地','实景交付':'案例','报价与选人':'预算','开工、活动与个人经历':'人物'}
items=[]
for page in doc.pages[2:]:
 for line in page.extract_text().splitlines():
  if not re.match(r'\d\d-\d\d ',line):continue
  date,txt=line.split(' ',1)
  cat=next(k for k in classify if k in txt)
  title,nums=txt.split(cat)
  v,l,c,s,f,cr,b,n=[float(x.strip('%')) for x in nums.replace('约','').replace(',','').split()]
  items.append(['湖南强哥聊装修','2026-'+date,title,'文案摘要',v,n,None,l,c,f,s,cr/100,None,b/100,None,classify[cat]])
assert len(items)==38 and sum(r[4] for r in items)==145378 and sum(r[5] for r in items)==59
json.dump(items,open('qiang.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
