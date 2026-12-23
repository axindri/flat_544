import * as T from 'three'

// Лист 008: два радиатора по 930 × 550 мм. Глубина и отступ от пола условны.
export function radiators({box,round,label}){
 for(const [name,x,z] of [['Радиатор гостиной',278.5,68.5],['Радиатор спальни',497,138]]){
   label(name,8)
   for(let i=0;i<17;i++)box(x-23+i*2.875,z,2.55,4.5,29,0xf6f3ee,5.3,.4)
   box(x,z,47,2.5,1,0xf6f3ee,31)
   // Две цельные трубы выходят из пола под правым краем батареи.
   // Визуально выделены только соединения над чистым полом.
   label(name+' · нижнее подключение',8)
   for(const dx of [18.5,21.5]){
     round(x+dx,z+1.5,.55,5.3,0x9e9e9b,0)
     round(x+dx,z+1.5,.9,1.3,0xb59b72,3.9)
   }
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
     mesh.userData={name,page,pipeKind:kind};mesh.renderOrder=5
     group.add(mesh)
   }
 }
 // Цельные линии: одна геометрия на трассу, скруглённые повороты.
 // Глубина под чистым полом условная, соединений на этих участках нет.
 function continuous(name,page,kind,points,r=.78){
   const p=points.map(v=>new T.Vector3(...v)), curve=new T.CurvePath()
   let from=p[0]
   for(let i=1;i<p.length-1;i++){
     const corner=p[i],next=p[i+1]
     const trim=Math.min(2.2,from.distanceTo(corner)*.35,corner.distanceTo(next)*.35)
     const a=corner.clone().lerp(from,trim/from.distanceTo(corner))
     const b=corner.clone().lerp(next,trim/corner.distanceTo(next))
     curve.add(new T.LineCurve3(from,a))
     curve.add(new T.QuadraticBezierCurve3(a,corner,b))
     from=b
   }
   curve.add(new T.LineCurve3(from,p.at(-1)))
   const mesh=new T.Mesh(new T.TubeGeometry(curve,Math.max(24,points.length*8),r,8,false),
     new T.MeshBasicMaterial({color:color[kind],depthTest:false,depthWrite:false}))
   mesh.userData={name,page,pipeKind:kind};mesh.renderOrder=5;group.add(mesh)
 }
 function header(name,page,kind,x,y,z,length){
   route(name,page,kind,[[x-length/2,y,z],[x+length/2,y,z]],1.7)
 }
 const under=-3.3
 // Существующий пучок у входа: условно 2 линии отопления + ГВС/ХВС.
 // Разделение отопления только на доступном коллекторе в шкафу.
 header('Коллектор отопления · подача',8,'supply',436,26,449,17)
 header('Коллектор отопления · обратка',8,'return',436,18,454,17)
 for(const [i,kind] of ['supply','return'].entries()){
   const x=470+i*3.1,z=449+i*5,y=26-i*8
   continuous('Ввод отопления · '+(i?'обратка':'подача'),8,kind,
     [[x,under,478],[x,under,461+i*3],[444,under,461+i*3],[444,under,z],[444,y,z]])
 }
 for(const [i,kind] of ['supply','return'].entries()){
   const off=i*2.8,y=26-i*8,z=449+i*5
   const a=278.5+18.5+i*3,b=497+18.5+i*3
   continuous('Радиатор 1 · '+(i?'обратка':'подача')+' · цельная труба',8,kind,[
     [430+off,y,z],[430+off,under,z],[430+off,under,407+off],
     [316+off,under,407+off],[316+off,under,79+off],[a,under,79+off],
     [a,under,70],[a,5.3,70]
   ])
   continuous('Радиатор 2 · '+(i?'обратка':'подача')+' · цельная труба',8,kind,[
     [437+off,y,z],[437+off,under,z],[437+off,under,417+off],
     [331+off,under,417+off],[331+off,under,278+off],[386+off,under,278+off],
     [386+off,under,148+off],[b,under,148+off],[b,under,139.5],[b,5.3,139.5]
   ])
 }
 // ГВС/ХВС от входа через прихожую к доступному гидроузлу за люком.
 header('Коллектор ГВС за люком',13,'hot',246,92,439,20)
 header('Коллектор ХВС за люком',13,'cold',246,83,442,20)
 for(const [i,kind] of ['hot','cold'].entries()){
   const x=479+i*3.1,z=439+i*3,y=92-i*9
   continuous('Ввод '+(i?'ХВС':'ГВС')+' под входной дверью',13,kind,
     [[x,under,478],[x,under,464+i*3],[253+i*3,under,464+i*3],[253+i*3,under,z],[253+i*3,y,z]])
 }
 const water=[['Кухонная мойка',[[246,2.2,444],[268,2.2,444],[268,2.2,343],[263,2.2,343],[263,2.2,315],[263,26,315]]],
 ['Раковина санузла',[[246,2.2,444],[257,2.2,444],[257,2.2,352],[229,2.2,352],[229,27,352]]],
 ['Ванна',[[246,2.2,444],[218,2.2,444],[218,2.2,354],[194,2.2,354],[194,49,354]]]]
 for(const [j,[name,points]] of water.entries()){
   for(const [i,kind] of ['hot','cold'].entries()){
     const x=237+j*4+i*1.5,z=439+i*3,y=92-i*9
     const offset=i===0?1.5:-1.5
     const rest=points.slice(1).map(([px,py,pz],index,arr)=>[px+offset,index===arr.length-1?py:under,pz+offset])
     continuous(name+' · '+(i?'ХВС':'ГВС')+' · цельная труба',13,kind,
       [[x,y,z],[x,under,z],[x,under,444+offset],...rest])
   }
   route(name+' · канализация',13,'drain',points.slice(0,-1).map(([x,y,z])=>[x+4,y-.4,z-4]),1.1)
 }
 // Точки холодной воды из 013: инсталляция, ПММ и стиральная машина.
 for(const [name,x,z,y,port] of [['Унитаз',246,419,15.9,249],['Посудомоечная машина',233,319,29.1,253],['Стиральная машина',300,452,14.8,256]]){
   continuous(name+' · ХВС',13,'cold',[[port,83,442],[port,under,442],[port,under,z],[x,under,z],[x,y,z]])
 }
 // Эскиз самотёка в границах кухни-гостиной. Ветви сходятся
 // у общей перегородки, затем идут вдоль стены к оконному откосу.
 // После спуска за портьерой трасса проходит под подоконником,
 // за облицовкой ТВ/столовой и внутри нижних кухонных секций.
 const junction=[360,123,174]
 for(const [i,outlet] of acOutlets.entries()){
   route('Конденсат · '+(i===0?'гостиная':'спальня')+' · к общей стене',10,'condensate',
     [outlet,[outlet[0],124.8,176],junction],.85)
 }
 const fallStart=[360,120.5,66.5]
 route('Конденсат · вдоль стены, спуск у штор',10,'condensate',
   [junction,fallStart,[360,38.8,66.5]],1.1)
 // Уклон 1% — расчётный пример для проверки пространственного
 // маршрута. Допустимость, зазоры и соединения уточняются на объекте.
 const perimeter=[[360,66.5],[209,66.5],[178.5,324],[263,324]]
 let level=38.8
 const lowRun=perimeter.map(([x,z],i)=>{
   if(i)level-=.01*Math.hypot(x-perimeter[i-1][0],z-perimeter[i-1][1])
   return [x,level,z]
 })
 for(const [i,title] of ['под подоконником','за ТВ и панелями столовой','за нижними шкафами'].entries()){
   route('Конденсат · '+title,13,'condensate',lowRun.slice(i,i+2),1.1)
 }
 // Подключение к предусмотренной на 013 канализационной ветви
 // мойки. Отметка корпуса сифона условная; обслуживание из тумбы.
 const trapPosition=[263,23,324]
 const trap=new T.Mesh(new T.BoxGeometry(5.3,7,4),new T.MeshBasicMaterial({
   color:color.condensate,depthTest:false,depthWrite:false
 }))
 trap.position.set(...trapPosition);trap.renderOrder=5
 trap.userData={name:'Сифон конденсата под мойкой · условно',page:13,pipeKind:'condensate'}
 group.add(trap)
 route('Конденсат · спуск к сифону под мойкой',13,'condensate',
   [lowRun.at(-1),[263,26.5,324]],1.1)
 route('Конденсат · к канализационной ветви кухни',13,'condensate',
   [[263,19.5,324],[267,3,311],[267,1.8,311]],1.1)
 function marker(text,x,z,y,category){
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
   sprite.userData={pass:true,pipeCategory:category};sprite.renderOrder=6;group.add(sprite)
 }
 marker('Кондиционер 1',329,163,137,'condensate')
 marker('Кондиционер 2',411,163,137,'condensate')
 marker('Спуск у штор',360,88,130,'condensate')
 marker('Под подоконником',271,79,43,'condensate')
 marker('За ТВ-панелью',231,169,43,'condensate')
 marker('Радиатор 1',278,109,40,'heating')
 marker('Радиатор 2',497,164,40,'heating')
 marker('Мойка и сифон',248,298,37,['water','condensate'])
 marker('Раковина',247,373,34,'water')
 marker('Ванна',181,389,54,'water')
 marker('Гидроузел',239,455,25,'water')
 marker('Коллектор отопл.',408,438,30,'heating')
 marker('Ввод под дверью',481,459,10,['heating','water'])
}
