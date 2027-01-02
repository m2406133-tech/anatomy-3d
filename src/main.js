import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {LO,SP,GEO} from './geo.js';
import {LOW,SPAN,SKIN} from './skin.js';
import {TCOL,tonsils,dress as grain} from './tonsil.js';
import {eyes,dress as iris} from './eye.js';
import {createMotion,WAY,SINUS} from './motion.js';
import {bi} from './names.js';
// id: [group, 이름, 영문, 색, 설명[], 출처, 모식 여부]
const S={
s_max:['부비동','상악동','Maxillary sinus',0x46b98a,['부비동 중 가장 크고, 세균성 부비동염이 가장 잘 생기는 위치','윗니 통증은 상악동염을 의심하는 증상 중 하나','코 세척 때 세척액이 이곳부터 차오름'],'2강, 3강','원본 모델의 빈 공간이 실제보다 작아 상악골 벽 두께만 남기고 넓혔습니다. 코 세척에서 차오르는 순서는 Part5 강의에서 상악동, 전두동, 접형동입니다. Part5 교재와 감기약 강의록에는 사골동이 상악동보다 먼저 나옵니다.'],
s_front:['부비동','전두동','Frontal sinus',0x9d83e6,['이마 안쪽, 피부와 가까운 쪽에 위치','코 세척 때 상악동이 찬 뒤 전두동까지 차오름'],'2강, 3강'],
s_eth:['부비동','사골동','Ethmoid sinus',0x4b9fe6,['두 눈 사이에 위치','작은 방 여러 개가 모여 있음 (모델에서는 앞, 중간, 뒤로 나뉨)'],'2강'],
s_sph:['부비동','접형동','Sphenoid sinus',0xd6c04c,['몸 깊숙이 위치해서 얼굴 앞쪽 그림에는 잘 나오지 않음','코 세척 때 뒤쪽의 접형동까지 차오름'],'2강, 3강'],
ostium:['부비동','개구부','Ostium',0xf2545f,['지름 0.3~0.6 cm, 부비동과 비강을 연결','섬모가 매우 많아 끈적한 코를 비강으로 퍼냄','둘레 점막의 시누소이드가 팽창하고 분비물 점도가 올라가면 완전히 막힘','비충혈제거제: 시누소이드 수축 → 개구부가 넓어짐 → 배출'],'2강','모델에 없는 구조라 통로 모양으로 그려 넣었습니다. 사골동의 개구부는 생략했습니다.'],
inferior:['비강','하비갑개','Inferior nasal concha',0xd9596b,['시누소이드 팽창과 혈장 누출 → 점막이 부풀어 코막힘','감기: 교감신경 지배력 상실 / 비염: 히스타민, 류코트리엔 → 시누소이드 팽창'],'1강, 7강','뼈 모델에 점막 두께를 입혔습니다. 비갑개라는 이름은 감기약 강의록에 나오고, 위치는 해부학 보충입니다.'],
middle:['비강','중비갑개','Middle nasal concha',0xc9707c,['상악동과 전두동의 개구부가 이 바깥쪽 틈인 중비도로 열림'],'해부학 보충','감기약 강의록에는 감기 때 중비갑개가 울혈되어 중비도가 좁아진다고 나옵니다. 개구부가 열리는 위치는 해부학 보충입니다. 사골에서 이 부분만 떼어 내 점막 두께를 입혔습니다.'],
mucosa:['비강','비강 점막','Nasal mucosa',0xe39a96,['점막하샘과 비강샘(Nasal gland)에서 콧물을 분비','비충혈제거제는 점막의 시누소이드를 수축시켜 비강 기도저항을 낮춤'],'1강, 2강'],
septum:['비강','비중격연골','Septal cartilage',0x9fc4d6,['좌우 비강을 나누는 벽의 앞쪽'],'해부학 보충'],
cartilage:['비강','코연골','Nasal cartilages',0xb4d3df,['콧등과 콧방울의 모양을 잡아 줌'],'해부학 보충'],
tear:['비강','눈물길','Nasolacrimal duct',0x46c9d8,['눈물이 비강으로 떨어지는 통로','강의 그림에서 굉장히 크게 보이던 구멍. 부비동의 개구부와 헷갈리지 않기'],'2강','모델에 없는 구조라 통로 모양으로 그려 넣었습니다.'],
nasopharynx:['인두와 편도','비인두','Nasopharynx',0xd48aa8,['코의 바로 뒤쪽','리노바이러스가 주로 증식하는 곳. 대개 여기서 감염이 시작되어 인후통이 먼저 나타남','유스타키오관이 옆벽으로 열리고, 천장에 인두편도가 있음'],'1강','유스타키오관과 인두편도의 위치는 해부학 보충입니다.'],
oropharynx:['인두와 편도','구인두','Oropharynx',0xc9788f,['입을 벌렸을 때 관찰되는 부위','침을 삼킬 때 통증이 있으면 구인두염을 의심'],'1강'],
hypopharynx:['인두와 편도','후두인두','Laryngopharynx, Hypopharynx',0xb8688f,['후두경으로 관찰해야 하는 부위','목 깊은 곳이 따갑고 말할 때 통증이 있으면 후두인두염을 의심'],'1강','원본 모델에서는 후두 안쪽까지 하나의 막으로 이어져 있습니다.'],
tube:['인두와 편도','유스타키오관','Eustachian tube',0xc07be0,['얇지만 점막이 있어서 감기 때 비강처럼 붓고 좁아짐','기침, 재채기가 바이러스를 중이로 밀어 넣음 → 중이염'],'3강, 5강','모델에 없는 구조라 통로 모양으로 그려 넣었습니다. 기침과 재채기가 원인이라는 설명은 Part5의 내용이고, 감기약 강의록은 코를 세게 풀 때 분비물이 밀려갈 가능성을 말합니다.'],
ear:['인두와 편도','중이 이소골','Auditory ossicles',0xf0e2b8,['유스타키오관의 반대쪽 끝','이 모델에서는 중이의 위치를 이소골로 표시'],'3강'],
adenoid:['인두와 편도','인두편도','Pharyngeal tonsil, Adenoid',0xe07a52,['편도 4개(인두, 이관, 구개, 설편도) 중 하나','외부 물질과 가장 먼저 싸우는 면역기관'],'1강','모델에 없는 구조라 위치에 맞춰 그려 넣었습니다.'],
tonsil:['인두와 편도','구개편도','Palatine tonsil',TCOL,['입을 벌렸을 때 보이는 편도','콧물과 기침 없이 목만 아프고 비대 → 세균성 인두염부터 생각하기'],'1강','모델의 구개편도가 인두 바깥의 높은 자리에 있어, 감기약 강의록 PDF 35쪽 그림에 맞춰 연구개 아래 양옆에 새로 그렸습니다. 인두염 움직임의 평소 모습과 같은 것입니다.'],
t_tub:['인두와 편도','이관편도','Tubal tonsil',0xf09a4a,['편도 4개(인두, 이관, 구개, 설편도) 중 하나','유스타키오관이 열리는 곳 옆에 위치'],'1강','모델에 없는 구조라 위치에 맞춰 그려 넣었습니다. 위치 설명은 해부학 보충입니다.'],
t_ling:['인두와 편도','설편도','Lingual tonsil',0xf0a27c,['편도 4개(인두, 이관, 구개, 설편도) 중 하나','혀뿌리에 위치'],'1강','모델에 없는 구조라 혀뿌리 표면에 그려 넣었습니다. 위치 설명은 해부학 보충입니다.'],
tongue:['인두와 편도','혀','Tongue',0xc4666e,['구인두와 후두개의 위치를 가늠하는 용도'],'해부학 보충'],
palate:['인두와 편도','연구개와 목젖','Soft palate, uvula',0xcf7f8b,['비인두와 입안 쪽을 나누는 부드러운 천장'],'해부학 보충'],
epiglottis:['후두','후두개','Epiglottis',0xe6b86a,['삼킬 때 후두 입구를 덮는 구조물','후두개염: 주로 세균 감염으로 부어 기도를 막을 수 있음','침을 흘리고, 목소리가 먹먹하고, 누우면 숨이 참'],'1강'],
larynx:['후두','후두 연골','Laryngeal cartilages',0x8fb8c9,['상기도의 가장 아래쪽. 상기도는 코에서 후두까지를 말함','감기가 후두까지 침범하면 쉰 목소리와 기침이 발생','후두염: 성대 또는 그 주변 후두의 염증. 대부분 바이러스가 원인'],'1강','갑상연골, 윤상연골, 피열연골, 소각연골을 묶은 것입니다.'],
vocal:['후두','성대','Vocal folds',0xf6efe0,['쉰 목소리: 성대 자체의 이상','먹먹한 목소리: 성대 위쪽이 부어 공명이 차단됨'],'1강','모델에 없는 구조라 갑상연골 안쪽과 피열연골 사이를 이어 그려 넣었습니다.'],
trachea:['후두','기관','Trachea',0x9db5ae,['후두 아래로 이어지는 숨길. 여기부터는 하기도'],'해부학 보충','윗부분만 남겼습니다.'],
n_tri:['신경','삼차신경','Trigeminal nerve',0xf2c530,['감기 바이러스가 삼차신경을 자극 → 뇌를 경유 → 부교감신경 활성화','뇌의 재채기 중추도 삼차신경의 자극을 받음'],'1강','뇌에서 나온 줄기와 큰 가지는 모델에 있고, 코 안으로 들어가는 가지는 그려 넣었습니다.'],
n_med:['신경','연수 재채기 중추','Sneeze center, Medulla oblongata',0xb7a3d9,['재채기 중추가 삼차신경의 자극을 받음','여러 근육을 동원하고, 동시에 부교감신경을 활성화 → 콧물 양이 순간적으로 증가','그래서 부교감신경 차단제가 있으면 재채기가 억제됨'],'1강','Part5는 뇌에 있다고만 설명하고, 연수라는 위치는 감기약 강의록에 나옵니다.'],
n_pons:['신경','다리뇌와 중간뇌','Pons, midbrain',0x9a8fb0,['삼차신경이 다리뇌로 들어감'],'해부학 보충'],
n_para:['신경','부교감신경','Parasympathetic nerve',0x43c76a,['비강과 부비동의 점막하샘, 비강샘(Nasal gland)에서 분비를 촉진 → 콧물','혈관도 확장시킴','감기 초반 약 4~5일의 콧물은 부교감신경 차단제에 잘 반응함'],'1강','안면신경을 지나 익구개신경절로 가는 길은 보충한 내용입니다. 모델의 안면신경을 따라 앞부분을 그리고, 나머지도 그려 넣었습니다.'],
n_sym:['신경','교감신경','Sympathetic nerve',0x4aa3ff,['평소: 말단의 norepinephrine이 α1 수용체에 결합 → 평활근 수축 → 시누소이드가 눌려 있음','감기: 한쪽 코의 교감신경 지배력이 떨어짐 → 시누소이드 팽창 → 한쪽 코막힘','1주일 정도에 걸쳐 서서히 회복'],'1강','목에서 코까지 가는 길은 보충한 내용이고, 전체를 그려 넣었습니다. α1은 Part5의 설명이고, 감기약 강의록은 정맥 쪽 수축이 주로 α2 수용체를 통한다고 설명합니다.'],
n_ppg:['신경','익구개신경절','Pterygopalatine ganglion',0xe8f0e0,['부교감신경이 신경세포를 바꾸는 곳','감각신경과 교감신경은 그대로 지나감'],'해부학 보충','모델에 없는 구조라 위치에 맞춰 그려 넣었습니다.'],
teeth:['뼈와 피부','윗니','Upper teeth',0xf4efe2,['상악동 바로 아래에 뿌리가 있음','상악동염 → 윗니 통증 → 치과에 갔다가 이비인후과로 안내받기도 함'],'2강'],
b_maxilla:['뼈와 피부','상악골','Maxilla',0xd8cdb4,['안에 상악동이 있음'],'해부학 보충'],
b_frontal:['뼈와 피부','전두골','Frontal bone',0xd2c7ae,['안에 전두동이 있음'],'해부학 보충'],
b_ethmoid:['뼈와 피부','사골','Ethmoid bone',0xc6b996,['안에 사골동이 있고, 중비갑개가 이 뼈의 일부'],'해부학 보충'],
b_sphenoid:['뼈와 피부','접형골','Sphenoid bone',0xc9c0a6,['안에 접형동이 있음'],'해부학 보충'],
vomer:['뼈와 피부','서골','Vomer',0xcdbf9c,['비중격의 뒤쪽 아래 부분'],'해부학 보충'],
b_nasal:['뼈와 피부','코뼈','Nasal bone',0xdcd2ba,['콧등 위쪽의 단단한 부분'],'해부학 보충'],
b_lacrimal:['뼈와 피부','눈물뼈','Lacrimal bone',0xc7b78f,['눈물길이 시작되는 곳'],'해부학 보충'],
b_palatine:['뼈와 피부','구개골','Palatine bone',0xcabf9f,['입천장의 뒤쪽 뼈'],'해부학 보충'],
b_mandible:['뼈와 피부','아래턱뼈와 아랫니','Mandible, lower teeth',0xd6cab0,['혀와 목의 위치를 가늠하는 용도'],'해부학 보충'],
b_hyoid:['뼈와 피부','목뿔뼈','Hyoid bone',0xd9ceb2,['혀뿌리와 후두 사이에 있는 뼈'],'해부학 보충'],
b_zygoma:['뼈와 피부','광대뼈','Zygomatic bone',0xd5c9ae,['상악골의 바깥쪽에 붙음'],'해부학 보충'],
skin:['뼈와 피부','얼굴 피부','Skin',0xd9a88c,['겉에서 본 위치를 가늠하는 용도'],'해부학 보충','모델의 피부가 여러 조각으로 나뉘어 있어, 이음새 없이 한 장으로 다시 만들었습니다. 눈꺼풀도 이 피부에 이어 그렸습니다. 귀는 없습니다.'],
eye:['뼈와 피부','눈','Eye',0xf4f1ec,['겉에서 본 위치를 가늠하는 용도'],'해부학 보충','모델에 없는 구조라 눈알 모양으로 그려 넣었습니다. 눈동자의 색은 임의로 정했습니다.']};
const GRP={부비동:'Paranasal sinuses',비강:'Nasal cavity','인두와 편도':'Pharynx, tonsils',후두:'Larynx',신경:'Nerves','뼈와 피부':'Bones, skin'};
for(const s of Object.values(S)){s[0]+=`(${GRP[s[0]]})`;s[1]+=`(${s[2]})`;}
// 감기약 강의록 PDF에서 근거가 되는 쪽 (인쇄된 쪽수 + 5)
const PDF={s_max:'10, 79, 86',s_front:'79',s_eth:'79, 85',s_sph:'79',ostium:'84, 85, 87',inferior:'16, 22',middle:'85',mucosa:'16, 17, 22, 51',tear:'16, 84',nasopharynx:'10, 12, 16',oropharynx:'10',hypopharynx:'10',tube:'23, 97, 98',ear:'23, 97',adenoid:'35',tonsil:'30, 31, 35',t_tub:'35',t_ling:'35',epiglottis:'33, 34',larynx:'10, 11',vocal:'10, 11',n_tri:'16, 17',n_med:'16, 18',n_para:'16, 17, 18',n_sym:'22',teeth:'86'};
const BONE=Object.keys(S).filter(k=>k.startsWith('b_')||k==='vomer'||k==='teeth');
const PHAR=['nasopharynx','oropharynx','hypopharynx'], WALL=['mucosa',...PHAR]; // 얇은 벽
const THROAT=['oropharynx','hypopharynx','t_tub','t_ling','tongue','epiglottis','larynx','vocal','trachea','b_mandible','b_hyoid'];
const MOVE={motion:['skin','inferior','septum','vomer','n_sym','n_para',...WAY],runny:['skin','inferior','septum','vomer','tear','n_tri','n_med','n_pons','n_para',...SINUS,...WAY],ostium:['skin','inferior','septum','vomer','tear','teeth','s_max','s_front','s_eth','s_sph','ostium',...WAY],rinse:['skin','inferior','septum','vomer','tear','teeth','s_max','s_front','s_eth','s_sph','ostium',...WAY],tube:['skin','septum','tube','ear',...WAY],epiglottitis:['skin','septum','teeth',...WAY],pharyngitis:['skin','teeth','tonsil',...WAY],cough:['skin','septum','teeth','n_med','n_pons',...WAY]}; // 움직임 화면(코막힘, 콧물, 부비동 개구부)에 쓰는 구조
const MID=['septum',...PHAR,'adenoid','t_ling','tongue','palate','epiglottis','larynx','trachea','n_med','n_pons','vomer','b_ethmoid','b_sphenoid','b_frontal','b_mandible','b_hyoid','skin']; // 가운데에 하나만 있는 구조
const NERVE=Object.keys(S).filter(k=>k.startsWith('n_'));
const $=q=>document.querySelector(q), stage=$('#stage'), PHONE=matchMedia('(max-width:700px),(max-height:500px)'); // page.html의 휴대폰 조건과 같아야 함
const R=new THREE.WebGLRenderer({antialias:true,stencil:true}); R.localClippingEnabled=true; R.setPixelRatio(Math.min(devicePixelRatio,2)); stage.prepend(R.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x121315);
const cam=new THREE.PerspectiveCamera(28,1,.5,300); scene.add(cam);
scene.add(new THREE.HemisphereLight(0xffffff,0x4a4038,1.5));
const key=new THREE.DirectionalLight(0xfff4e8,2.3); key.position.set(-6,8,4); cam.add(key);
const rim=new THREE.DirectionalLight(0xbcd4ff,.8); rim.position.set(10,2,-6); cam.add(rim);
const ctl=new OrbitControls(cam,R.domElement); ctl.zoomToCursor=true; ctl.minDistance=3; ctl.maxDistance=80; ctl.addEventListener('change',draw);
const plane=new THREE.Plane(new THREE.Vector3(-1,0,0),-.2); // 환자 오른쪽 절반(x<-0.2)만 남김
const HALF={'-1':new THREE.Plane(new THREE.Vector3(1,0,0),0),1:new THREE.Plane(new THREE.Vector3(-1,0,0),0)}; // side 값 -1은 환자 오른쪽, 1은 왼쪽을 숨김
const sideName=d=>d<0?'오른쪽':'왼쪽';
const dec=(b,C)=>new C(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
const M={}, LINE={}, FREE={}, RES={value:new THREE.Vector2(1,1)}, EDGE={value:new THREE.Color(1,1,1)}; let light=false;
let count=0; function make(k,g){
 const m=new THREE.MeshStandardMaterial({color:S[k][3],roughness:.58,side:THREE.DoubleSide});
 m.userData.cap={value:0}; m.userData.glass={value:0}; // cap: 잘린 면을 단색으로 메움, glass: 가운데는 비치고 윤곽은 남는 반투명
 if(k==='tonsil'){m.roughness=.3;m.customProgramCacheKey=()=>'tonsil';}
 if(k==='eye'){m.roughness=.12;m.side=THREE.FrontSide;m.customProgramCacheKey=()=>'eye';}
 m.onBeforeCompile=s=>{if(k==='tonsil')grain(s);if(k==='eye')iris(s);s.uniforms.cap=m.userData.cap;s.uniforms.glass=m.userData.glass;s.uniforms.edge=EDGE;s.fragmentShader='uniform float cap,glass;uniform vec3 edge;\n'+s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n if(glass>.5){float e=pow(1.-min(1.,abs(dot(normal,normalize(vViewPosition)))),1.8);gl_FragColor=vec4(mix(gl_FragColor.rgb,edge,e*.45),mix(.2,.9,e));}\n if(cap>.5&&!gl_FrontFacing)gl_FragColor=vec4(sRGBTransferOETF(vec4(diffuse*.62+emissive,1.)).rgb,opacity);');};
 if(WALL.includes(k)){m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=0;}
 const o=new THREE.Mesh(g,m); o.userData.k=k; scene.add(o);
 // 반투명 구조의 바깥 윤곽선: 본체가 스텐실에 찍은 자리 밖으로 삐져나온 부분만 그림
 const n=++count; m.stencilRef=n; m.stencilFunc=THREE.AlwaysStencilFunc; m.stencilZPass=m.stencilZFail=THREE.ReplaceStencilOp;
 const l=new THREE.MeshBasicMaterial({color:0x8fe3ff,side:THREE.DoubleSide,transparent:true,depthWrite:false,stencilWrite:true,stencilRef:n,stencilFunc:THREE.NotEqualStencilFunc});
 l.onBeforeCompile=s=>{s.uniforms.res=RES;s.vertexShader='uniform vec2 res;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec2 d=(projectionMatrix*vec4(normalMatrix*normal,0.)).xy*res; gl_Position.xy+=d/max(length(d),1e-5)*4./res*gl_Position.w;');};
 const e=new THREE.Mesh(g,l); e.visible=false; e.renderOrder=2*n+1; scene.add(e); return[o,e];}
for(const k in S){const [p,f]=k==='skin'?SKIN:GEO[k]||[],T=k==='tonsil'?tonsils():k==='eye'&&eyes(),q=T?[]:dec(p,Uint16Array),a=T?T[0]:new Float32Array(q.length),[L,W]=k==='skin'?[LOW,SPAN]:[LO,SP]; // 피부는 조각 36개를 이음매 없이 이은 것(tools/skin.py)
 for(let i=0;i<q.length;i++)a[i]=q[i]/65535*W+L[i%3];
 const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(a,3)); g.setIndex(new THREE.BufferAttribute(T?T[1]:dec(f,Uint16Array),1)); // 구개편도는 모델의 것이 인두 바깥의 높은 자리에 있어 쓰지 않고, 인두염 움직임과 같은 것을 씀
 g.computeVertexNormals();
 [M[k],LINE[k]]=make(k,g);}
