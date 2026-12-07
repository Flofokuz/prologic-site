# Fix 14.4: maps one-off hex shades in page and shared CSS onto the site palette in assets/backdrop.css (:root, --p-*).
# Dark shades only move darker and light shades only move lighter, so text contrast never drops. Usage: python3 _tools/palette_snap.py dry|apply FILES...
import re,sys,json,colorsys,math,collections
A={ # core six
 'p-black':'#000000','p-panel':'#0e0e0e','p-white':'#ffffff','p-grey':'#bdbdbd','p-green':'#51bf57','p-yellow':'#fefc8f',
 # flyer band
 'p-indigo':'#140a46','p-plum':'#3c1228','p-orange':'#ff8c00',
 # greys used for lines
 'p-charcoal':'#2b2b2b','p-slate':'#777777',
 # red band: Archive, Casebook, case files, The Big Steps
 'p-flame':'#ff3b2f','p-red':'#c0291d','p-rust':'#7a1c12','p-red-deep':'#4a110c','p-red-dark':'#1a0303','p-coral':'#ff8a78','p-blush':'#ffd9d2',
 # gold band: parchment cards
 'p-gold':'#e8c77a','p-parch':'#f3e3bd','p-bronze':'#a07c45','p-brown':'#5a3c14','p-umber':'#2a1d0c',
 # green band
 'p-mint':'#8fe893','p-leaf':'#1c7427','p-forest':'#1c4a20',
 # teal band: The Big Steps
 'p-teal':'#7fb8a8','p-teal-pale':'#bfe0d6','p-teal-dark':'#16211f',
   # sky band: the blue-pencil sketch pins (Commissions, Role Translator); navy: Xtra Hype panels
 'p-sky':'#a4dded','p-navy':'#16222f',
}
def rgb(h):
    h=h.lstrip('#')
    if len(h)==3: h=''.join(c*2 for c in h)
    return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def lin(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def L(h): r,g,b=map(lin,rgb(h)); return 0.2126*r+0.7152*g+0.0722*b
def lab(h):
    r,g,b=map(lin,rgb(h))
    x=(0.4124*r+0.3576*g+0.1805*b)/0.95047; y=0.2126*r+0.7152*g+0.0722*b; z=(0.0193*r+0.1192*g+0.9505*b)/1.08883
    f=lambda t: t**(1/3) if t>0.008856 else 7.787*t+16/116
    fx,fy,fz=f(x),f(y),f(z); return (116*fy-16,500*(fx-fy),200*(fy-fz))
def de(a,b): return math.dist(lab(a),lab(b))
GREYS={'p-black','p-panel','p-white','p-grey','p-charcoal','p-slate'}
OVR={'#2c4152':'p-slate','#2a8f35':'p-leaf','#555555':'p-slate','#f7e6c0':'p-parch','#d2d2d2':'p-white','#d9a441':'p-gold','#b8955a':'p-gold','#dfc488':'p-gold','#d8f5d2':'p-white'}
def chroma(h): a=lab(h); return math.hypot(a[1],a[2])
def snap(h):
    h=h.lower()
    if len(h)==4: h='#'+''.join(c*2 for c in h[1:])
    if h in OVR: return OVR[h],round(de(h,A[OVR[h]]),1)
    for k,v in A.items():
        if v==h: return k,0
    l=L(h); best=None
    grey=chroma(h)<8
    for k,v in A.items():
        if grey and k not in GREYS: continue
        lv=L(v); pen=0
        if l<0.18 and lv>l+0.03: pen=25   # a dark shade should not get lighter
        if l>=0.18 and lv<l-0.06: pen=25  # a light shade should not get darker
        c=de(h,v)+pen
        if best is None or c<best[1]: best=(k,c)
    return best[0],round(de(h,A[best[0]]),1)
HEX=re.compile(r'(?<![\w%&])#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b')
def convert(css, table):
    def r(m):
        k,d=snap('#'+m.group(1)); table[('#'+m.group(1)).lower()]=(k,d); return 'var(--'+k+')'
    return HEX.sub(r,css)
if __name__=='__main__':
    mode=sys.argv[1]; files=sys.argv[2:]; table={}
    for f in files:
        s=open(f).read()
        if f.endswith('.css'):
            # leave url(...) data alone
            parts=re.split(r'(url\([^)]*\))',s); s2=''.join(p if p.startswith('url(') else convert(p,table) for p in parts)
        else:
            def st(m):
                body=m.group(2); parts=re.split(r'(url\([^)]*\))',body)
                return m.group(1)+''.join(p if p.startswith('url(') else convert(p,table) for p in parts)+m.group(3)
            s2=re.sub(r'(<style[^>]*>)(.*?)(</style>)',st,s,flags=re.S)
        if mode=='apply' and s2!=s: open(f,'w').write(s2)
    for h,(k,d) in sorted(table.items(),key=lambda x:-x[1][1]): print(h,'->',k,A[k],'dE',d)
