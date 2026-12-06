import math
INK='#16131F'; W='#fff'
_n=[0]
def uid(p): _n[0]+=1; return f'{p}{_n[0]}'
def tint(h,a=0.3):
    h=h.lstrip('#'); r,g,b=[int(h[i:i+2],16) for i in (0,2,4)]
    return '#%02x%02x%02x'%tuple(round(255-(255-v)*a) for v in (r,g,b))

# ---------- shared construction ----------
def legs(a=76,b=110,y=174): return [f'M{a} {y} h14 v17 q0 3 -3 3 h-8 q-3 0 -3 -3 Z', f'M{b} {y} h14 v17 q0 3 -3 3 h-8 q-3 0 -3 -3 Z']
WAVE={}
def arm(side,x,y,pose='down'):
    d=_arm(side,x,y,pose)
    if pose=='wave': WAVE[d]=side
    return d
def _arm(side,x,y,pose):
    s=-1 if side=='L' else 1
    if pose=='down': return f'M{x} {y} C{x+12*s} {y+4} {x+16*s} {y+14} {x+12*s} {y+22}'
    if pose=='wave': return f'M{x} {y} C{x+14*s} {y-8} {x+18*s} {y-22} {x+12*s} {y-30}'
    if pose=='hip':  return f'M{x} {y} C{x+15*s} {y+2} {x+15*s} {y+17} {x+2*s} {y+21}'
def eye(x,y,lid=.3,tilt=0,look=0):
    u=uid('e'); top=y-9+18*lid
    o=f'<clipPath id="{u}"><path d="M{x-11} {top+tilt} L{x+11} {top-tilt} L{x+11} {y+11} L{x-11} {y+11} Z"/></clipPath>'
    o+=f'<g clip-path="url(#{u})"><ellipse cx="{x+look}" cy="{y}" rx="7.2" ry="9" fill="{INK}"/><circle cx="{x+look-2}" cy="{max(top+4,y-3)}" r="2" fill="{W}"/></g>'
    if lid>0: o+=f'<path d="M{x-9} {top+tilt} L{x+9} {top-tilt}" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>'
    return f'<g class="mv-eye">{o}</g>'
def shut(x,y,up=False):
    q=y-6 if up else y+6
    return f'<path d="M{x-8} {y} Q{x} {q} {x+8} {y}" stroke="{INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/>'
def ln(d,w=4.5): return f'<path d="{d}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
def smirk(x,y,w=11,flip=1): return ln(f'M{x-w*flip} {y} Q{x} {y+5} {x+w*flip} {y-5}')
def flat(x,y,w=9): return ln(f'M{x-w} {y} Q{x} {y+2} {x+w} {y}')
def smile(x,y,w=10): return ln(f'M{x-w} {y} Q{x} {y+8} {x+w} {y}')
def star(cx,cy,r,fill):
    pts=[]
    for i in range(10):
        a=-math.pi/2+i*math.pi/5; rr=r if i%2==0 else r*0.45
        pts.append(f'{cx+rr*math.cos(a):.1f} {cy+rr*math.sin(a):.1f}')
    return f'<path class="mv-twinkle" d="M{" L".join(pts)} Z" fill="{fill}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
def flower(cx,cy,r,amp,k=5,n=140):
    pts=[]
    for i in range(n):
        t=2*math.pi*i/n; rr=r+amp*math.cos(k*t)
        pts.append(f'{cx+rr*math.cos(t-math.pi/2):.1f} {cy+rr*math.sin(t-math.pi/2)*1.04:.1f}')
    return 'M'+' L'.join(pts)+' Z'