// 떼어 낸 조각: st.off['구조:쪽']에 옮긴 만큼을 둠. 쪽은 0 전체, -1 환자 오른쪽, 1 왼쪽. 아직 붙어 있을 때만 윤곽(ghost)을 비쳐 보이고, 떨어진 뒤에는 원래 자리와 이어 주는 선(tie)만 남김
// st.mir: 좌우가 양옆으로 대칭으로 벌어지는 구조. 두 조각을 늘 함께 다룸
const offKeys=(k,d)=>[k+':0',...(d&&!st.mir.includes(k)?[k+':'+d]:[k+':-1',k+':1'])].filter(q=>q in st.off);
function ballOf(k,d){const p=M[k].geometry.attributes.position,b=new THREE.Box3(),v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(!d||v.x*d>0)b.expandByPoint(v);}return b.getBoundingSphere(new THREE.Sphere());}
function piece(q){if(FREE[q])return FREE[q];const [k,d]=q.split(':'),g=M[k].geometry,[o,line]=make(k,g),c=ballOf(k,+d).center;o.userData.d=+d;
 const ghost=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,clipping:true,uniforms:{tint:{value:new THREE.Color()}},vertexShader:'#include <clipping_planes_pars_vertex>\nvarying vec3 n,v;void main(){\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\nn=normalMatrix*normal;v=-mvPosition.xyz;}',fragmentShader:'#include <clipping_planes_pars_fragment>\nuniform vec3 tint;varying vec3 n,v;void main(){\n#include <clipping_planes_fragment>\nfloat e=pow(1.-min(1.,abs(dot(normalize(n),normalize(v)))),2.);gl_FragColor=vec4(tint,mix(.05,.7,e));}'})),
 tie=new THREE.Line(new THREE.BufferGeometry().setFromPoints([c,c]),new THREE.LineDashedMaterial({dashSize:.25,gapSize:.18,transparent:true,opacity:.75,depthTest:false}));ghost.renderOrder=tie.renderOrder=400;tie.frustumCulled=false;scene.add(ghost,tie);
 return FREE[q]={k,d:+d,o,line,ghost,tie,c,clip:[]};}
