"""Generate the study skull. Coordinates are in head radii, +Y down, +Z forward."""
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from itertools import product
from pathlib import Path
import base64

step=.019
x,y,z=np.ogrid[-1:51,-69:62,-68:63]
x,y,z=[a.astype('f')*step for a in (x,y,z)]
def oval(a,b,c,r,h,d,tilt=0,turn=0):
    X=x-a
    Y=y-b-tilt*X
    Z=z-c-turn*X
    return (np.sqrt((X/r)**2+(Y/h)**2+(Z/d)**2)-1)*min(r,h,d)
def blend(a,b,k):
    return np.minimum(a,b)-np.maximum(k-np.abs(a-b),0)**2/(4*k)
def add(*args,k=.055,**kwargs):
    global field
    field=blend(field,oval(*args,**kwargs),k)
def cut(tool,k=.02):
    global field
    field=-blend(-field,tool,k)

# Cranial vault, forehead and temporal fossa.
field=oval(0,-.414,-.169,.771,.793,.974)
add(0,-.482,.24,.709,.649,.629,k=.19)
add(0,-.125,-.49,.67,.491,.599,k=.15)
cut(oval(.881,-.033,.481,.254,.442,.456),.109)
add(.56,.254,-.33,.102,.164,.124)
cut(oval(.678,.185,-.222,.123,.064,.071))
# Midface, zygomatic arch, orbital margins.
add(.288,.101,.565,.328,.333,.24,k=.105)
add(.55,.14,.586,.174,.144,.158,tilt=-.25,turn=-.4)
add(.64,.117,-.102,.092,.084,.194,k=.07)
add(.694,.108,.243,.069,.056,.429,turn=-.2,k=.07)
add(.621,-.021,.584,.068,.216,.117,tilt=.25)
add(.29,-.204,.692,.352,.111,.165,tilt=.036,turn=-.26,k=.085)
add(0,.247,.626,.354,.267,.233,k=.105)
add(0,.427,.602,.374,.103,.257)
add(0,.071,.832,.107,.223,.126,k=.048)
add(0,.151,.91,.093,.092,.092,k=.04)
orbit=oval(.354,.014,.714,.221,.191,.353,tilt=.071,turn=-.35)
cut(blend(orbit,oval(.355,.016,.927,.223,.195,.309,tilt=.071),.04),.028)
cut(oval(.35,.252,.823,.029,.026,.072),.008)
cut(blend(oval(.058,.325,.832,.085,.089,.215),oval(.0,.28,.838,.087,.124,.189),.025),.012)
add(0,.37,.747,.017,.089,.104,k=.01)
add(.294,.425,.443,.097,.083,.176,turn=-.4,k=.044)
add(.265,.325,.396,.118,.185,.162,k=.05)
upper=field

# Mandibular body, chin, ascending ramus and condyle.
field=oval(0,.855,.643,.271,.134,.169)
add(.24,.835,.526,.223,.129,.135,tilt=-.15,turn=-.66,k=.062)
add(.409,.762,.319,.117,.127,.326,tilt=-.25,turn=-1.24,k=.06)
add(.492,.636,.054,.083,.15,.269,k=.07)
add(.526,.448,.021,.069,.295,.169,k=.065)
add(.543,.298,-.081,.065,.15,.082)
add(.539,.207,-.127,.075,.062,.083)
add(.517,.301,.157,.052,.171,.067,tilt=.12)
add(0,.751,.644,.287,.083,.133)
add(.328,.697,.432,.096,.073,.193,turn=-.6,k=.035)
cut(oval(.266,.818,.74,.022,.025,.064),.006)
field=np.minimum(upper,field)
# Individually oriented crowns on two curved dental arches.
for lower in [False,True]:
    for i,(a,r) in enumerate([(0.057,.054),(.161,.045),(.255,.05),(.344,.05),(.435,.052),(.54,.063),(.657,.064)]):
        t=a*2.83
        X=x-.337*np.sin(t)*(.956 if lower else 1)
        Z=z-.433-(.376 if lower else .403)*np.cos(t)
        Y=y-(.666 if lower else .538)+.021*(1-np.cos(t))
        u=X*np.cos(t)-Z*np.sin(t)
        v=Z*np.cos(t)+X*np.sin(t)
        height=.059 if lower else .070
        tooth=((np.abs(u/r)**3.6+np.abs(v/(.031+.005*i))**3.6+np.abs(Y/height)**3.6)**(1/3.6)-1)*r
        field=np.minimum(field,tooth)
# Surface nets, with one vertex per intersected cell.
field[0]=field[2]
inside=field<0
shape=np.array(field.shape)-1
corners=np.array(list(product([0,1],repeat=3)))
def sample(off):
    return field[tuple(slice(a,a+b) for a,b in zip(off,shape))]
cross=(np.minimum.reduce([sample(o) for o in corners])<0)&(np.maximum.reduce([sample(o) for o in corners])>=0)
cells=np.argwhere(cross)
idx=np.full(shape,-1)
idx[tuple(cells.T)]=np.arange(len(cells))
points=np.zeros_like(cells,dtype=float)
count=np.zeros(len(points))
quads=[]
for axis,e in enumerate(np.eye(3,dtype=int)):
    for o in corners[corners[:,axis]==0]:
        a=field[tuple((cells+o).T)]
        b=field[tuple((cells+o+e).T)]
        sel=(a<0)!=(b<0)
        points[sel]+=o+e*(a[sel]/(a[sel]-b[sel]))[:,None]
        count[sel]+=1
        if not o.any():
            u,v=np.roll(e,1),np.roll(e,2)
            loc=cells[sel]
            loc=loc[loc[:,0]>=1]
            quads.extend(np.stack([idx[tuple((loc-d).T)] for d in (0,u,u+v,v)],axis=1))
quads=np.array(quads)
assert quads.min()>=0 and len(cells)<65536
points=cells+points/count[:,None]
# Set first ring on mirror plane, interpolate gradients and multiscale occlusion.
points[cells[:,0]==0,0]=1
def interp(f):return map_coordinates(f,points.T,order=1)
normal=np.stack([interp(f) for f in np.gradient(gaussian_filter(field,.75))],axis=1)
normal[points[:,0]==1,0]=0
normal/=np.linalg.norm(normal,axis=1)[:,None]+1e-8
ao=np.ones(len(points))
for rad,strength in [(2.3,.51),(5,.87),(10,1.05),(19,.61)]:
    shade=gaussian_filter(np.clip(.5-field/step,0,1),rad,mode='reflect')
    ao-=strength*np.maximum(0,interp(shade)-.5)
pos=(points-[1,69,68])*step
X,Y,Z=pos.T
orbital=((X-.351)/.241)**2+((Y-.016)/.217)**2
nasal=(X/.134)**2+((Y-.307)/.144)**2
ao*=1-.69*np.clip((.732-Z)/.21,0,1)*np.clip((Z-.16)/.12,0,1)*np.clip((1.1-orbital)*3,0,1)
ao*=1-.6*np.clip((.85-Z)/.15,0,1)*np.clip((Z-.3)/.16,0,1)*np.clip((1.1-nasal)*3,0,1)
data=(np.array([len(points)],'<u4').tobytes()+np.rint(pos*16000).astype('<i2').tobytes()+
      np.rint(normal*127).astype('i1').tobytes()+np.clip(ao*255,45,255).astype('u1').tobytes()+quads.astype('<u2').tobytes())
print(len(points),len(quads),len(data))
Path('bone.js').write_text("// Generated by sculpt.py\nconst boneData='"+base64.b64encode(data).decode()+"'\n")
