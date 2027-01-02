# 얼굴 피부를 이음매 없는 한 장으로 만듦: python3 tools/skin.py  -> src/skin.js
# 필요한 것: numpy, scipy, scikit-image, trimesh, fast-simplification. src/geo.js의 피부는 모서리가 둥근 조각 36개라 사이에 골과 구멍이 있음. 골을 메우고 이음새를 매끈하게 하되, 콧구멍과 눈은 열어 두고 입술 사이는 가늘게 갈라 둠(입을 벌리는 움직임에서 갈라짐)
import base64,re,json,os,sys,numpy as np,trimesh,fast_simplification
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
here=os.path.dirname(os.path.abspath(__file__));src=open(here+'/../src/geo.js').read()
LO=np.array(json.loads(re.search(r'LO=(\[[^\]]*\])',src)[1]));SP=float(re.search(r'SP=([\d.]+)',src)[1])
p,f=re.search(r'"skin": ?\["([^"]*)", ?"([^"]*)"',src).groups();p=np.frombuffer(base64.b64decode(p),np.uint16).reshape(-1,3)/65535*SP+LO
m=trimesh.Trimesh(p,np.frombuffer(base64.b64decode(f),np.uint16).reshape(-1,3).astype(int));m.merge_vertices();parts=m.split(only_watertight=False)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
SLIT=lambda x,z:152.7+.45*(z-9.1+.25*np.minimum(np.abs(x),2.6)**2) # 입술 사이의 높이. 앞에서 이가 보이지 않게 비스듬함. 아래에서 skin.js에도 같은 식을 씀
h=.05;half=8.;lo=np.array([-half,147.6,-.6]);N=np.ceil((np.array([half,171.1,12.5])-lo)/h).astype(int)+1;N[0]=int(round(2*half/h))+1
b=np.zeros(N,bool);P=[]
for i,g in enumerate(parts):
    q,_=trimesh.sample.sample_surface(g,int(g.area/h/h*16)+4000,seed=1);P.append(q[:len(q)//3]);a=np.floor((q-lo)/h+.5).astype(int)
    o=a.min(0)-1;t=np.zeros(a.max(0)-o+2,bool);t[tuple((a-o).T)]=1;t=nd.binary_fill_holes(t);b[tuple(slice(x,x+n) for x,n in zip(o,t.shape))]|=t
b|=b[::-1]
X,Y,Z=np.meshgrid(*[np.arange(n,dtype=np.float32)*h+l for n,l in zip(N,lo)],indexing='ij',sparse=True)
NOS=lambda x,y,z:np.sqrt((np.abs(x)-.55)**2+np.where(y<155.1,(155.1-y)*3,y-155.1)**2+(z-10.2)**2*.6);R=.24+.22*ss(.75,1.6,NOS(X,Y,Z)) # 골을 메우는 반지름. 콧구멍 둘레에서는 작게
v=nd.distance_transform_edt(~b).astype(np.float32)*h<R;v=nd.distance_transform_edt(v).astype(np.float32)*h>R-h*.5
v&=~((np.abs(X)<2.42)&(np.abs(Y-SLIT(X,Z))<.085)&(Z>6.5))
V,F,_,_=marching_cubes(nd.gaussian_filter(v.astype(np.float32),1.3),.44);g=trimesh.Trimesh(V*h+lo,F);g=max(g.split(only_watertight=False),key=lambda c:len(c.faces));print('복셀',len(g.vertices),'구멍 수',(2-g.euler_number)//2)
# 이음새 가까이만 더 펴기: 서로 다른 두 조각에 모두 가까운 자리
D=np.stack([np.minimum(cKDTree(q).query(g.vertices,distance_upper_bound=1.2)[0],1.2) for q in P]);D.sort(0);x,y,z=g.vertices.T;near=1-ss(.2,.95,D[1]);nose=(1-ss(1.5,2.1,np.abs(x)))*ss(8.9,9.4,z)*ss(154.5,154.9,y)*(1-ss(158,160,y))
lip=np.maximum(np.abs(y-SLIT(x,z))/.2,(np.abs(x)-2.35)/.2);k=np.maximum(near,.3)*(1-nose)*ss(.5,1.4,lip);mid=near*nose*(1-ss(.1,.35,np.abs(x)))*ss(154.9,155.3,y) # 코는 깎이지 않게 가운데 골만 폄
A=trimesh.smoothing.laplacian_calculation(g,equal_weight=True);W=g.vertices.copy()
for it in range(int(sys.argv[1]) if len(sys.argv)>1 else 110):
    W+=(k*.6+mid*(.6 if it%2==0 else -.55))[:,None]*(A@W-W)
# 입술: 붉은 부분이 살짝 도톰하게
x,y,z=W.T;d=y-SLIT(x,z);out=ss(8.3,8.7,z+.25*np.minimum(np.abs(x),2.6)**2);dz=out*np.where(d>0,.22*np.exp(-((d-.36)/.25)**2),.1*np.exp(-((d+.45)/.3)**2)-.07*np.exp(-(d/.1)**2))*np.clip(1-(x/2.75)**2,0,1)**.8;W[:,2]+=dz;W[:,1]+=.45*dz-np.sign(d)*.05*np.exp(-(d/.17)**2)*(1-ss(2.2,2.45,np.abs(x))) # 입술선에 대한 높이가 바뀌지 않게 위아래로도 같이 옮김
g=trimesh.Trimesh(W,g.faces,process=False);trimesh.smoothing.filter_taubin(g,iterations=12)
V,F=fast_simplification.simplify(np.array(g.vertices,np.float32),np.array(g.faces),target_count=36000,agg=3);g=trimesh.Trimesh(V,F)
if g.volume<0:g.invert()
lo=g.bounds[0];s=float((g.bounds[1]-lo).max());e=lambda a:base64.b64encode(np.asarray(a,np.uint16).tobytes()).decode()
open(here+'/../src/skin.js','w').write('// tools/skin.py로 만든 파일이므로 고치지 않음\nexport const LOW=%s,SPAN=%.5f,SKIN=["%s","%s"];\nexport const slit=(x,z)=>152.7+.45*(z-9.1+.25*Math.min(Math.abs(x),2.6)**2); // 입술 사이의 높이\n'%(json.dumps(lo.round(5).tolist()),s,e(np.clip((g.vertices-lo)/s*65535,0,65535).round()),e(g.faces)))
x,y,z=g.vertices.T;f=g.faces;u=(y>SLIT(x,z))[f];print('입술선을 넘는 면',int(((u.any(1)&~u.all(1))&(np.abs(x)[f]<2.3).all(1)&(z[f]>6.5).all(1)).sum()))
print(len(g.vertices),len(g.faces),g.bounds.round(2).tolist())
