import * as T from 'three'

// Отдельные пространственные схемы, не геометрия всей квартиры.
// Разнесение слоёв и их толщины увеличены для читаемости.
function diagram(){
 const scene=new T.Scene()
 scene.add(new T.HemisphereLight(0xffffff,0xa7a39d,2.3))
 const light=new T.DirectionalLight(0xfff8ec,2.3)
 light.position.set(-160,300,220);scene.add(light)
 function box(x,y,z,w,h,d,color){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),
     new T.MeshStandardMaterial({color,roughness:.8}))
   mesh.position.set(x,y+h/2,z)
   scene.add(mesh);return mesh
 }
 function cylinder(a,b,r,color){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a))
   const m=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),12),new T.MeshStandardMaterial({color,roughness:.6}))
   m.position.copy(new T.Vector3(...a).addScaledVector(v,.5))
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
   scene.add(m);return m
 }
 function label(lines,x,y,z,width=75,color='#25463e'){
   const canvas=document.createElement('canvas')
   canvas.width=640;canvas.height=lines.length===1?100:150
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='rgba(255,255,255,.97)';ctx.beginPath();ctx.roundRect(5,5,630,canvas.height-10,22);ctx.fill()
   ctx.strokeStyle='#aabdb5';ctx.lineWidth=3;ctx.stroke()
   ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle'
   lines.forEach((line,i)=>{
     ctx.font=i===0?'600 36px system-ui':'29px system-ui'
     ctx.fillText(line,320,lines.length===1?50:43+i*57,610)
   })
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
   const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false,depthWrite:false}))
   sprite.position.set(x,y,z);sprite.scale.set(width,width*canvas.height/640,1)
   sprite.renderOrder=3;scene.add(sprite)
 }
 function leader(a,b){
   const geometry=new T.BufferGeometry().setFromPoints([new T.Vector3(...a),new T.Vector3(...b)])
   const line=new T.Line(geometry,new T.LineBasicMaterial({color:0x6d8b82,depthTest:false,transparent:true,opacity:.8}))
   line.renderOrder=2;scene.add(line)
 }
 return {scene,box,cylinder,label,leader}
}

function floor(){
 const d=diagram(),{box,cylinder,label,leader}=d
 // Общая конструкция под сухой и мокрой зонами (образцы бок о бок).
 const w=146,z=0,depth=104
 box(0,0,z,w,13,depth,0x9fa19e)
 // Выравнивающий слой с открытым участком коммуникаций в гильзах.
 box(0,20,-20,w,13,64,0xb6b4ad)
 for(const [i,color] of [0xd7473e,0x2672c1,0xdc831d,0x8f5528].entries()){
   cylinder([-68,24,20+i*6],[68,24,20+i*6],2.0,0x606561)
   cylinder([-70,24,20+i*6],[-61,24,20+i*6],1.25,color)
   cylinder([61,24,20+i*6],[70,24,20+i*6],1.25,color)
 }
 // Упругое основание и разделение от плавающей стяжки.
 box(0,41,z,w,6,depth,0x94ac73)
 box(0,55,z,w,1.8,depth,0xabb8ca)
 box(0,65,z,w,12,depth,0xaaa8a0)
 // Общая стяжка, далее два вида чистового пола на одной отметке.
 box(-37,86,z,72,2.4,depth,0x038e99)
 box(-72,86,z,2.5,12,depth,0x038e99)
 box(-37,86,-51,72,12,2.5,0x038e99)
 box(-37,98,z,72,2,depth,0xc6bf9d)
 for(const x of [-55,-19])for(const zz of [-26,26])box(x,100,zz,35.7,4,51.7,0xf0e9df)
 box(37,96,z,72,2.2,depth,0x9fa7a8)
 for(let i=0;i<8;i++)box(5+i*9,98,z,8.85,6,depth,[0xc6ab8d,0xbfa081,0xd2b998][i%3])
 // Кромочная лента отделяет стяжку от стены.
 box(73,42,z,2.6,35,depth,0xe59a4f)
 box(0,42,-53,w,35,2.6,0xe59a4f)
 const notes=[
   [['Ж/б перекрытие'],[73,7,0],105,7],
   [['Выравнивание','трубы в оболочке'],[73,26,0],105,26],
   [['Упругий слой','шумоизоляция'],[73,44,0],105,44],
   [['Разделительный слой'],[73,56,0],105,59],
   [['Плавающая стяжка','кромочная лента'],[73,71,0],105,77],
   [['Гидроизоляция','только мокрая зона'],[-73,88,-8],-104,83]
 ]
 for(const [lines,a,x,y] of notes){
   leader(a,[x,y,0]);label(lines,x,y,0,69)
 }
 label(['Керамогранит','клей и гидроизоляция'],-48,116,5,74)
 label(['Ламинат','подложка'],55,116,5,65)
 label(['Слои разнесены · толщина условная'],0,137,0,127)
 return {...d,target:[0,62,0],offset:[245,155,550],zoom:2.55,description:'Мокрая и сухая зоны. Схематический пирог с развязкой плавающей стяжки, гидроизоляцией под плиткой и непрерывными трубами. Толщины не заданы в проекте.'}
}

