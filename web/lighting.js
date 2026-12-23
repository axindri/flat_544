import * as T from 'three'

// 015 — места установки, 018 — номера групп. Единицы плана 1:18,9.
export const circuits={
 '01.1':'Прихожая · потолок и профиль','01.2':'Зеркало прихожей',
 '02.1':'Санузел · точки и профиль','02.2':'Ванна · верх и цоколь','02.3':'Зеркало санузла',
 '03.1':'Трек и точки кухни','03.2':'Люстра гостиной','03.3':'Панно за диваном',
 '03.4':'Рабочая поверхность','03.5':'Панель столовой','03.6':'Подвес над столом',
 '04.1':'Спальня · точки','04.2':'Спальня · люстра','04.3':'Изголовье',
 '04.4':'Прикроватный подвес','04.5':'Бра спальни','05.1':'Гардеробная',
 '06.1':'Лоджия · точки и профиль','06.2':'Рабочий стол','06.3':'Бра лоджии'
}
// Центры условных обозначений из векторного листа 015, ширина листа 1000.
// x и z идут вдоль листа, 18,9 мм на единицу. Высота потолка — лист 022.
const ceiling=2700/18.9
const spots={
 '01.1':[[309.16,316.81],[309.16,364.43],[309.16,412.04],[366.83,412.02],[424.12,412],[481.81,411.98]],
 '02.1':[[194.09,357.11],[247.05,357.11],[194.09,412.67],[247.05,412.67]],
 '03.1':[[204.72,286.94],[236.46,286.94],[268.21,286.94]],
 '04.1':[[394.76,156.43],[394.76,160.66],[468.83,156.43],[468.83,160.66],[394.76,274.42],[394.76,278.66]],
 '05.1':[[429.45,334.21],[465.95,334.21]],
 '06.1':[[406.68,59.6],[484.98,59.6],[406.68,103.51]]
}
const track=[
 [235.91,103.07],[259.58,100.1],[283.11,103.07],[318.34,100.1],
 [334.12,118.26],[337.09,141.93],[334.12,165.46],[337.09,192.57],[334.12,216.25],[337.09,238.62]
]
const strips=[
 ['01.1',365.95,385.27,524.16,385.27,2700],
 ['01.2',523.55,415.71,523.55,468.62,1600],
 ['02.2',174.78,337.27,174.78,446.38,2600],
 ['02.2',174.78,446.38,214.46,446.38,2600],
 ['02.2',214.46,446.38,214.46,337.27,50],
 ['02.3',217.95,338.06,249.69,338.06,1600],
 ['03.3',365.15,63.83,365.15,254.85,2700],
 ['03.4',176.6,316.77,284.09,316.77,1550],
 ['03.5',193.14,179.56,185.9,242.64,2700],
 ['04.3',523.31,133.67,523.31,310.4,2700],
 ['05.1',372.04,315.69,372.04,378.39,2700],
 ['05.1',372.04,378.39,523.36,378.39,2700],
 ['05.1',523.36,378.39,523.36,315.69,2700]
]
export function fixtures({scene,box,round,line,label}){
 const lamps=[],dark=0x353032
 function source(id,mesh,led=false){
   mesh.userData.name=id+' · '+circuits[id]
   mesh.userData.page=15
   mesh.castShadow=false
   lamps.push({id,mesh,led})
 }
 function ribbon(id,x,z,a,b,y,power,range){
   lamps.push({id,led:true,power,start:new T.Vector4(x,y,z,range),span:new T.Vector4(a-x,0,b-z,0)})
 }
 function glow(id,x,y,z,power,range){
   const light=new T.PointLight(0xffdfb7,0,range,2)
   light.position.set(x,y,z)
   scene.add(light)
   lamps.push({id,light,power})
 }
 function downlight(id,x,z,r,h,power){
   label(id+' · '+circuits[id],15)
   const y=ceiling-h
   round(x,z,r,h,dark,y).castShadow=false
   source(id,round(x,z,r*.89,.45,0xfff6e3,y-.45))
   glow(id,x,y-.55,z,power,213)
 }
 for(const [id,points] of Object.entries(spots)){
   for(const [x,z] of points)downlight(id,x,z,1.68,3.5,4000)
 }
 label('03.1 · Шинопровод',15)
 line(230.57,101.67,335.6,101.67,1.58,1.45,dark,ceiling-1.45)
 line(335.6,100.88,335.6,254.85,1.58,1.45,dark,ceiling-1.45)
 for(const [x,z] of track)downlight('03.1',x,z,1.35,7,2400)
 // Высоты подвесов приблизительные, в плане заданы оси крепления.
 for(const [id,x,z,r,y] of [
   ['03.2',270.7,137.9,15,111],['03.6',211.59,219.89,8,86],
   ['04.2',444.77,219.66,14,112],['04.4',513.52,281.3,3,74]
 ]){
   label(id+' · '+circuits[id],15)
   round(x,z,.28,ceiling-y,dark,y)
   if(id==='03.2'){
     for(let i=0;i<5;i++){
       const a=i*Math.PI/5,dx=r*Math.cos(a),dz=r*Math.sin(a)
       source(id,line(x-dx,z-dz,x+dx,z+dz,1.2,1.2,0xddc7af,y+i*2))
     }
   }else source(id,round(x,z,r,2,0xeadfcd,y))
   glow(id,x,y-.5,z,r>10?11500:3200,r>10?205:120)
 }
 for(const [id,x,z,h,dir] of [['06.3',393.79,54.31,1200,1],['04.5',521.15,165.42,900,-1]]){
   const y=h/18.9
   const m=round(x,z,4.58,3.16,0xf4e2ce,y-1.58)
   m.rotation.z=Math.PI/2;source(id,m)
   glow(id,x+dir*1.7,y,z,650,65)
 }
 const deskX=514.085
 label('06.2 · Линейный подвес',15)
 for(const z of [55,97])round(deskX,z,.17,ceiling-103,dark,103)
 source('06.2',line(deskX,52.43,deskX,100.1,3.05,2,dark,101))
 glow('06.2',deskX,100.5,76.265,3000,105)
 for(const [id,x,z,a,b,h] of strips){
   const y=h/18.9
   // Зеркало имеет собственный светящийся контур. На 015 указан вывод.
   if(id!=='02.3')source(id,line(x,z,a,b,1.06,.65,0xffe0af,y-.325),true)
   const length=Math.hypot(a-x,b-z)
   ribbon(id,x,z,a,b,y,(h===50?150:600)*length/54,h===50?44:155)
 }
 // На 015 отмечены выводы, на 018 — группы, на 022 — внутренний
 // контур потолочного профиля. Длина свечения принята по контуру.
 for(const [id,x,z,a,b] of [
   ['02.1',176.89,339.92,276.15,429.86],
   ['06.1',393.45,46.37,524.67,106.16]
 ]){
   for(const [u,v,r,s] of [[x,z,a,z],[a,z,a,b],[a,b,x,b],[x,b,x,z]]){
     const strip=line(u,v,r,s,.55,.4,0xffe1bc,ceiling-.4)
     source(id,strip,true)
     strip.userData.name=id+' · Теневой профиль'
     strip.userData.page=22
     ribbon(id,u,v,r,s,ceiling-1,380,108)
   }
 }
 return lamps
}