const moveClip=(P,v)=>{const Q=P.clone();Q.constant-=P.normal.dot(v);return Q;};
// 조각을 옮긴 자리에 둠. 자르기와 좌우 숨기기는 조각에 붙어 함께 움직임
function place(q){const f=FREE[q],v=new THREE.Vector3(...st.off[q]);f.o.position.copy(v);f.line.position.copy(v);f.o.updateMatrixWorld();const cl=f.clip.map(P=>moveClip(P,v));f.o.material.clippingPlanes=f.line.material.clippingPlanes=cl;
 const p=f.tie.geometry.attributes.position;p.setXYZ(1,f.c.x+v.x,f.c.y+v.y,f.c.z+v.z);p.needsUpdate=true;f.tie.computeLineDistances();f.ghost.visible=waits(q)&&!st.iso;}
// 상태: hidden, faded(프리셋이 흐리게 둔 뼈), glass(사용자가 반투명으로 둔 구조), cut, sel, iso, trans
let st, motion=null, hist=[]; const NORMAL=()=>({hidden:['skin','eye',...NERVE],faded:[...BONE],glass:[],cut:false,sel:null,at:0,side:{},iso:false,trans:false,off:{},mir:[]});
const save=()=>{hist.push(JSON.stringify(st)); if(hist.length>60)hist.shift();};
const vis=k=>st.iso&&st.sel?k===st.sel:!st.hidden.includes(k);
const semi=k=>st.faded.includes(k)||st.glass.includes(k);
const faded=k=>semi(k)||!!(st.trans&&st.sel&&k!==st.sel);
function apply(){ untag(); plane.constant=st.hidden.includes('n_tri')?-.2:-.06;
 const dress=(k,o,line,seen,f,cl)=>{const m=o.material,dim=st.trans&&st.sel&&k!==st.sel; o.visible=seen; m.transparent=f; m.userData.glass.value=!dim&&(st.glass.includes(k)||k===st.sel&&f)?1:0; m.opacity=f?(dim?(k==='skin'?.03:.07):.16):1; m.depthWrite=!f; const on=m.userData.glass.value>0; o.renderOrder=on?2*m.stencilRef:f?1:0; m.stencilWrite=on; line.visible=on&&o.visible; line.material.clippingPlanes=cl; line.material.color.setHex(k===st.sel?(light?0xc85f00:0xffb84d):light?0x0a6fa8:0x8fe3ff);
  m.clippingPlanes=cl; m.userData.cap.value=(st.cut||st.side[k]&&MID.includes(k))&&!/^(s_|tube|tear|ostium|mucosa|nasopharynx|oropharynx|hypopharynx)/.test(k)?1:0; if(m.polygonOffset)m.polygonOffsetUnits=st.cut?-250:0; m.color.setHex(k===st.sel?0xff9f1c:S[k][3]); if(light&&f&&k!==st.sel)m.color.multiplyScalar(.3); m.emissive.setHex(k===st.sel?0x4a2600:0); m.needsUpdate=true;};
 for(const k in M)dress(k,M[k],LINE[k],vis(k)&&!(k+':0' in st.off),faded(k),[st.cut&&plane,HALF[st.side[k]],...[-1,1].map(d=>k+':'+d in st.off&&HALF[d])].filter(Boolean));
 for(const q in st.off)piece(q);
 for(const q in FREE){const f=FREE[q],{k,d}=f,seen=q in st.off&&vis(k)&&!(d&&st.side[k]===d); f.o.visible=f.line.visible=f.ghost.visible=f.tie.visible=seen; if(!seen)continue;
  f.clip=[st.cut&&plane,d?HALF[-d]:HALF[st.side[k]]].filter(Boolean); dress(k,f.o,f.line,true,st.glass.includes(k)||!!(st.trans&&st.sel&&k!==st.sel),f.clip); place(q);
  f.tie.visible=!st.iso; f.ghost.material.clippingPlanes=f.clip; f.ghost.material.uniforms.tint.value.setHex(S[k][3]).multiplyScalar(light?.55:1); f.tie.material.color.setHex(light?0x5a554c:0xd8d4cc);}
 {const L=Object.keys(st.off),w=L.some(waits);$('#free').hidden=!L.length;$('#free').classList.toggle('wait',w);$('#free span').textContent=w?L.some(q=>waits(q)&&st.mir.includes(q.split(':')[0]))?'주황색 구조를 한쪽만 끌면 좌우가 양옆으로 벌어집니다. ':'주황색 구조를 끌면 떨어져 나옵니다. ':'떼어 낸 구조를 끌면 그 구조만 움직입니다. ';$('#home').hidden=L.every(waits);}
 if(st.motion&&!motion)motion=createMotion({scene,M,cam,ctl,stage,draw,fly,fit,untag,slow,PHONE}); if(motion)motion.sync(st.motion,{vis,light,sel:st}); if(st.motion)LINE.inferior.visible=LINE.skin.visible=false;
 document.querySelectorAll('#list li[data-k]').forEach(li=>{const k=li.dataset.k; li.classList.toggle('sel',k===st.sel); li.classList.toggle('off',!vis(k)); const e=li.querySelector('.eye'); e.textContent=vis(k)?'숨김':'표시';});
 const s=st.sel&&S[st.sel]; $('#card').hidden=!s;
 if(s){$('#nm').textContent=s[1];$('#tx').replaceChildren(...s[4].map(t=>{const l=document.createElement('li');l.textContent=bi(t);return l;}));$('#src').textContent=[s[5]!=='해부학 보충'&&'Part5 강의: '+s[5],PDF[st.sel]&&'감기약 강의록: PDF '+PDF[st.sel]+'쪽'].filter(Boolean).join('\n')||'강의에 없는 해부학 보충';$('#mo').textContent=bi(s[6]||'');}
 $('#hide').textContent=s&&byside(st.sel)&&st.at?sideName(st.at)+' 숨기기':'숨기기'; for(const b of['trans','iso','hide','center'])$('#'+b).disabled=!s; $('#pull').disabled=!s||!!st.motion; {const L=s?offKeys(st.sel,st.at):[];$('#pull').textContent=!L.length?'떼어 내기':waiting(L)?'떼어 내기 취소':'제자리로';} $('#trans').setAttribute('aria-pressed',st.trans);$('#iso').setAttribute('aria-pressed',st.iso);$('#cut').setAttribute('aria-pressed',st.cut);$('#cut').disabled=!!st.motion;$('#undo').disabled=!hist.length; $('#flow').hidden=st.iso||!['n_tri','n_para','n_sym'].every(vis); stage.classList.toggle('low',!$('#flow').hidden&&!!s); document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===st.sel)); draw();}
