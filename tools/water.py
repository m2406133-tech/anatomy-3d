# 코 세척 움직임(src/rinse.js)의 물 모양을 만듦: python3 tools/water.py  -> src/water.js
# 필요한 것: numpy, scipy, scikit-image, trimesh, fast-simplification. src/geo.js의 점막 사이 빈 공간을 한 칸 0.05cm로 나누어, 고개를 숙인 자세(U가 위)에서 물이 차는 자리를 구함
# 오른쪽 비강과 비인두는 높이(점과 U의 내적)로 차고, 왼쪽은 넘어온 물이 낮은 쪽 벽을 따라 콧구멍까지 흐르는 줄기임
import base64,re,json,os,numpy as np,trimesh,fast_simplification
from scipy import ndimage as nd
from scipy.interpolate import CubicSpline
from skimage.measure import marching_cubes
here=os.path.dirname(os.path.abspath(__file__));src=open(here+'/../src/geo.js').read()
LO=np.array(json.loads(re.search(r'LO=(\[[^\]]*\])',src)[1]));SP=float(re.search(r'SP=([\d.]+)',src)[1])
def mesh(k):
    p,f=re.search('"'+k+r'": ?\["([^"]*)", ?"([^"]*)"',src).groups();p=np.frombuffer(base64.b64decode(p),np.uint16).reshape(-1,3)/65535*SP+LO
    return trimesh.Trimesh(p,np.frombuffer(base64.b64decode(f),np.uint16).reshape(-1,3).astype(int))
r,t=np.radians(20),np.radians(75);U=np.array([-np.sin(r),np.cos(r)*np.cos(t),-np.cos(r)*np.sin(t)])  # 앞으로 75도 숙이고 오른쪽이 20도 위로 가게 돌린 머리에서 본 위쪽
h=.05;lo=np.array([-1.7,154.8,.8]);N=np.ceil((np.array([1.7,160,11.2])-lo)/h).astype(int);g=np.stack(np.meshgrid(*[np.arange(n) for n in N],indexing='ij'),-1)*h+lo;X,Y,Z=g[...,0],g[...,1],g[...,2]
def surf(k):
    m=mesh(k);p,_=trimesh.sample.sample_surface(m,int(m.area/h/h*14),seed=1);b=np.zeros(N,bool);i=np.floor((p-lo)/h+.5).astype(int);b[tuple(i[((i>=0)&(i<N)).all(1)].T)]=1;return b
def solid(k):s=surf(k);return nd.binary_fill_holes(nd.binary_closing(s))|s
at=lambda p:tuple(np.round((np.array(p)-lo)/h).astype(int))
bar=nd.binary_dilation(surf('mucosa')|surf('nasopharynx')|surf('palate'))|(Y<155.2+.4*np.maximum(0,Z-9.6))&(Z>9)|(Y<155.35)&(Z<2.4)|(Z>10.75)
for k in('inferior','middle','septum','vomer','s_eth'):bar|=solid(k)
l,_=nd.label(~bar);dom=l==l[at((-.3,156.5,8))];L=g@U
SPILL=33.93;TOP=35.3  # 물이 비중격 뒤끝을 넘는 높이, 물이 가장 높이 찼을 때(구인두로 넘어가는 높이 35.8보다 낮음)
a,_=nd.label(dom&(L<SPILL-.02));left=a==a[at((.5,155.9,9))];right=dom&~left&(L<TOP-1.5*np.maximum(0,X-.05))&((X<.05)|(Z<4.5))
P=np.array([[-.1,156.5,3.55],[.12,156.3,3.7],[.38,155.95,4.2],[.42,155.72,5],[.4,155.66,5.9],[.5,155.66,6.8],[.68,155.7,7.7],[.78,155.66,8.6],[.74,155.55,9.3],[.66,155.35,9.9]]);cs=CubicSpline(np.arange(len(P)),P);c=cs(np.linspace(0,len(P)-1,240));s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
dist=np.full(N,9.);al=np.zeros(N)
for q,e in zip(c,s):
    i=np.maximum(0,((q-lo-.6)/h).astype(int));j=np.minimum(N,((q-lo+.6)/h).astype(int)+2);S=tuple(slice(*v) for v in zip(i,j));n=np.linalg.norm(g[S]-q,axis=-1);m=n<dist[S];dist[S][m]=n[m];al[S][m]=e
stream=dom&(dist<.36)&(X>-.2);w=nd.gaussian_filter((stream&~right).astype(float),1.6);w/=np.maximum(.02,nd.gaussian_filter((stream|right).astype(float),1.6));v=nd.gaussian_filter((right|stream).astype(float),1.05)
V,F,_,_=marching_cubes(v,.42,step_size=1);b=trimesh.Trimesh(V*h+lo,F);b=max(b.split(only_watertight=False),key=lambda m:len(m.faces));trimesh.smoothing.filter_taubin(b,iterations=12)
V,F=fast_simplification.simplify(np.array(b.vertices,np.float32),np.array(b.faces),target_count=15000,agg=4);m=trimesh.Trimesh(V,F);i=((m.vertices-lo)/h).T
al=nd.map_coordinates(nd.gaussian_filter(al*(dist<.6),1)/np.maximum(.05,nd.gaussian_filter((dist<.6).astype(float),1)),i,order=1);w=nd.map_coordinates(w,i,order=1)
if m.volume<0:m.invert()
e=lambda a,t:base64.b64encode(np.asarray(a,t).tobytes()).decode()
B=[lo.tolist(),float((np.array([1.7,160,11.2])-lo).max())]
q=np.clip((m.vertices-lo)/B[1]*65535,0,65535).round()
open(here+'/../src/water.js','w').write('// tools/water.py로 만든 파일이므로 고치지 않음. U: 고개를 숙였을 때의 위쪽, LEN: 왼쪽 줄기의 길이, W: [점, 면, 줄기를 따라 잰 거리(0~255), 줄기인 정도(0~255)]\nexport const U=%s,LEN=%.3f,LOW=%s,SPAN=%s,W=["%s","%s","%s","%s"];\n'%(json.dumps(U.round(5).tolist()),s[-1],json.dumps(B[0]),B[1],e(q,np.uint16),e(m.faces,np.uint16),e(np.clip(al/s[-1]*255,0,255).round(),np.uint8),e(np.clip(w*255,0,255).round(),np.uint8)))
print(len(m.vertices),len(m.faces),'물',round(right.sum()*h**3,2),'줄기 길이',round(s[-1],2),'높이',round(float((m.vertices@U).min()),2),round(float((m.vertices@U).max()),2))
if os.environ.get('S'):m.export(os.environ['S']+'/water.ply');np.save(os.environ['S']+'/wattr.npy',np.c_[al,w])
