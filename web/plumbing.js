import * as T from 'three'

// Лист 008: два радиатора по 930 × 550 мм. Глубина и отступ от пола условны.
export function radiators({box,label}){
 for(const [name,x,z] of [['Радиатор гостиной',278.5,68.5],['Радиатор спальни',497,138]]){
   label(name,8)
   for(let i=0;i<17;i++)box(x-23+i*2.875,z,2.55,4.5,29,0xf6f3ee,5.3,.4)
   box(x,z,47,2.5,1,0xf6f3ee,31)
 }
}

// Схематические трассы по точкам 008 и 013. Точные коллекторы,
// глубины прокладки, уклоны и фактические трассы в проекте не заданы.
export function plumbing(group,acOutlets){
 const color={hot:0xf04444,cold:0x1979dc,supply:0xea8b19,return:0x9c5423,drain:0x65717d,condensate:0x087e87}
 function route(name,page,kind,points,r=.8){
   const material=new T.MeshBasicMaterial({color:color[kind],depthTest:false,depthWrite:false})
   const vectors=points.map(p=>new T.Vector3(...p))
   for(let i=1;i<vectors.length;i++){
     const a=vectors[i-1],b=vectors[i],dir=b.clone().sub(a)
     const mesh=new T.Mesh(new T.CylinderGeometry(r,r,dir.length(),8),material)
     mesh.position.copy(a).add(b).multiplyScalar(.5)
     mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
     mesh.userData={name,page};mesh.renderOrder=5
     group.add(mesh)
   }
 }
 function pair(name,page,kinds,points){
   for(const [i,kind] of kinds.entries()){
     const offset=i===0?-1.5:1.5
     route(name,page,kind,points.map(([x,y,z])=>[x+offset,y+i*.35,z+offset]))
   }
 }
 const water=[['Кухонная мойка',[[246,2.2,444],[268,2.2,444],[268,2.2,343],[263,2.2,343],[263,2.2,315],[263,26,315]]],
 ['Раковина санузла',[[246,2.2,444],[257,2.2,444],[257,2.2,352],[229,2.2,352],[229,27,352]]],
 ['Ванна',[[246,2.2,444],[218,2.2,444],[218,2.2,354],[194,2.2,354],[194,49,354]]]]
 for(const [name,points] of water){
   pair(name+' · ХВС и ГВС',13,['cold','hot'],points)
   route(name+' · канализация',13,'drain',points.slice(0,-1).map(([x,y,z])=>[x+4,y-.4,z-4]),1.1)
 }
 const heatStart=[[390,2.8,449],[390,2.8,409],[321,2.8,409],[321,2.8,289]]
 pair('Отопление · радиатор гостиной',8,['supply','return'],[...heatStart,[321,2.8,75],[299,2.8,75],[299,7,69]])
 pair('Отопление · радиатор спальни',8,['supply','return'],[...heatStart,[350,2.8,268],[386,2.8,268],[386,2.8,146],[477,2.8,146],[477,7,138]])
 // Эскиз самотечного отвода. Отдельные ветви от блоков, общий
 // участок в доступном коробе, спуск к обслуживаемому сифону за люком.
 const junction=[360,123,192]
 for(const [i,outlet] of acOutlets.entries()){
   route('Конденсат · '+(i===0?'гостиная':'спальня'),10,'condensate',
     [outlet,[outlet[0],125,186],junction],.85)
 }
 route('Конденсат · к санузлу',13,'condensate',[
   junction,[360,121.4,243],[360,118.8,303],
   [278,116,324],[275,115,342],[275,112,425],
   [246,110,438],[246,82,438]
 ],1.1)
 const trap=new T.Mesh(new T.BoxGeometry(5.3,7,4),new T.MeshBasicMaterial({
   color:color.condensate,depthTest:false,depthWrite:false
 }))
 trap.position.set(246,78,438);trap.renderOrder=5
 trap.userData={name:'Ревизионный сифон конденсата · условно',page:13}
 group.add(trap)
 route('Конденсат · от сифона к канализации',13,'condensate',[[246,74.5,438],[246,12,444]],1.1)
 function marker(text,x,z,y){
   const canvas=document.createElement('canvas')
   canvas.width=256;canvas.height=96
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#ffffff';ctx.beginPath();ctx.roundRect(4,4,248,88,20);ctx.fill()
   ctx.strokeStyle='#627b73';ctx.lineWidth=3;ctx.stroke()
   ctx.font='bold 24px system-ui';ctx.fillStyle='#24342f';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.fillText(text,128,48,226)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}))
   sprite.scale.set(61,23,1);sprite.position.set(x,y,z)
   sprite.userData.pass=true;sprite.renderOrder=6;group.add(sprite)
 }
 marker('Кондиционер 1',329,163,137)
 marker('Кондиционер 2',411,163,137)
 marker('Сифон',211,423,90)
 marker('Радиатор 1',278,94,40)
 marker('Радиатор 2',497,164,40)
 marker('Мойка кухни',264,298,37)
 marker('Раковина',247,373,34)
 marker('Ванна',181,389,54)
 marker('Гидроузел',239,455,25)
 marker('Узел отопления ?',408,454,24)
}