let queued=0; function draw(){if(!queued)queued=requestAnimationFrame(()=>{queued=0;R.render(scene,cam);});}
let anim=0; const slow=matchMedia('(prefers-reduced-motion:reduce)').matches;
function fly(pos,tar,ms=450){cancelAnimationFrame(anim);const p0=cam.position.clone(),t0=ctl.target.clone(),d0=p0.clone().sub(t0),d1=pos.clone().sub(tar),s0=new THREE.Spherical().setFromVector3(d0),s1=new THREE.Spherical().setFromVector3(d1),b=performance.now();
 let dt=s1.theta-s0.theta; dt=Math.atan2(Math.sin(dt),Math.cos(dt));
 const go=n=>{let u=slow?1:Math.min(1,Math.max(0,(n-b)/ms));u=u*u*(3-2*u);ctl.target.lerpVectors(t0,tar,u);const s=new THREE.Spherical(s0.radius+(s1.radius-s0.radius)*u,s0.phi+(s1.phi-s0.phi)*u,s0.theta+dt*u);cam.position.setFromSpherical(s).add(ctl.target);ctl.update();draw();if(u<1)anim=requestAnimationFrame(go);};go(b);}
const V=(x,y,z)=>new THREE.Vector3(x,y,z), fit=()=>Math.max(1,1.05*stage.clientHeight/stage.clientWidth); // 화면 구성이 바뀐 직후에도 맞도록 실제 크기로 계산
const view=(d,t,r)=>fly(t.clone().add(d.normalize().multiplyScalar(r*fit())),t);
const PRE={sinus(){st=NORMAL();st.hidden.push('mucosa','palate');st.faded.push(...PHAR,'tongue');view(V(-.75,.08,1),V(0,155.2,4),45);},
 inside(){st=NORMAL();st.hidden=['cartilage',...NERVE];st.faded=[];st.cut=true;view(V(1,.03,.12),V(0,154.2,4.2),38);},
 nerve(){st=NORMAL();st.hidden=['skin','eye','cartilage','septum','mucosa','nasopharynx','palate','ostium','tear','tube','ear','adenoid','tonsil','s_max','s_front','s_eth','s_sph',...THROAT];st.cut=true;view(V(1,.06,.3),V(-1,155.6,2.8),29);},
 face(){st=NORMAL();st.hidden=[...NERVE];st.faded=[];view(V(-.5,.08,1),V(0,155.5,4),50);},
 motion(n='motion'){st=NORMAL();st.motion=n;st.parts=[];st.hidden=Object.keys(S).filter(k=>k!=='eye'&&!MOVE[n].includes(k));st.faded=['eye','inferior','septum','vomer','tear','teeth',...n==='cough'?['n_med','n_pons']:[]];if(!tags)$('#tags').click();},
 runny(){PRE.motion('runny');},ostium(){PRE.motion('ostium');},rinse(){PRE.motion('rinse');},cough(){PRE.motion('cough');},tube(){PRE.motion('tube');},epiglottitis(){PRE.motion('epiglottitis');},pharyngitis(){PRE.motion('pharyngitis');},
 bone(){st=NORMAL();st.faded=[];view(V(-.5,.08,1),V(0,155.5,4),50);}};
