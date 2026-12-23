import * as T from 'three'
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js'

// Kenney Furniture Kit. Оставляем над столешницей только чашу,
// скрываем пьедестал и бачок внутри тумбы и инсталляции.
export function bathroom({scene,group,box,round,face,label}){
 const loader=new GLTFLoader()
 const black=0x252325,white=0xf7f4ef,grey=0xc5bbb6
 function fixture(file,name,origin,scale,angle,planes=[]){
   loader.load('models/'+file+'.glb',({scene:root})=>{
     root.updateMatrixWorld()
     root.traverse(obj=>{
       if(!obj.isMesh)return
       if(file==='bathtub'&&obj.material.name.startsWith('metal'))return
       const material=new T.MeshStandardMaterial({
         color:obj.material.name.startsWith('metal')?black:white,
         roughness:.27,side:T.DoubleSide,clippingPlanes:planes,clipShadows:true
       })
       const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld)
       geo.rotateY(angle)
       geo.scale(...scale)
       const mesh=new T.Mesh(geo,material)
       mesh.position.set(...origin)
       mesh.userData={name,page:13}
       mesh.castShadow=mesh.receiveShadow=true
       group.add(mesh)
     })
     scene.dispatchEvent({type:'paint'})
   })
 }
 // 750 × 1800, верх борта 600 мм
 fixture('bathtub','Ванна 1800 × 750',[213.8,1.1,432],[70.8,78,80],Math.PI/2)
 fixture('bathroomSinkSquare','Накладная раковина',[220,2,365],[62,84,62],0,
   [new T.Plane(new T.Vector3(0,1,0),-44.8)])
 fixture('toilet','Подвесной унитаз',[255,4.5,435],[62,76,63],Math.PI,
   [new T.Plane(new T.Vector3(0,0,-1),431.9),new T.Plane(new T.Vector3(0,-1,0),21.45),new T.Plane(new T.Vector3(0,1,0),12)])
 label('Подвесной унитаз',13)
 box(246,421,19,22,15,white,6,7)
 box(246,427,19,10,15,white,7,2)
 box(246,423,19.6,18,2,white,21.5,.9)
 const rim=round(246,414,9.8,2.04,white,21.48)
 rim.scale.z=.9
 label('Экран ванны',32)
 box(213,384.5,1.6,93,31.2,0xdcd3ce,.8)
 box(193.2,431.5,38,1,30.15,0xdcd3ce,.85)
 box(193.3,384,37.6,93.8,8,grey,1.2)
 for(let i=0;i<23;i++)box(214,339+i*4.1,.25,.12,30,grey,1)
 label('Тумба под раковиной',31)
 box(246,349,64,23.7,32,0xc8bdb5,10.6,1)
 box(246,349,64,24,2.5,white,42.5)
 box(246,361,63,.35,.35,black,27)
 box(246,361,0.35,.26,31,black,11)
 label('Зеркало с подсветкой',31)
 const shape=new T.Shape()
 shape.moveTo(-14,0)
 shape.bezierCurveTo(-14,18,-12,24,-4,23)
 shape.bezierCurveTo(5,22,16,5,15,-3)
 shape.bezierCurveTo(14,-10,-3,-19,-10,-13)
 shape.bezierCurveTo(-15,-9,-14,-4,-14,0)
 for(const [scale,v,c] of [[1.07,338,0xffeed5],[1,338.6,0x998f8e]]){
   const mirror=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.45,bevelEnabled:false}),new T.MeshStandardMaterial({color:c,roughness:.15}))
   mirror.scale.setScalar(scale);mirror.position.set(234,79,v)
   mirror.userData={name:'Зеркало',page:31}
   if(scale>1)mirror.userData.halo=true
   group.add(mirror);face(mirror,'N')
 }
 for(let i=0;i<4;i++){
   const vial=round(255+i*4,344,1.5,5+i%2*3,[0x69564a,0x828660,0xece7de,0x332c28][i],45)
   vial.material.roughness=.24
 }
 for(const h of [76,98,120])face(box(271.25,349,10.5,21,1,grey,h),'N')
 face(box(277,349,1,22,93,grey,48),'N')
 label('Душевая система',31)
 round(194,340,0.72,78,black,44)
 box(194,345,1,11,1,black,121)
 round(194,351,7,.8,black,120)
 box(194,340,18,3,2.4,black,44,1)
 const hose=new T.CatmullRomCurve3([[199,44,340],[198,36,344],[192,38,344],[196,85,343]].map(v=>new T.Vector3(...v)))
 const pipe=new T.Mesh(new T.TubeGeometry(hose,32,.35,6),new T.MeshStandardMaterial({color:black}))
 pipe.userData={name:'Душ',page:31};group.add(pipe)
 const shower=round(196,343,2.6,1,black,85);shower.rotation.x=1.4;shower.position.y=85
 label('Стекло ванны',32)
 const screen=new T.Shape()
 screen.moveTo(0,0);screen.lineTo(0,92);screen.lineTo(25,92)
 screen.quadraticCurveTo(40,92,40,77);screen.lineTo(40,0);screen.closePath()
 const glass=new T.Mesh(new T.ExtrudeGeometry(screen,{depth:.6,bevelEnabled:false}),new T.MeshStandardMaterial({color:0x4b4044,roughness:.15,side:T.DoubleSide}))
 glass.position.set(214,32,337);glass.rotation.y=-Math.PI/2
 group.add(glass)
 Object.assign(glass.material,{transparent:true,opacity:.34,depthWrite:false})
 glass.castShadow=false;glass.userData.pass=true
 label('Полотенцесушитель',31)
 for(const v of [411,416]){
   const vertical=face(round(276,v,1.2,79,0x817878,16),'E')
   vertical.userData.design='original'
 }
 // Лесенка шириной около 400 мм с горизонтальными перекладинами.
 for(const v of [409.5,429]){
   face(round(274.8,v,1.05,47,0x9a9997,37),'E').userData.design='custom'
   for(const y of [39,82])face(box(276.5,v,3.4,2,2,0x9a9997,y-1),'E').userData.design='custom'
 }
 for(let i=0;i<8;i++){
   const rail=round(274.8,419.25,.85,19.5,0x9a9997,0)
   rail.rotation.x=Math.PI/2;rail.position.y=39+i*6
   face(rail,'E').userData.design='custom'
 }
 label('Инсталляция',32)
 for(const u of [230,262])for(const [y,h] of [[0,63],[63.4,78]])face(box(u,433,31.7,2,h,0xb5aaa6,y),'S')
 face(box(246,431.5,13,1,6,black,47),'S')
 for(const u of [243,249])face(box(u,430.9,5,.3,3,grey,49),'S')
 label('Ревизионный люк гидроузла',32)
 // Невидимый люк под плитку, ориентировочно 600 × 800 мм.
 const hatch=face(box(246,431.78,32,0.6,42.3,0x77736e,73),'S')
 hatch.userData.design='custom'
 const lid=face(box(246,431.39,31.2,.5,41.5,0xb5aaa6,73.4),'S')
 lid.userData.design='custom'
 face(box(259.8,431.03,1.4,.24,3.5,0x827d79,92.4),'S').userData.design='custom'
 for(const h of [63,82,101])face(box(194,426,39,12,1,grey,h),'S')
 label('Плитка K-1',32)
 for(const y of [16,32,48,64,80,96,112]){
   face(box(174.75,384,.18,95,.17,0x857671,y),'W')
   face(box(226.5,337.36,103,.18,.17,0x857671,y),'N')
 }
 for(let u=175;u<277;u+=26)box(u,384,.18,95,.09,white,.6)
 for(let v=338;v<432;v+=26)box(226,v,104,.18,.06,white,.61)
 for(const v of [337,432])for(let i=0;i<(v===337?25:10);i++){
   face(box(176.8+i*4.08,v,4.00,.45,123,i%2?0xe4dad4:0xece2dc,1),v===337?'N':'S')
 }
 for(let i=0;i<23;i++)face(box(174.4,339.5+i*4.1,.5,4,123,0xe6dcd7,1),'W')
}
