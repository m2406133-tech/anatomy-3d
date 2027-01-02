// 눈알: 모델에 없어 직접 그림. 눈꺼풀은 얼굴 피부(skin.js)와 한 장으로 이어져 있음(tools/skin.py의 EYE와 자리가 같아야 함)
import * as THREE from 'three';
export const EYE=[3.05,159,6.72],ER=1.1; // 왼쪽 눈의 가운데와 반지름. 오른쪽은 x가 음수
export const FULL={value:0}; // 비치게 그리는 눈을 불투명하게 하는 정도(인두염을 앞에서 볼 때 얼굴이 불투명해지는 만큼)
export function eyes(){const P=[],I=[],g=new THREE.SphereGeometry(ER,64,44),p=g.attributes.position;for(const d of[-1,1]){const n=P.length/3;for(let i=0;i<p.count;i++)P.push(d*EYE[0]+p.getX(i),EYE[1]+p.getY(i),EYE[2]+p.getZ(i));for(const i of g.index.array)I.push(i+n);}return[new Float32Array(P),new Uint16Array(I)];}
// 흰자위, 갈색 홍채, 동공. 비치게 그릴 때는 홍채를 조금 더 진하게
export function dress(s){const n=v=>v.toFixed(3);s.uniforms.full=FULL;
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n wp=(position-vec3(sign(position.x)*${n(EYE[0])},${n(EYE[1])},${n(EYE[2])}))/${n(ER)};`);
 s.fragmentShader='varying vec3 wp;uniform float full;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{float r=length(wp.xy),w=fwidth(r)+.004,a=atan(wp.y,wp.x),fr=step(0.,wp.z),in1=fr*(1.-smoothstep(.53-w,.53+w,r)),pu=fr*(1.-smoothstep(.2-w,.2+w,r));
vec3 ir=mix(vec3(.40,.22,.11),vec3(.20,.10,.05),smoothstep(.24,.52,r))*(.86+.16*sin(a*37.)*sin(a*23.+r*9.));ir*=1.-.6*smoothstep(.46,.53,r);
vec3 sc=mix(vec3(1.),vec3(1.,.80,.76),smoothstep(.62,1.,abs(wp.x)));
diffuseColor.rgb*=mix(mix(sc,ir,in1),vec3(.012),pu)*mix(.62,1.,smoothstep(.5,.24,wp.y));diffuseColor.rgb+=(1.-smoothstep(.055,.085,length(wp.xy-vec2(-.15,.17))))*step(0.,wp.z)*.85;if(diffuseColor.a<1.)diffuseColor.a=min(1.,mix(diffuseColor.a*(1.6+1.6*in1),1.,full));}`);}
