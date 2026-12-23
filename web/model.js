import {radiators,plumbing,heatCollector} from './plumbing.js'
import {bathroom} from './bath.js'
import {electrical} from './electric.js'
import {fixtures} from './lighting.js'
import {finishes} from './finishes.js'
import * as T from 'three'
import {RoundedBoxGeometry} from './vendor/examples/jsm/geometries/RoundedBoxGeometry.js'

// Координаты на плане 003 при ширине листа 1000. 53 единицы ≈ 1 м.
export function build(scene){
 const groups={}
 let group,name,page
 function layer(id,title,sheet){
   group=groups[id]=new T.Group()
   scene.add(group)
   name=title; page=sheet
 }
 const ivory=0xf6f1ed, walnut=0x705244, oak=0xb59a83, grey=0x938b87, dark=0x383435, wine=0x81213e
 function add(geometry,x,z,y,color){
   const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.82,side:T.DoubleSide}))
   m.position.set(x,y,z);m.castShadow=m.receiveShadow=true
   m.userData={name,page}
   group.add(m);return m
 }
 function box(x,z,w,d,h,color,y=0,r=0){
   return add(r?new RoundedBoxGeometry(w,h,d,r>=4?2:1,r):new T.BoxGeometry(w,h,d),x,z,y+h/2,color)
 }
 function round(x,z,r,h,color,y=0){
   return add(new T.CylinderGeometry(r,r,h,r<1?8:r<3?12:r<8?18:32),x,z,y+h/2,color)
 }
 function line(x,z,a,b,w,h,c,y=0){
   const m=box((x+a)/2,(z+b)/2,Math.hypot(a-x,b-z),w,h,c,y)
   m.rotation.y=-Math.atan2(b-z,a-x);return m
 }
 function slab(points,color,y){
   const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
   const mesh=add(new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}),0,0,y-1,color)
   mesh.rotation.x=-Math.PI/2
 }
 // Листы 007, 011, 012. Начало координат — северо-западный угол спальни.
 const mm=n=>n*1000/18900
 const H=mm(2870),t=mm(100),x=371.25,z=133.62
 const east=x+mm(2890),south=z+mm(3340),closet=south+t+mm(1200)
 const hall=closet+t+mm(1590),bathX=east-mm(4543),bathZ=hall-mm(2492)
 const doorZ=z+mm(2290),wcDoor=bathZ+mm(527)
 const windowX=x+mm(370),glassEnd=windowX+mm(1500)
 const entry=east-mm(1280),entryEnd=entry+mm(980)
 const bounds=[[133,478],[183,39],[535,39],[535,hall+2*t],[158,hall+2*t]]
 layer('base','Основание',2)
 slab(bounds,0xd7d2ca,-1)
 layer('floor','Светлый дуб',20)
 slab(bounds,0xddd0c1,0)
 for(let u=160;u<530;u+=10){
   const top=Math.max(40,478-(u-133)*8.76)
   line(u,top,u,478,.28,.1,0xbdaea0)
   for(let v=top+30+(u%37);v<470;v+=92)box(u+5,v,9.72,.23,.1,0xbdaea0)
 }
 name='Керамогранит'
 slab([[152,329],[bathX,329],[bathX,closet+t],[east,closet+t],[east,hall],[140,hall]],0xc6c0b7,.4)
 for(let u=175;u<524;u+=32)box(u,426,0.38,83,.1,ivory,.41)
 for(let v=387;v<468;v+=32)box(340,v,369,.38,.06,ivory,.43)
 layer('walls','Наружные стены',2)
 // Метки сторон управляют прозрачностью при вращении.
 function face(m,side){
   m.userData.side=side
   m.userData.alpha=m.material.opacity
   m.material.side=T.FrontSide
   return m
 }
 function sill(m){
   const base=m.clone()
   base.material=m.material.clone()
   base.material.color.setHex(0xded3c7)
   base.userData={name,page,foot:true}
   m.userData.section=base
   if(m.geometry.type==='ExtrudeGeometry')base.scale.z=12/H
   else {base.scale.y=12/H;base.position.y=6}
   group.add(base)
 }
 function panel(side,l,a,r,b,y=0,top=H,c=ivory){
   if(!y && top===H && c===ivory){
     const m=face(box((l+r)/2,(a+b)/2,r-l,b-a,H,c),side)
     sill(m)
     return m
   }
   return face(box((l+r)/2,(a+b)/2,r-l,b-a,top-y,c,y),side)
 }
 const west=x-t-mm(3030)
 const upper=doorZ-mm(3610)
 const kitchenEnd=bathX-mm(2053)
 panel('N',west,39,220.4,upper)
 panel('N',220.4,60,220.4+mm(2000),upper,0,mm(750))
 panel('N',220.4+mm(2000),39,windowX,upper)
 panel('X',x-t,upper,windowX,z)
 panel('Z',glassEnd,z-mm(470),east,z)
 panel('E',east,39,535,hall+2*t)
 panel('S',161,hall,entry,hall+2*t)
 panel('S',entryEnd,hall,east,hall+2*t)
 panel('S',entry,hall,entryEnd,hall+2*t,mm(2100))
 const slope=new T.Shape([[183,39],[west,39],[west,upper],[kitchenEnd,bathZ-2*t],[kitchenEnd,bathZ],[158,bathZ],[158,bathZ+mm(1800)],[155,bathZ+mm(1800)],[155,hall],[161,hall],[161,479],[133,478]].map(([a,b])=>new T.Vector2(a,-b)))
 const outer=face(add(new T.ExtrudeGeometry(slope,{depth:H,bevelEnabled:false}),0,0,0,ivory),'W')
 outer.rotation.x=-Math.PI/2
 sill(outer)
 function glazing(side,l,r,v,bottom,top,count,color){
   for(let i=0;i<count;i++){
     const a=l+(r-l)*i/count,b=l+(r-l)*(i+1)/count
     const pane=panel(side,a+.48,v,b-.48,v+.65,bottom+1,top-1,color)
     pane.userData.alpha=.29
     pane.castShadow=false
     for(const u of (i===0?[a,b]:[b]))panel(side,u-.48,v-.5,u+.48,v+1,bottom,top,dark)
     for(const h of [bottom,top-1])panel(side,a+.48,v-.5,b-.48,v+1,h,h+1,dark)
   }
 }
 name='Окно кухни-гостиной'
 glazing('N',220.4,220.4+mm(2000),60,mm(750),mm(2550),3,0xb5ccdc)
 panel('N',220.4,58,220.4+mm(2000),upper,mm(2550))
 name='Остекление лоджии'
 glazing('N',windowX+.48,east-.48,42,0,H,4,0xb0c8cf)
 layer('inner','Перегородки',5)
 panel('X',x-t,z,x,doorZ)
 panel('X',x-t,doorZ+mm(800),x,closet+t)
 const gap=x+mm(722.5)
 panel('Z',x,south,gap,south+t)
 panel('Z',gap+mm(1445),south,east,south+t)
 panel('Z',x,closet,east,closet+t)
 panel('Z',kitchenEnd,bathZ-2*t,bathX,bathZ)
 panel('X',bathX-t,bathZ,bathX,wcDoor)
 panel('X',bathX-t,wcDoor+mm(800),bathX,hall)
 panel('Z',155,bathZ+mm(1800),bathX-t,hall)
 panel('W',158,bathZ,bathX-t-mm(1976),bathZ+mm(1800))
 function swing(u,v,dir,label){
   name=label;page=12
   panel('X',u-t,v,u,v+mm(800),mm(2155))
   const hinge=dir<0?u-t:u
   const end=v+mm(750),a=hinge+dir*mm(270),b=end-mm(646)
   face(line(hinge,end,a,b,2,mm(2100),0xe4ddd4),'X')
   face(box(a-dir*1.5,b+5,5,4,1.3,dark,52),'X')
 }
 swing(x,doorZ,-1,'Дверь спальни')
 swing(bathX,wcDoor,1,'Дверь санузла')
 name='Раздвижные двери гардеробной'
 panel('Z',gap,south,gap+mm(1445),south+t,mm(2700))
 glazing('Z',gap-11,gap-11+mm(722.5),south-2,0,mm(2700),1,0x675966)
 glazing('Z',gap+11+mm(722.5),gap+11+mm(1445),south-2,0,mm(2700),1,0x675966)
 name='Дверь лоджии'
 panel('Z',windowX,z-5,glassEnd,z,mm(2100))
 glazing('Z',windowX,glassEnd,z-3,0,mm(2100),2,0xb9c9cb)
 name='Входная дверь';page=11
 panel('S',entry,hall+5,entryEnd,hall+8,0,mm(2100),dark)
 layer('furniture','Диван',3)
 const cream=0xe7dfd7,linen=0xb9aca5,stone=0xb4a59b
 const sofaX=x-t-mm(60),sofaZ=upper+mm(200),length=mm(2200),chaise=mm(1270)
 box(312,138,92,140,.7,0xebe3d9)
 box(sofaX-20,sofaZ+length/2,40,length,17,cream,1,5)
 box(sofaX-5,sofaZ+length/2,10,length,34,cream,0,4)
 for(const [start,end,depth] of [[8,45,chaise],[45,77,40],[77,length-8,40]]){
   const v=sofaZ+(start+end)/2
   box(sofaX-depth/2,v,depth,end-start,20,cream,0,4)
   box(sofaX-11,v,12,end-start,19,ivory,15,5).rotation.z=-.16
 }
 for(const v of [sofaZ+4,sofaZ+length-4])box(sofaX-20,v,40,8,26,cream,0,3)
 box(341,171,10,20,19,wine,19,4).rotation.z=-.32
 name='Журнальные столики'
 round(299,140,mm(300),16,dark);round(299,140,mm(300),1.4,walnut,16)
 round(350,203,mm(200),24,dark)
 function seat(u,v,r,c){
   round(u,v,r*.75,5,dark)
   round(u,v,r,17,c,4)
   const back=new T.CylinderGeometry(r,r,19,32,1,true,-1.32,2.64)
   add(back,u,v,26,c).rotation.y=.75
   for(let i=0;i<18;i++){
     const a=.75-1.28+i*.15
     round(u+(r-1)*Math.sin(a),v+(r-1)*Math.cos(a),2.3,28+(i%2)*.06,c,7)
   }
 }
 name='Кресло';seat(340,235,mm(400),wine)
 name='ТВ-зона';page=36
 line(217,76,205,181,mm(450),18,cream,7)
 face(line(207,76,195,181,1,137,oak),'W')
 face(line(210,99,203.4,157,2,35,0x18181c,45),'W')
 name='Обеденная группа';page=3
 round(211,219,9,38,walnut);round(211,219,mm(425),2,walnut,38)
 for(const [u,v,dx,dz] of [[211,198,0,-1],[233,219,1,0]]){
   for(const a of [-7,7])for(const b of [-7,7])round(u+a,v+b,.85,23,dark)
   round(u,v,11,4,linen,22)
   box(u+dx*10,v+dz*10,dx?4:21,dx?21:4,17,linen,25,2)
 }
 function plant(u,v,y,size){
   round(u,v,size*.53,size,ivory,y)
   for(let i=0;i<9;i++){
     const a=i*2.4
     const leaf=add(new T.SphereGeometry(1,8,5),u+Math.sin(a)*size*.53,v+Math.cos(a)*size*.53,y+size*(1.5+i*.08),i%2?0x64754b:0x889465)
     leaf.scale.set(size*.31,size*.91,size*.29);leaf.rotation.set(Math.cos(a)*.7,a,-.5)
   }
 }
 plant(211,219,40,3.5)
 name='Кухня';page=35
 const counter=bathZ-2*t
 for(const offset of [300,825,1350,1850]){
   const u=bathX-mm(offset),w=mm(offset===825?450:offset===1850?390:600)
   box(u,counter-16,w-.45,31,47,ivory,0,.6)
   face(box(u,counter-9,w-.45,18,55,ivory,83,.6),'Z')
 }
 box(230,counter-16,109,32,2,0xe8ded6,47)
 box(211,counter-16,25,25,1,dark,49)
 for(const [u,v] of [[206,305],[216,314],[216,302]])round(u,v,4,.5,grey,50)
 box(268,311,22,22,1,grey,49);box(268,311,19,19,1,0x706b68,50)
 box(268,324,1,2,14,dark,49);box(268,320,1,9,1,dark,63)
 for(const [v,d] of [[313,31.75],[344.75,31.75],[372.5,23.8]]){
   box(350,v,31.7,d-.4,46,ivory,0,.65)
   face(box(350,v,31.7,d-.4,94,ivory,46,.65),'X')
 }
 for(const y of [42,74]){
   face(box(334,313,1,29,30,dark,y),'X')
   face(box(333,313,1,24,1,grey,y+24),'X')
 }
 name='Кровать';page=37
 box(461,220,117,128,.7,stone)
 box(471,221,mm(2000),mm(1800),18,grey,0,4)
 face(box(521,221,6,95,54,grey,0,3),'E')
 box(468,221,98,90,11,ivory,18,4)
 box(450,221,64,95,8,linen,25,3)
 box(435,221,27,96,4,0x776e70,32,2)
 for(const v of [199,243]){
   box(500,v,23,41,8,ivory,29,4)
   box(488,v,16,37,10,grey,32,4).rotation.z=.4
 }
 for(const v of [159,282])box(513,v,mm(400),mm(500),25,stone,0,2)
 const accent=new T.Shape([new T.Vector2(0,0),new T.Vector2(85,0),new T.Vector2(85,125)])
 const wood=face(add(new T.ShapeGeometry(accent),523.75,136,0,oak),'E')
 wood.rotation.y=-Math.PI/2;wood.scale.x=2
 name='ТВ спальни';page=38
 box(379,219,mm(300),mm(1350),17,cream,9,1)
 face(box(373,219,2,65,38,0x17171a,46),'X')
 plant(385,153,0,10);plant(383,167,0,7)
 name='Рабочее место';page=42
 // От остекления до простенка, как на видах 18 и 19.
 const deskEnd=z-mm(470),deskStart=44,deskMid=(deskStart+deskEnd)/2
 box(east-13,deskMid,26,deskEnd-deskStart,3,ivory,39)
 for(const v of [deskStart+1,deskEnd-1])box(east-13,v,25,1.6,39,ivory)
 box(516,deskMid,3,32,20,dark,43);box(516,deskMid,6,10,1,grey,42)
 box(503,deskMid,6,19,1,grey,42)
 round(491,deskMid,11,24,cream);box(482,deskMid,4,21,24,cream,19,2)
 seat(413,67,18,cream);round(444,78,8,24,wine);plant(444,52,0,9)
 name='Гардеробная';page=40
 function shelves(u,v,w,d,side){
   box(u,v,w,d,28,oak,0,.6)
   for(const y of [29,43,104,135])face(box(u,v,w-2,d,1.5,ivory,y),side)
   for(const sign of [-1,1])face(box(u+sign*(w-1)/2,v,1,d,137,cream),side)
   for(let j=0;j<5;j++)face(box(u+(j-2)*w/6,v,3,d*.78,37,[grey,stone,ivory,dark,linen][j],61,1),side)
 }
 for(const u of [421,449,477])shelves(u,365,28,25,'Z')
 for(const u of [387,508])shelves(u,347,30,60,'X')
 name='Шкаф в прихожей';page=30
 let collectorDoor,collectorHandle,collectorHinge
 for(let j=0;j<5;j++){
   const u=bathX+16+j*33.95,w=j?33.55:31.5
   if(j!==4)box(u,453,w,31,32,cream,0,.6)
   else{
     // Сервисная секция у входа. Ниша в независимой фальшспинке шкафа
     // (около 140 мм глубиной), существующая стена сохраняется целой.
     for(const sign of [-1,1])box(u+sign*(w-1)/2,453,1,31,32,cream)
     box(u,453,w-2,31,1.5,cream,30.5)
     box(u,467.4,w-2,1.1,32,cream)
     box(u,460.2,w-2,1.2,3,cream)
     const niche=24.5
     for(const sign of [-1,1])box(u+sign*(niche/2+.6),463.5,1.2,7.6,27,ivory,3)
     box(u,463.5,niche,7.6,1.4,ivory,29)
     name='Сервисная ниша отопления';page=8
     box(u,467,niche,0.8,26,0xcbd0cc,3)
     for(const [i,color] of [0xb99a68,0xa2a7a5].entries()){
       const cy=heatCollector.y[i],cz=heatCollector.z[i]
       line(heatCollector.x-8.5,cz,heatCollector.x+8.5,cz,2.2,2.2,color,cy-1.1)
       for(const cx of [430+i*2.8,437+i*2.8,444]){
         round(cx,cz,.83,3,color,cy-2.5)
         box(cx,cz-1.1,2.1,1.7,1.1,i?0x397db3:0xb3453b,cy+1)
         // Подводка под коллектором в пределах сервисного шкафа.
         round(cx,cz,.48,cy-3,i?0x806243:0xc77d3b,0)
       }
     }
     name='Сервисная дверца коллектора';page=30
     collectorHinge=[u-w/2+.45,437.45]
     collectorDoor=box(u,437.45,w-1,1.2,31,cream,.5,.45)
     collectorHandle=box(u+12.3,436.55,1.25,1.2,7,walnut,17.5,.2)
     for(const m of [collectorDoor,collectorHandle])m.userData.collectorDoor=true
     name='Шкаф в прихожей';page=30
   }
   face(box(u,453,w,31,105,ivory,32,.6),'S')
   face(box(u+13,437,1.5,2,12,walnut,49),'S')
 }
 const doorParts=[collectorDoor,collectorHandle].map(m=>({
   m,dx:m.position.x-collectorHinge[0],dz:m.position.z-collectorHinge[1]
 }))
 function collectorAccess(open){
   const angle=open?Math.PI*.45:0,c=Math.cos(angle),s=Math.sin(angle)
   for(const {m,dx,dz} of doorParts){
     m.position.x=collectorHinge[0]+dx*c+dz*s
     m.position.z=collectorHinge[1]-dx*s+dz*c
     m.rotation.y=angle
   }
 }
 name='Банкетка';page=29
 box(513,415,21,46,22,wine,0,4)
 face(box(523,412,1,51,132,0xaca39c),'E')
 name='Шторы';page=33
 // Тюль и две портьеры на отдельных направляющих.
 function fabric(u,v,width,folds,depth,color){
   const geo=new T.PlaneGeometry(1,141,folds*8,1)
   const pos=geo.attributes.position
   for(let i=0;i<pos.count;i++)pos.setZ(i,depth*Math.sin((pos.getX(i)+.5)*folds*2*Math.PI))
   geo.computeVertexNormals()
   const m=face(add(geo,u,v,71.5,color),'N')
   m.material.side=T.DoubleSide
   m.scale.x=width
   return m
 }
 const sheer=fabric(285,upper+2,156,33,.8,0xfffaf6)
 sheer.userData.alpha=.38
 const left=fabric(0,upper+6,1,10,1.8,linen),right=fabric(0,upper+6,1,10,1.8,linen)
 function curtains(index){
   const width=[20,51,78][index]
   left.scale.x=right.scale.x=width
   left.position.x=207+width/2
   right.position.x=363-width/2
 }
 name='Панно';page=34
 const art=face(box(365,150,1,79,98,0xffffff,26),'X')
 const texture=new T.TextureLoader().load('views/10.jpg',()=>scene.dispatchEvent({type:'paint'}))
 texture.colorSpace=T.SRGBColorSpace
 texture.repeat.set(.29,.52);texture.offset.set(.443,.405)
 art.material.map=texture
 art.userData.designArt=true
 // Тёмная окантовка постера и диагональная разбивка шпона ТВ-стены.
 for(const v of [110,190])face(box(364.4,v,1,1,98,dark,26),'X')
 for(const h of [25,124])face(box(364.4,150,1,81,1,dark,h),'X')
 for(const h of [22,84]){
   const seam=face(box(202.2,130,.5,112,.48,dark,h),'W')
   seam.rotation.order='YXZ';seam.rotation.y=-.114;seam.rotation.x=.39
 }
 // Рельефное панно прихожей, лист 029
 {
   name='Рельефное панно';page=29
   for(let j=0;j<32;j++){
     const plaque=face(box(388+j%8*10,385.5,9,2,8,0xf4efeb,62+Math.floor(j/8)*9,1),'Z')
     plaque.rotation.set(.45*Math.cos(j),.6*Math.sin(j*7),.52*Math.sin(j*3))
   }
 }
 const label=(title,i=19)=>{name=title;page=i}
 layer('bath','Санузел',13)
 bathroom({scene,group,box,round,face,label})
 // Согласованная правка: два блока на противоположных гранях общей
 // перегородки, над диваном и напротив кровати. Оси совпадают.
 layer('ac','Кондиционеры',10)
 const acZ=z+mm(500),acY=mm(2530)
 const acOutlets=[]
 for(const [title,wallX,dir] of [
   ['Кондиционер гостиной',x-t,-1],
   ['Кондиционер спальни',x,1]
 ]){
   label(title,10)
   for(const [depth,dy,length,thickness,height,color,r] of [
     [5,0,mm(750),10,mm(300),ivory,1.5],
     [10,-5.6,36,.35,2.2,dark,.15],
     [10.3,-6.1,35,.7,.55,cream,.2],
     [10,5.3,36,.25,.45,grey,.1]
   ]){
     const m=box(wallX+dir*(depth+.3),acZ,thickness,length,height,color,acY+dy-height/2,r)
     face(m,'X')
   }
   acOutlets.push([wallX+dir*5.3,acY-mm(150),acZ+mm(375)])
 }
 layer('heating','Радиаторы',8)
 radiators({box,round,label})
 layer('pipes','Разводка труб · эскиз',13)
 plumbing(group,acOutlets)
 layer('light','Освещение',15)
 const lamps=fixtures({scene,box,round,line,label})
 layer('electric','Электрика',19)
 electrical(box,round,label)
 layer('vent','Воздуховод вытяжки',17)
 for(const [u,v] of [[213,316],[247,385]]){
   name=u===213?'Кухонная вытяжка':'Вентилятор санузла · 2800 мм'
   const duct=box(u,(v+447)/2,9,447-v,5,0xc17362,143)
   Object.assign(duct.material,{transparent:true,opacity:.48,depthWrite:false})
   round(u,v,4,3,0x89372a,146)
 }
 name='Вывод полотенцесушителя'
 box(278,413,2,3,3,0xcc5738,9)
 finishes(groups)
 return {groups,lamps,curtains,collectorAccess}
}