# Each character: body = silhouette paths (get body colour), acc = (path, fill) drawn on top with ink outline,
# lines = ink strokes (arms, glasses...), face = svg. Shadow + sticker edge use body+acc.
def C(**k): return k
CH=[
 C(id='mivo',name='Mivo',color='#FFFFFF',dark='#B8BDF6',tag='Ton guide (encore sans personnalité)',
   body=legs()+['M60 66 C80 56 122 56 142 66 C158 74 160 100 160 124 C160 160 140 180 100 180 C60 180 40 160 40 124 C40 100 44 74 60 66 Z'],
   acc=[('M118 60 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 Z','#FFE14D')],
   lines=['M100 60 C98 44 106 30 118 30 C132 30 136 46 125 53',arm('L',41,126,'down'),arm('R',159,120,'wave')],
   face=eye(84,112,.12,look=2)+eye(118,112,.12,look=2)+smirk(102,136,10)),
 C(id='lumi',name='Lumi',color='#FFC93C',dark='#D18F00',tag='Celle qui illumine les autres',
   body=legs()+['M100 52 C138 50 158 80 158 118 C158 154 134 180 100 180 C64 180 42 154 42 118 C42 80 62 54 100 52 Z'],
   acc=[('M46 98 C48 66 74 48 106 50 C134 52 152 68 156 90 C138 78 116 76 100 84 C82 94 66 102 46 98 Z','#FF8A3D')],
   lines=[arm('L',43,128,'down'),arm('R',157,124,'wave')],
   face=eye(84,118,.3,tilt=-1)+eye(118,116,.3,tilt=1)+smile(101,140,9)),
 C(id='brik',name='Brik',color='#FF6A2B',dark='#BF3F0B',tag='Celui qui fait avec ses mains',
   body=legs()+['M50 80 C49 68 57 62 69 62 L133 61 C146 61 152 68 152 80 L153 160 C153 172 146 178 134 178 L68 179 C56 179 50 172 50 160 Z'],
   acc=[('M58 66 C60 40 80 28 102 28 C124 28 144 40 146 66 Z','#2F2A3D'),('M52 60 C52 56 54 55 58 55 L146 55 C150 55 152 56 152 60 L152 72 C152 76 150 77 146 77 L58 77 C54 77 52 76 52 72 Z','#4A4459')],
   lines=[arm('L',51,128,'hip'),arm('R',152,128,'down')],
   face=eye(84,112,.48)+eye(118,112,.48)+ln('M110 94 Q119 88 128 93')+flat(102,140,10)),
 C(id='zeno',name='Zeno',color='#19C7B4',dark='#0E8E80',tag='Le cerveau calme',
   body=legs()+['M100 36 C128 36 144 56 144 84 L144 152 C144 170 126 180 100 180 C74 180 56 170 56 152 L56 84 C56 56 72 36 100 36 Z'],
   acc=[],
   lines=['M70 100 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0','M104 100 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0','M98 100 H104',arm('L',57,130,'down'),arm('R',143,130,'down')],
   face=eye(86,101,.5,look=3)+eye(120,101,.5,look=3)+ln('M106 78 Q118 72 130 77')+flat(102,134,7)),
 C(id='pixa',name='Pixa',color='#FF5FB8',dark='#C92E85',tag='L’imagination en roue libre',
   body=legs()+[flower(100,112,60,9,5)],
   acc=[],
   lines=[arm('L',44,128,'wave'),arm('R',156,128,'down'),'M75 104 L69 99','M127 104 L133 99'],
   face=eye(84,108,.22)+eye(118,108,.22)+star(128,132,8,'#FFE14D')+smirk(100,134,9,-1)),
 C(id='mello',name='Mello',color='#6FD94A',dark='#3E9E1E',tag='Celui qui prend soin',
   body=legs()+['M58 178 C42 178 36 158 46 146 C34 130 44 106 64 108 C64 84 90 72 106 86 C120 70 148 80 148 102 C166 106 170 132 156 144 C166 158 158 178 142 178 Z'],
   acc=[('M38 106 h14 q4 0 4 4 v24 q0 4 -4 4 h-14 q-4 0 -4 -4 v-24 q0 -4 4 -4 Z','#2F2A3D'),('M148 106 h14 q4 0 4 4 v24 q0 4 -4 4 h-14 q-4 0 -4 -4 v-24 q0 -4 4 -4 Z','#2F2A3D')],
   lines=['M45 106 C45 50 155 50 155 106'],
   face=shut(86,122)+shut(118,122)+smile(102,140,7)),
 C(id='tavi',name='Tavi',color='#A68BFF',dark='#6D4FE0',tag='Celui qui explique',
   body=legs()+['M92 48 C120 44 140 62 142 90 L146 150 C148 172 130 180 104 180 C78 180 60 172 58 150 L56 94 C54 64 66 52 92 48 Z'],
   acc=[('M58 80 C58 52 80 38 102 40 C124 42 142 56 142 82 Z','#16131F'),('M60 70 L34 64 C30 72 38 80 60 80 Z','#16131F')],
   lines=[arm('L',57,130,'down'),arm('R',145,124,'wave')],
   face=eye(86,112,.15)+shut(120,112,up=True)+ln('M76 96 Q86 90 96 95')+smirk(104,138,11)),
 C(id='zaza',name='Zaza',color='#FF3D6E',dark='#C40F3F',tag='La personnalité de la scène',
   body=legs()+['M118 40 C112 64 156 84 156 124 C156 158 132 180 100 180 C66 180 44 158 44 124 C44 86 86 74 118 40 Z'],
   acc=[('M60 76 q0 -6 6 -6 h22 q6 0 6 6 v6 q0 8 -10 8 h-14 q-10 0 -10 -8 Z','#16131F'),('M106 76 q0 -6 6 -6 h22 q6 0 6 6 v6 q0 8 -10 8 h-14 q-10 0 -10 -8 Z','#16131F')],
   lines=['M94 76 H106',arm('L',45,130,'hip'),arm('R',155,128,'wave')],
   face=eye(84,114,.25,tilt=-1.5)+eye(118,114,.25,tilt=1.5)+ln('M90 136 Q102 146 114 134 Q102 139 90 136 Z',4)),
 C(id='volt',name='Volt',color='#FFA51C',dark='#C47000',tag='Celui qui trouve la panne',
   body=legs(78,108,176)+['M70 74 L82 40 L96 64 L110 28 L120 62 L142 44 L138 80 C152 104 150 150 136 170 C122 186 80 186 66 170 C52 150 56 102 70 74 Z'],
   acc=[],
   lines=[arm('L',60,124,'hip'),arm('R',146,120,'wave')],
   face=eye(88,112,.1,look=2)+eye(120,110,.1,look=2)+ln('M77 95 L97 99')+ln('M111 97 L131 90')+f'<path d="M90 132 Q106 150 124 130 Z" fill="{INK}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><rect x="102" y="131" width="8" height="6" rx="1.5" fill="{W}"/>'),
 C(id='kobo',name='Kobo',color='#C77DFF',dark='#8E3FD6',tag='L’artisan',
   body=legs()+['M50 104 C50 68 72 50 100 50 C128 50 150 68 150 104 L150 162 C150 173 143 178 132 178 L68 178 C57 178 50 173 50 162 Z'],
   acc=[('M64 74 C66 48 84 38 100 38 C116 38 134 48 136 74 Z','#FFE14D'),('M46 74 C68 64 132 64 154 74 C156 82 148 86 138 84 C116 80 84 80 62 84 C52 86 44 82 46 74 Z','#FFE14D')],
   lines=[arm('L',51,132,'down'),arm('R',149,132,'down')],
   face=eye(86,114,.42,look=-2)+eye(118,114,.42,look=-2)+smile(102,140,7)),
 C(id='nova',name='Nova',color='#00C2FF',dark='#0086B8',tag='L’inventeur',
   body=legs()+['M100 46 C114 46 160 118 158 150 C156 172 140 180 100 180 C60 180 44 172 42 150 C40 118 86 46 100 46 Z'],
   acc=[('M62 112 C62 104 70 102 100 102 C130 102 138 104 138 112 C138 126 126 130 114 126 L100 120 L86 126 C74 130 62 126 62 112 Z','#16131F')],
   lines=['M100 46 L104 26',arm('L',48,134,'wave'),arm('R',152,134,'hip')],
   face=star(105,22,10,'#FFE14D')+ln('M72 110 L84 108',3).replace(INK,'#ffffff')+smirk(102,144,10)),
]
def svg(c,s=220):
    parts=c['body']+[d for d,_ in c['acc']]
    def P(ds,**a):
        out=''
        for d in ds:
            cls=f' class="mv-wave-{WAVE[d]}"' if d in WAVE else ''
            out+=f'<path{cls} d="{d}" '+' '.join(f'{k.replace("_","-")}="{v}"' for k,v in a.items())+'/>'
        return out
    behind=[l for l in c['lines'] if l.count('C')==1 and ' C' in l and len(l)<60]
    front=[l for l in c['lines'] if l not in behind]
    i =P(parts,fill=W,stroke=W,stroke_width=22,stroke_linejoin='round')
    i+=P(c['lines'],fill='none',stroke=W,stroke_width=24,stroke_linecap='round')
    i+=f'<g transform="translate(5 6)">'+P(parts,fill=c['dark'],stroke=c['dark'],stroke_width=5,stroke_linejoin='round')+'</g>'
    i+=P(behind,fill='none',stroke=INK,stroke_width=5,stroke_linecap='round')
    i+=P(c['body'],fill=c['color'],stroke=INK,stroke_width=5,stroke_linejoin='round')
    if c['acc']:
        i+='<g class="mv-acc">'+''.join(P([d],fill=f,stroke=INK,stroke_width=5,stroke_linejoin='round') for d,f in c['acc'])+'</g>'
    i+=P(front,fill='none',stroke=INK,stroke_width=5,stroke_linecap='round')
    i+=c['face']+c.get('extra','')
    i=f'<g class="mv-body">{i}</g>'
    return f'<svg viewBox="-12 4 224 214" width="{s}" height="{round(s*214/224)}" aria-hidden="true" style="display:block;overflow:visible">{i}</svg>'
for c in CH:
    if c['id']=='volt':
        c['extra']=''.join(f'<path class="mv-spark" style="animation-delay:{d}s" d="{p}" fill="#FFE14D" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>' for p,d in [('M40 52 L48 44 L46 54 L56 50 L46 62 L48 54 Z',0),('M160 58 L170 48 L167 60 L178 56 L166 70 L168 62 Z',0.6),('M150 22 L156 16 L155 24 L162 22 L154 32 L155 26 Z',1.1)])
    if c['id']=='mello':
        c['extra']=''.join(f'<g class="mv-note" style="animation-delay:{d}s"><path d="M{x} {y} v-16 l10 -3 v14" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="{x-3}" cy="{y}" rx="4.5" ry="3.5" fill="{INK}"/><ellipse cx="{x+7}" cy="{y-3}" rx="4.5" ry="3.5" fill="{INK}"/></g>' for x,y,d in [(172,70,0),(30,64,1.4)])
BY={c['id']:c for c in CH}
