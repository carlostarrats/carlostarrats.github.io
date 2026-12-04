import json
dst='/Users/carlostarrats/Documents/Projects/Carlostarrats.github.io/tools/portfolio-assets/aa-page'
s=json.load(open(dst+'/_sizes.json'))
N,G=5,16; W=(1032-G*(N-1))/N
cols=[[] for _ in range(N)]; h=[0]*N
for p,w,ht in s:
    i=h.index(min(h)); hh=round(W*ht/w); cols[i].append((p,hh)); h[i]+=hh+G
print([round(x) for x in h])
for i,c in enumerate(cols):
    items=''.join(f'<img src="paper-asset://{dst}/{p}.jpg" style="width:{W:.1f}px;height:{hh}px;box-shadow:0 0 0 1px #0001;flex-shrink:0" />' for p,hh in c)
    open(f'/private/tmp/claude-501/s/008283370254/scratchpad/aa/col{i}.html','w').write(f'<div layer-name="Column {i+1}" style="display:flex;flex-direction:column;gap:{G}px;width:{W}px;flex-shrink:0">{items}</div>')
