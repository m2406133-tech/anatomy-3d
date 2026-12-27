# 기침과 후두개 움직임(src/larynx.js)에 쓰는 후두개 모양을 만듦: python3 tools/epi.py  -> src/epi.js
# 필요한 것: numpy, scipy, scikit-image, trimesh, fast-simplification. src/geo.js의 후두개는 연골이라 작은 구멍이 많음. 점막이 덮은 모습에 가깝게 구멍을 메우고 매끈하게 함
import base64,re,json,os,numpy as np,trimesh,fast_simplification
from scipy import ndimage as nd
from skimage.measure import marching_cubes
here=os.path.dirname(os.path.abspath(__file__));src=open(here+'/../src/geo.js').read()
LO=np.array(json.loads(re.search(r'LO=(\[[^\]]*\])',src)[1]));SP=float(re.search(r'SP=([\d.]+)',src)[1])
p,f=re.search(r'"epiglottis": ?\["([^"]*)", ?"([^"]*)"',src).groups();p=np.frombuffer(base64.b64decode(p),np.uint16).reshape(-1,3)/65535*SP+LO
m=trimesh.Trimesh(p,np.frombuffer(base64.b64decode(f),np.uint16).reshape(-1,3).astype(int))
h=.025;lo=m.bounds[0]-.4;N=np.ceil((m.bounds[1]+.4-lo)/h).astype(int);q,_=trimesh.sample.sample_surface(m,400000,seed=1);b=np.zeros(N,bool);b[tuple(np.floor((q-lo)/h+.5).astype(int).T)]=1
d=nd.distance_transform_edt(~b)*h;R=.13;v=d<R;v=nd.binary_fill_holes(v);v=nd.distance_transform_edt(v)*h>R-.012;v=v|v[::-1] if abs(lo[0]+(N[0]-1)*h/2)<h else v
V,F,_,_=marching_cubes(nd.gaussian_filter(v.astype(float),1.6),.42);g=trimesh.Trimesh(V*h+lo,F);g=max(g.split(only_watertight=False),key=lambda c:len(c.faces));trimesh.smoothing.filter_taubin(g,iterations=20)
V,F=fast_simplification.simplify(np.array(g.vertices,np.float32),np.array(g.faces),target_count=5200,agg=3);g=trimesh.Trimesh(V,F)
if g.volume<0:g.invert()
lo=g.bounds[0];s=float((g.bounds[1]-lo).max());e=lambda a:base64.b64encode(np.asarray(a,np.uint16).tobytes()).decode()
open(here+'/../src/epi.js','w').write('// tools/epi.py로 만든 파일이므로 고치지 않음\nexport const LOW=%s,SPAN=%.5f,EPI=["%s","%s"];\n'%(json.dumps(lo.round(5).tolist()),s,e(np.clip((g.vertices-lo)/s*65535,0,65535).round()),e(g.faces)))
print(len(g.vertices),len(g.faces),'구멍 수',(2-g.euler_number)//2,g.bounds.round(2).tolist())