function preset(n){if(st)save();$('#motion').hidden=!(n in MOVE);PRE[n]();document.querySelectorAll('[data-pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pre===n));apply();if(st.motion)motion.start();}
// 좌우로 있는 구조는 한쪽씩 숨김. 나머지 한쪽까지 숨기면 전체 숨김
const byside=k=>!MID.includes(k)&&!st.side[k];
function hideSide(k,d){if(d&&!st.side[k])st.side[k]=d;else{st.hidden=[...without(st.hidden,k),k];delete st.side[k];} st.sel=null;st.iso=st.trans=false;}
const seek=k=>{const li=document.querySelector(`#list li[data-k=${k}]`),L=$('#list');L.scrollTop=li.offsetTop-L.clientHeight/2;};
function select(k,go,d=0){st.at=d; forget(Object.keys(st.off).filter(q=>waits(q)&&q.split(':')[0]!==k)); if(k&&!vis(k)){save();st.iso=false;st.hidden=st.hidden.filter(h=>h!==k);} if(k!==st.sel)$('footer').scrollLeft=0; st.sel=k; if(k&&go&&!st.iso)st.trans=true; if(!k){st.iso=st.trans=false;} apply(); if(k)seek(k); if(go&&k)center();}
function center(){const g=M[st.sel].geometry;g.computeBoundingSphere();const L=offKeys(st.sel,st.at),two=L.length>1,q=two?st.sel+':0':L[0],b=q?ballOf(st.sel,+q.split(':')[1]):g.boundingSphere.clone();if(two)for(const e of L){const v=V(...st.off[e]);b.center.addScaledVector(v,.5);b.radius=Math.max(b.radius,ballOf(st.sel,0).radius+Math.abs(v.x));}else if(q)b.center.add(V(...st.off[q]));else if(st.cut)b.center.x=Math.min(b.center.x,-.8);view(cam.position.clone().sub(ctl.target),b.center,Math.max(9,b.radius*5.2));}
// 고르기: 잘린 쪽과 반투명 구조는 뒤로 미룸
const ray=new THREE.Raycaster(); let dn;
let hold; const moved=e=>Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5;
R.domElement.addEventListener('pointerdown',e=>{clearTimeout(hold);cancelAnimationFrame(anim);if(!e.isPrimary){dn=null;return;}dn=[e.clientX,e.clientY];
 if(e.pointerType==='touch')hold=setTimeout(()=>{if(dn){menuAt(...dn);dn=null;}},500);});
R.domElement.addEventListener('pointermove',e=>{if(dn&&moved(e))clearTimeout(hold);});
R.domElement.addEventListener('pointercancel',()=>{clearTimeout(hold);dn=null;});
R.domElement.addEventListener('pointerup',e=>{clearTimeout(hold);if(!dn||moved(e))return;if(e.button===2)return menuAt(e.clientX,e.clientY);if(e.button)return;const k=pick(hits(e.clientX,e.clientY));select(k,false,k?sideAt(e.clientX,e.clientY,k):0);});
// 떼어 내기: 고르면 제자리에 붙은 채로 있고(waits), 끌어야 떨어져 나옴
const forget=L=>{for(const q of L){delete st.off[q];st.mir=without(st.mir,q.split(':')[0]);}};
const waits=q=>st.off[q].every(v=>!v), waiting=L=>L.length&&L.every(waits);
function pull(k,d,mirror){if(st.side[k]&&!MID.includes(k))d=-st.side[k];save();if(!d)forget(offKeys(k,0));for(const e of mirror?[-1,1]:[d])st.off[k+':'+e]=[0,0,0];if(mirror)st.mir.push(k);st.sel=k;st.at=d;apply();}
// 다른 구조에 가려진 구조가 보이려면 보는 사람 쪽으로 얼마나 나와야 하는지
function depth(q){const v=st.off[q],z=cam.getWorldDirection(new THREE.Vector3()).negate(),step=Math.min(2,cam.position.distanceTo(ctl.target)*.05);let i=0;for(;i<12&&!clear(q);i++){st.off[q]=z.clone().multiplyScalar(step*(i+1)).toArray();place(q);}st.off[q]=v;place(q);return(i+1)*step;} // 한 걸음 더: 옆 구조와 같은 깊이에서 겹치지 않게 함
function clear(q){const f=FREE[q],p=M[f.k].geometry.attributes.position,b=R.domElement.getBoundingClientRect(),L=[];for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));if((!f.d||v.x*f.d>0)&&f.clip.every(P=>P.distanceToPoint(v)>0))L.push(v);}
 let n=0,t=0;for(let j=0;j<7&&L.length;j++){const w=L[Math.floor((j+.5)*L.length/7)].add(f.o.position).project(cam);ray.setFromCamera(new THREE.Vector2(w.x,w.y),cam);const h=cast().find(c=>c.q||!faded(c.k));t++;if(!h||h.q===q)n++;}return n>=t*.7;}