export function lighting(scene,lamps,render){
 const fill=new T.HemisphereLight(0xfffaff,0xd7cfc6,1.55)
 const overhead=new T.DirectionalLight(0xfff4ea,1)
 overhead.position.set(80,700,450)
 const sun=new T.DirectionalLight(0xfff6ea,1.6)
 sun.position.set(205,420,-290)
 sun.target.position.set(335,0,260)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-390,right:390,top:390,bottom:-390,far:1500})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.6
 scene.add(fill,overhead,sun,sun.target)
 const windows=[new T.PointLight(0xe5f1ff,0,302),new T.PointLight(0xe5f1ff,0,240)]
 windows[0].position.set(275,98,32);windows[1].position.set(450,92,19)
 scene.add(...windows)
 const sliders=[['day','Свет из окон'],['main','Светильники'],['led','LED-ленты'],['fill','Общий свет сверху']]
 const panel=document.querySelector('#lighting')
 const get=id=>document.getElementById(id)
 for(const [id,title] of sliders){
   panel.querySelector('.levels').insertAdjacentHTML('beforeend','<label>'+title+'<output></output><input type="range" id="'+id+'" min="0" max="150" step="5"></label>')
 }
 for(const [id,title] of Object.entries(circuits)){
   panel.querySelector('details').insertAdjacentHTML('beforeend','<label><input type="checkbox" checked id="'+id+'">'+id+' · '+title+'</label>')
 }
 const presets=[[85,0,0,85],[10,90,80,30]]
 const presetButtons=[...panel.querySelectorAll('.presets button')]
 let curtain=0
 function state(){
   return {levels:sliders.map(([id])=>+get(id).value),off:Object.keys(circuits).filter(id=>!get(id).checked)}
 }
 function update(){
   const {levels,off}=state()
   const [day,main,led,base]=levels.map(x=>x/100)
   presetButtons.forEach((b,i)=>b.setAttribute('aria-pressed',off.length===0&&levels.every((v,j)=>v===presets[i][j])))
   sliders.forEach(([id],i)=>get(id).previousElementSibling.value=levels[i]+'%')
   sun.intensity=day*1.45;windows[0].intensity=day*5500*(get('furniture')?.checked?[1,.56,.09][curtain]:1);windows[1].intensity=day*5500
   fill.intensity=base*1.8;overhead.intensity=base*1.15
   for(const item of lamps){
     const factor=off.includes(item.id)?0:item.led?led:main
     if(item.span)item.span.w=item.power*factor
     else if(item.light)item.light.intensity=item.power*factor
     else item.mesh.material.emissive.setHex(0xffbf7a).multiplyScalar(factor*1.7)
   }
   // Invisible lights are omitted from the renderer's light list.
   for(const m of scene.children)if(m.isPointLight)m.visible=m.intensity>0
   scene.traverse(m=>{
     if(m.userData.halo)m.material.emissive.setHex(0xffd49e).multiplyScalar(off.includes('02.3')?0:led)
   })
   render()
 }
 function restore({levels,off=[]}){
   sliders.forEach(([id],i)=>get(id).value=levels[i])
   for(const id of Object.keys(circuits))get(id).checked=!off.includes(id)
   update()
 }
 presetButtons.forEach((b,i)=>b.onclick=()=>restore({levels:presets[i]}))
 panel.oninput=update
 restore({levels:presets[0]})
 return {state,restore,update,setCurtain(i){curtain=i;update()},reset(){restore({levels:presets[0]})}}
}
