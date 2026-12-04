import json, sys, glob, os, re
D='/Users/carlostarrats/.claude/projects/-Users-carlostarrats-Documents-Projects-Carlostarrats-github-io/70a96e68-2bfc-40be-8d39-5ef539a3ab97'
OUT='/private/tmp/claude-501/s/008283370254/scratchpad/jsx'
slugs={'16I-0':'eloquii','8Q-0':'adaptiveshop','C1-0':'dds','ED-0':'surface','H9-0':'lineform','J8-0':'control','L5-0':'rankbee','MW-0':'loca','ON-0':'frank','QE-0':'kikoff','TJ-0':'aa'}
files=glob.glob(D+'/subagents/*.jsonl')+[D+'.jsonl']
calls={}
for f in files:
  for line in open(f):
    try: o=json.loads(line)
    except: continue
    msg=o.get('message') or {}
    c=msg.get('content')
    if not isinstance(c,list): continue
    for part in c:
      if part.get('type')=='tool_use' and part.get('name','').startswith('mcp__paper__get_'):
        calls[part['id']]=(part['name'],part['input'])
      if part.get('type')=='tool_result' and part.get('tool_use_id') in calls:
        name,inp=calls[part['tool_use_id']]
        cont=part.get('content')
        if isinstance(cont,list): text=''.join(x.get('text','') for x in cont if x.get('type')=='text')
        else: text=cont or ''
        if name.endswith('get_jsx'):
          nid=inp.get('nodeId')
          if nid in slugs and inp.get('includeNodeIds',True) is not False:
            j=text[text.index('('):]
            open(f'{OUT}/{slugs[nid]}.jsx','w').write(j); print('jsx',slugs[nid],len(j))
          elif nid=='16I-0':
            j=text[text.index('('):]
            if not os.path.exists(f'{OUT}/eloquii.jsx'): open(f'{OUT}/eloquii.jsx','w').write(j); print('jsx eloquii (no ids)',len(j))
        elif name.endswith('get_tree_summary'):
          ids=inp.get('nodeIds',[])
          if len(ids)==1 and ids[0] in slugs and inp.get('depth',3)>=10:
            try:
              js=json.loads(text[text.index('{"summaries"'):]) 
              s=js['summaries'][0]['summary']
            except Exception as e:
              m=re.search(r'\{"summaries".*',text,re.S); s=json.loads(m.group(0))['summaries'][0]['summary']
            open(f'{OUT}/{slugs[ids[0]]}.tree.txt','w').write(s); print('tree',slugs[ids[0]],len(s))