function putBack(L){save();forget(L);apply();}
let drag=null; const spot=e=>{const r=R.domElement.getBoundingClientRect();aim(Math.min(r.right,Math.max(r.left,e.clientX)),Math.min(r.bottom,Math.max(r.top,e.clientY)));};
const grab=(x,y)=>{if(!Object.keys(st.off).length)return null;aim(x,y);const L=cast(),h=L.find(q=>q.q&&waits(q.q))||L.find(q=>q.q||!faded(q.k));return h?.q?h:null;}; // 아직 붙어 있는 조각은 다른 구조 뒤에 있어도 잡힘
const drop=()=>{if(!drag)return;const m=drag.m;drag=null;ctl.enabled=true;R.domElement.style.cursor='';if(m)apply();};
// 화면을 돌리는 조작보다 먼저 받아서, 조각을 누르면 화면은 돌지 않게 함
stage.addEventListener('pointerdown',e=>{if(drag)return drop();if(e.target!==R.domElement||e.button||!e.isPrimary)return;const h=grab(e.clientX,e.clientY);if(!h)return;ctl.enabled=false;const n=cam.getWorldDirection(new THREE.Vector3());drag={q:h.q,p:h.p,v:new THREE.Vector3(...st.off[h.q]),f:new THREE.Plane().setFromNormalAndCoplanarPoint(n,h.p),m:false};R.domElement.style.cursor='grabbing';try{R.domElement.setPointerCapture(e.pointerId);}catch{}},true);
stage.addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;if(!dn)return drop();if(!drag.m){if(!moved(e))return;save();drag.m=true;drag.z=waits(drag.q)?depth(drag.q):0;}spot(e);const p=ray.ray.intersectPlane(drag.f,new THREE.Vector3());if(p){
 if(drag.z)p.addScaledVector(ray.ray.direction,-Math.min(drag.z,p.distanceTo(drag.p))); // 끌려 나오는 만큼 서서히 앞으로 나와 가려지지 않게 함
 const v=p.sub(drag.p).add(drag.v),[k,d]=drag.q.split(':');if(st.mir.includes(k)){v.x=d*Math.max(0,d*v.x);const o=k+':'+-d;st.off[o]=[-v.x,v.y,v.z];place(o);}st.off[drag.q]=v.toArray();place(drag.q);draw();}});