function ceiling(){
 const d=diagram(),{box,cylinder,label,leader}=d
 // Стена и плита показывают крепление сверху, свободное межпотолочное
 // пространство и отдельную закладную светильника.
 box(0,113,-9,148,13,86,0x969997)
 box(-74,45,0,4,68,104,0xe4e0d9)
 box(0,45,-52,148,68,4,0xe4e0d9)
 // Гофра и крепления к плите: по фото IMG_2868/2878.
 for(const x of [-45,0,45]){
   cylinder([x,111,-42],[x,111,30],1.2,0x65716f)
   for(const z of [-32,-4,23])box(x,111,z,4,2,2.4,0x787b78)
 }
 cylinder([45,109,23],[34,109,23],.9,0x5b6662)
 cylinder([34,109,23],[34,68,23],.7,0x444a47)
 // Пример вентиляции над кухней, с креплением к плите.
 box(-35,91,-27,58,8,15,0xb4bfc4)
 for(const x of [-57,-16])cylinder([x,99,-26],[x,113,-26],.9,0x7d8589)
 // Потолочная платформа на подвесах.
 for(const [x,z] of [[16,5],[16,23],[34,5],[34,23]])cylinder([x,68,z],[x,113,z],.75,0x818988)
 box(25,66,14,23,2.5,23,0xc1ae8d)
 cylinder([25,60,14],[25,67,14],5.4,0x858c8b)
 cylinder([25,59,14],[25,60,14],5.8,0xf5e4c2)
 // Полотно частично раскрыто как разрез. Теневой профиль у стен,
 // ниша у окна не заполняется полотном.
 box(0,59,-15,141,.9,73,0xf8f6ef)
 box(-70,59,-3,3.5,4,99,0x343b3a)
 box(0,59,-49,141,4,3,0x343b3a)
 box(0,59,38,141,4,3,0x343b3a)
 // Открытая передняя часть позволяет увидеть профиль/закладную.
 box(0,63,46,125,1.1,3,0xb5b9b6)
 const notes=[
   [['Ж/б перекрытие'],[74,120,0],106,125],
   [['Кабели','на креплениях к плите'],[45,111,-10],106,108],
   [['Вентиляция','локально над кухней'],[-50,94,-27],-109,102],
   [['Закладная','держит светильник'],[34,77,14],106,83],
   [['Теневой профиль'],[-70,61,-3],-109,66],
   [['Полотно +2,700','по листу 022'],[55,59,10],106,58],
   [['Ниша для штор','по листу 023'],[0,63,46],0,40]
 ]
 for(const [lines,a,x,y] of notes){
   leader(a,[x,y,0]);label(lines,x,y,0,75)
 }
 label(['Натяжной потолок · сечение условное'],0,145,0,132)
 return {...d,target:[0,89,0],offset:[245,105,550],zoom:2.5,description:'Натяжное полотно по 022, теневой профиль и ниша по 023. Закладные светильников и кабели крепятся к основанию. Расстояния и местные опуски уточняются по проекту и обмерам.'}
}

export function constructionViews(){
 return [floor(),ceiling()]
}