for(const n of['pointerup','pointercancel'])stage.addEventListener(n,drop);
let hq=0; R.domElement.addEventListener('pointermove',e=>{if(drag||e.buttons||e.pointerType==='touch'||hq||!Object.keys(st.off).length)return;hq=requestAnimationFrame(()=>{hq=0;if(!drag)R.domElement.style.cursor=grab(e.clientX,e.clientY)?'grab':'';});});
function aim(x,y){const r=R.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),cam);}
function hits(x,y){const v=st.motion&&motion.name(ray,aim,x,y); aim(x,y);
 const c=cast(),h=c.map(q=>q.k); if(!st.motion)return Object.assign([...new Set(h)],{free:c.filter(q=>q.q).map(q=>q.k)});
 const last=['mucosa','skin'],top=['n_sym','n_para','n_tri','inferior','vocal','epiglottis']; return [...new Set([...(v?['inferior']:[]),...top.filter(k=>h.includes(k)),...h.filter(k=>!last.includes(k)),...last.filter(k=>h.includes(k))])];}
// 지금 보이는 부분만 맞힘 (숨긴 쪽과 잘린 쪽은 제외)
function cast(){const o=[...Object.values(M),...Object.values(FREE).map(f=>f.o)].filter(q=>q.visible); if(st.motion){o.push(...motion.solid.filter(q=>q.visible)); if(motion.faceOn())o.push(motion.face);}
 return ray.intersectObjects(o,false).map(({object:o,point:p})=>({k:o.userData.k,d:o.userData.d,q:o.userData.d===undefined?'':o.userData.k+':'+o.userData.d,x:p.x-o.position.x,p}))
  .filter(q=>(!st.cut||q.x<plane.constant)&&!(st.side[q.k]*q.x>0)&&(q.q?!q.d||q.d*q.x>0:!(q.k+':'+(q.x<0?-1:1) in st.off)));}
const sideAt=(x,y,k)=>{aim(x,y);const q=cast().find(q=>q.k===k);return q?q.x<0?-1:1:0;};
// 움직임 화면에서만 있는 구조(혈관, 공기 등)의 이름
const partAt=(x,y,k)=>st.motion&&(motion.name(ray,aim,x,y)||!/^n_/.test(k)&&(motion.air(ray)||motion.room(ray)))||'';
const pick=h=>st.motion?h[0]||null:h.find(k=>!st.trans&&(!faded(k)||h.free?.includes(k)&&!st.glass.includes(k)))||h[0]||null;
// 이름표: 켜 두면 마우스를 올린 구조의 이름만 표시
const tag=$('#tag'); let tags=false, over=null, tq=0;
const untag=()=>{over=null;tag.hidden=true;};
$('#tags').onclick=()=>{tags=!tags;$('#tags').setAttribute('aria-pressed',tags);untag();};
R.domElement.addEventListener('pointermove',e=>{if(!tags||e.pointerType==='touch')return;if(e.buttons)return untag();over=[e.clientX,e.clientY];
 if(!tq)tq=requestAnimationFrame(()=>{tq=0;if(!over)return;const [x,y]=over,k=pick(hits(x,y)),r=stage.getBoundingClientRect(),t=partAt(x,y,k)||k&&(st.motion&&motion.alias(k)||S[k][1]);tag.hidden=!t;if(!t)return;tag.textContent=t;tag.style.left=Math.min(x-r.left+10,r.width-tag.offsetWidth-6)+'px';tag.style.top=Math.max(6,y-r.top-tag.offsetHeight-4)+'px';});});
for(const n of['pointerleave','pointerdown','wheel'])R.domElement.addEventListener(n,untag,{passive:true});
// 오른쪽 클릭 메뉴 (터치는 길게 누르기)
const menu=$('#menu'), shut=()=>{menu.hidden=true;};
const without=(a,...k)=>a.filter(x=>!k.includes(x));
function menuAt(x,y){const h=hits(x,y),p=partAt(x,y,h[0]); if(p)return openMenu(null,h,x,y,motion.part(p)); openMenu(st.trans&&h.includes(st.sel)?st.sel:pick(h),h,x,y);}
function openMenu(k,h,x,y,part){
 const d=k&&h.length?sideAt(x,y,k):0; if(k&&(k!==st.sel||d!==st.at))select(k,false,d); menu.replaceChildren();
 const head=t=>{const d=document.createElement('p');d.textContent=t;menu.append(d);};
 const item=(t,fn,c)=>{const b=document.createElement('button');b.setAttribute('role','menuitem');b.textContent=t;if(c!=null){b.className='dot';b.style.setProperty('--c','#'+c.toString(16).padStart(6,'0'));}b.onclick=()=>{shut();fn();};menu.append(b);};
 const act=f=>()=>{save();f();apply();}, drop=()=>{st.sel=null;st.iso=st.trans=false;};
 const over=o=>{if(o.length){head('이 자리에 겹친 구조'); for(const q of o)item(S[q][1]+(!st.motion&&semi(q)?' (반투명)':''),()=>openMenu(q,h,x,y),S[q][3]);}};
 const halves=Object.keys(st.side), showHalves=()=>{for(const q of halves)item(S[q][1]+' '+sideName(st.side[q])+(MID.includes(q)?' 절반':''),act(()=>{delete st.side[q];st.iso=false;}),S[q][3]);};
 if(part){head(part); item('숨기기',act(()=>{st.parts.push(part);})); over(h);}
 else if(k){const g=S[k][0],mates=Object.keys(S).filter(q=>S[q][0]===g); head(S[k][1]);
  if(!st.motion)item(semi(k)?'불투명하게 되돌리기':'반투명으로 (안쪽 보기)',act(()=>{if(semi(k)){st.glass=without(st.glass,k);st.faded=without(st.faded,k);}else{st.glass.push(k);if(!st.iso)drop();}}));
  const hide=(t,e)=>item(t,act(()=>hideSide(k,e)));
  if(byside(k)){for(const e of d?[d]:[-1,1])hide(sideName(e)+'만 숨기기',e); hide('좌우 모두 숨기기',0);}
  else{hide('숨기기',0); if(d&&!st.side[k])hide(sideName(d)+' 절반만 숨기기',d);}
  if(!st.motion){const L=offKeys(k,d); if(L.length)item(waiting(L)?'떼어 내기 취소':'제자리로',()=>putBack(L)); if(!(k+':0' in st.off)&&!(d&&L.length)){if(byside(k)){for(const e of d?[d]:[-1,1])if(!(k+':'+e in st.off))item(sideName(e)+'만 떼어 내기',()=>pull(k,e)); item('좌우 모두 떼어 내기',()=>pull(k,0)); if(!st.mir.includes(k))item('좌우를 양옆으로 벌려 떼어 내기',()=>pull(k,0,true));}else if(!L.length)item('떼어 내기',()=>pull(k,0));}}
  item(st.iso?'다른 구조도 다시 보기':'이것만 보기',()=>$('#iso').click());
  item(st.trans?'주변 투명 끄기':'주변 투명',()=>$('#trans').click());
  item('가운데로',center);
  item(`${g} 모두 숨기기`,act(()=>{st.hidden=[...new Set([...st.hidden,...mates])];drop();}));
  over(without(h,k));
 }else{head('화면'); if(hist.length)item('되돌리기',()=>$('#undo').click()); if(Object.keys(st.off).length)item('떼어 낸 구조 모두 제자리로',()=>$('#home').click()); if(!st.motion)item(st.cut?'자르기 끄기':'반으로 자르기',()=>$('#cut').click());
  if(st.glass.length)item('반투명 모두 끄기',act(()=>{st.glass=[];}));
  if(!st.motion&&(st.hidden.length||halves.length)){head('숨긴 구조'); item('모두 다시 보기',act(()=>{st.hidden=[];st.side={};st.iso=false;})); showHalves(); for(const q of st.hidden)item(S[q][1],act(()=>{st.hidden=without(st.hidden,q);st.iso=false;}),S[q][3]);}}
 if(st.motion){const MOTION=MOVE[st.motion],b=MOTION.filter(q=>st.hidden.includes(q)); if(b.length||st.parts.length||halves.length){head('숨긴 구조'); item('모두 다시 보기',act(()=>{st.hidden=without(st.hidden,...MOTION);st.parts=[];st.side={};st.iso=false;})); showHalves(); for(const q of st.parts)item(q,act(()=>{st.parts=without(st.parts,q);})); for(const q of b)item(S[q][1],act(()=>{st.hidden=without(st.hidden,q);st.iso=false;}),S[q][3]);}}
 menu.hidden=false; menu.scrollTop=0; menu.style.left=Math.max(6,Math.min(x+2,innerWidth-menu.offsetWidth-6))+'px'; menu.style.top=Math.max(6,Math.min(y+2,innerHeight-menu.offsetHeight-6))+'px'; menu.querySelector('button').focus({preventScroll:true});}
// 오른쪽 버튼은 이 화면의 메뉴와 이동에만 씀: 브라우저 메뉴를 막고, pointerdown을 취소해 마우스 제스처 확장에 mousedown이 가지 않게 함
addEventListener('contextmenu',e=>e.preventDefault(),true);
addEventListener('pointerdown',e=>{if(e.button===2)e.preventDefault();},true);
menu.addEventListener('keydown',e=>{const b=[...menu.querySelectorAll('button')],d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();b[(b.indexOf(document.activeElement)+d+b.length)%b.length].focus();}});
addEventListener('pointerdown',e=>{if(!menu.contains(e.target))shut();},true); addEventListener('keydown',e=>{if(e.key==='Escape')shut();}); addEventListener('resize',shut); R.domElement.addEventListener('wheel',shut,{passive:true});
// 목록
const L=$('#list'); let g0; for(const k in S){const s=S[k]; if(s[0]!==g0){g0=s[0];const h=document.createElement('li');h.className='grp';h.textContent=g0;L.append(h);}
 const li=document.createElement('li');li.dataset.k=k;const a=document.createElement('button');a.className='nm';a.style.setProperty('--c','#'+s[3].toString(16).padStart(6,'0'));a.textContent=s[1];a.onclick=()=>{if(PHONE.matches)setList(false);select(k,true);};
 const e=document.createElement('button');e.className='eye';e.setAttribute('aria-label',s[1]+' 표시 전환');e.onclick=()=>{save();const v=vis(k);st.iso=false;delete st.side[k];st.hidden=v?[...st.hidden,k]:st.hidden.filter(h=>h!==k);if(v&&st.sel===k){st.sel=null;st.trans=false;}apply();};li.oncontextmenu=v=>{v.preventDefault();openMenu(k,[],v.clientX,v.clientY);};li.append(a,e);L.append(li);}
// 구조 목록 숨기기: 화면 크기는 아래 ResizeObserver가 맞춤. 다시 켜면 고른 구조나 보던 자리로 돌아감
let top0=0; function setList(v){if(!v)top0=L.scrollTop;L.hidden=!v;document.body.classList.toggle('wide',!v);const b=$('#side');b.title=v?'목록 숨기기':'목록 보기';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',v);if(v){if(st?.sel)seek(st.sel);else L.scrollTop=top0;}}
$('#side').onclick=()=>{const v=L.hidden;setList(v);if(!PHONE.matches)try{localStorage.setItem('nolist',v?'':1);}catch{}};
// 휴대폰에서는 목록이 모델 위에 뜨므로 닫힌 채로 시작하고, 구조를 고르거나 모델을 만지면 닫음
const listFor=()=>{let no='';try{no=localStorage.getItem('nolist');}catch{}setList(!PHONE.matches&&!no);};
PHONE.addEventListener('change',listFor);listFor();stage.addEventListener('pointerdown',()=>{if(PHONE.matches&&!L.hidden)setList(false);});
$('#card').onclick=()=>{if(PHONE.matches)select(null);};
const fold=(b,box)=>{$(b).onclick=()=>$(b).setAttribute('aria-expanded',$(box).classList.toggle('open'));};fold('#info','#motion');fold('#help','footer');
$('#trans').onclick=()=>{save();st.trans=!st.trans;apply();};
$('#iso').onclick=()=>{save();st.iso=!st.iso;apply();if(st.iso)center();};
$('#hide').onclick=()=>{save();hideSide(st.sel,byside(st.sel)?st.at:0);apply();};
$('#pull').onclick=()=>{const L=offKeys(st.sel,st.at);if(L.length)putBack(L);else pull(st.sel,byside(st.sel)?st.at:0);}; $('#home').onclick=()=>putBack(Object.keys(st.off));
$('#center').onclick=center; $('#cut').onclick=()=>{save();st.cut=!st.cut;apply();};
$('#undo').onclick=()=>{st=JSON.parse(hist.pop());document.querySelectorAll('[data-pre]').forEach(b=>b.setAttribute('aria-pressed',false));apply();};
document.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>preset(b.dataset.pre));
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>select(b.dataset.n===st.sel?null:b.dataset.n));
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const t=ctl.target.clone(),r=cam.position.distanceTo(t),d={f:V(0,0,1),r:V(-1,0,0),l:V(1,0,0),u:V(0,1,.01),d:V(0,-1,.01)}[b.dataset.v];fly(t.clone().add(d.normalize().multiplyScalar(r)),t);});
new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);RES.value.set(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();draw();}).observe(stage);
// 밝은 배경: 흐린 구조는 색을 어둡게 해야 배경과 구분됨
function setLight(v){light=v;document.documentElement.classList.toggle('light',v);$('#light').setAttribute('aria-pressed',v);scene.background.setHex(v?0xf4f3f0:0x121315);EDGE.value.setHex(v?0x33424d:0xffffff);}
$('#light').onclick=()=>{setLight(!light);apply();try{localStorage.setItem('light',light?1:'');}catch{}};
try{setLight(!!localStorage.getItem('light'));}catch{}
cam.aspect=stage.clientWidth/stage.clientHeight; cam.position.set(-15,160,40); ctl.target.set(0,158,5);
preset('sinus');
