import {batchDetails,prepareMaterials} from './performance.js'
import {lighting} from './lighting.js'
import {symbols,frames} from './electric.js'
import {updateWalls} from './walls.js'
import * as T from 'three'
import {OrbitControls} from './vendor/examples/jsm/controls/OrbitControls.js'
import {build} from './model.js'
import {designs,designSwitcher} from './designs.js'
import {constructionViews} from './construction.js'
const $=s=>document.querySelector(s)
const stage=$('#stage'),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,3000)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
const canvas=renderer.domElement
stage.append(canvas)
const panel=$('#panel'),menuToggle=$('#menuToggle')
menuToggle.onclick=()=>{
 const hidden=!panel.hidden
 panel.hidden=hidden
 $('main').classList.toggle('menu-closed',hidden)
 menuToggle.setAttribute('aria-expanded',!hidden)
 menuToggle.textContent=hidden?'Показать меню':'Скрыть меню'
}
const pixelRatio=Math.min(devicePixelRatio,1.5)
renderer.setPixelRatio(pixelRatio)
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.localClippingEnabled=true
const {groups,lamps,curtains,collectorAccess}=build(scene)
let collectorOpen=false
const details=constructionViews()
let activeDetail=null
batchDetails(groups)
prepareMaterials(scene,lamps)
const changeMaterials=designSwitcher(groups,render)
const controls=new OrbitControls(camera,canvas)
controls.maxPolarAngle=Math.PI*.475
controls.minZoom=.5;controls.maxZoom=24;controls.zoomToCursor=true
let mode='auto'
let pending=0,settle=0,moving=false,hasShadow=false
function draw(fast=false,quality=pixelRatio){
 const ratio=fast?Math.min(1,900/Math.max(stage.clientWidth,stage.clientHeight)):quality
 if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
 if(!activeDetail)updateWalls(groups,camera,controls,mode,+$('#height').value)
 renderer.shadowMap.needsUpdate=!fast||!hasShadow
 hasShadow=true
 renderer.render(activeDetail?.scene||scene,camera)
}
function render(){
 if(pending)return
 pending=requestAnimationFrame(()=>{
   pending=0
   draw(moving)
 })
}
function navigate(){
 moving=true
 render()
 clearTimeout(settle)
 settle=setTimeout(()=>{
   moving=false
   render()
 },150)
}
const lights=lighting(scene,lamps,render)
let room=0,lastRoom=0,curtain=0,design='main',beforePipes=null
const scenes=['Вся квартира','Прихожая','Санузел','Кухня-гостиная','Спальня','Гардеробная','Лоджия','Пирог пола','Натяжной потолок']
function selectScene(i){
 setRoom(i);drawPlan(false);focusRoom()
}
function scenePicker(id,entries){
 const picker=$('#'+id),trigger=picker.querySelector('summary')
 const options=entries.map(({index,title,thumb})=>{
   const b=document.createElement('button')
   b.innerHTML='<img alt="" src="'+thumb+'">'+title
   b.onclick=()=>{selectScene(index<0?lastRoom:index);trigger.focus()}
   picker.querySelector('.scene-options').append(b)
   return b
 })
 document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target))picker.open=false})
 picker.onkeydown=e=>{
   if(e.key==='Escape'){picker.open=false;trigger.focus()}
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){
     e.preventDefault();picker.open=true
     const j=options.indexOf(e.target)
     const selected=Math.max(0,options.findIndex(b=>b.getAttribute('aria-current')==='true'))
     options[j<0?selected:(j+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus()
   }
 }
 return {picker,trigger,options}
}
const roomPicker=scenePicker('roomBar',scenes.slice(0,7).map((title,index)=>{
 const photo=[0,11,21,9,14,1,18][index]
 return {index,title,thumb:photo?'views/'+photo+'.jpg':'pages/p-03.jpg'}
}))
const detailPicker=scenePicker('detailBar',[
 {index:-1,title:'Без разреза',thumb:'pages/p-03.jpg'},
 {index:7,title:'Пирог пола',thumb:'pages/p-21.jpg'},
 {index:8,title:'Натяжной потолок',thumb:'pages/p-23.jpg'}
])
for(const [a,b] of [[roomPicker,detailPicker],[detailPicker,roomPicker]]){
 a.picker.ontoggle=()=>{if(a.picker.open)b.picker.open=false}
}
function setRoom(i){
 room=Number.isInteger(i)&&scenes[i]?i:0
 if(room<7)lastRoom=room
 activeDetail=details[room-7]||null
 const info=$('#sectionInfo')
 info.hidden=!activeDetail
 info.textContent=activeDetail?.description||''
 if(activeDetail){
   const link=document.createElement('button'),page=room===7?21:23
   link.textContent='Лист '+pad(page)+' ↗';link.onclick=()=>openSheet(page)
   info.append(link)
 }
 roomPicker.picker.open=detailPicker.picker.open=false
 roomPicker.trigger.textContent=scenes[lastRoom]
 detailPicker.trigger.textContent=activeDetail?scenes[room]:'Разрезы'
 roomPicker.options.forEach((b,j)=>b.setAttribute('aria-current',room===j))
 detailPicker.options.forEach((b,j)=>b.setAttribute('aria-current',j===(room>=7?room-6:0)))
}
function setCurtain(i){
 curtain=[0,1,2].includes(i)?i:0
 curtains(curtain)
 lights.setCurtain(curtain)
 document.querySelectorAll('#curtains button').forEach((b,j)=>b.setAttribute('aria-pressed',curtain===j))
 outline?.update()
}
document.querySelectorAll('#curtains button').forEach((b,i)=>b.onclick=()=>{
 enable('furniture',true)
 setCurtain(i)
})
const centers=[[337,36,260],[405,43,425],[226,51,384],[270,50,186],[450,46,222],[446,52,347],[466,55,76]]
function focusRoom(){
 const i=room
 clear()
 view(false)
 if(!i||activeDetail)return
 controls.target.set(...centers[i])
 camera.position.copy(controls.target).add(i===6?new T.Vector3(-780,460,330):new T.Vector3(i===2?230:i===3?-170:360,570,760))
 camera.zoom=[1,1.8,3.05,1.65,2.1,2.5,3.25][i]
 camera.updateProjectionMatrix();controls.update();render()
}

for(const [id,factor] of [['plus',1.3],['minus',1/1.3]])$('#'+id).onclick=()=>{
 camera.zoom=T.MathUtils.clamp(camera.zoom*factor,.5,24)
 camera.updateProjectionMatrix();render()
}
scene.addEventListener('paint',()=>{prepareMaterials(scene,lamps);render()})
function setMode(value){
 mode=value
 for(const b of document.querySelectorAll('#modes button')){
   b.classList.toggle('active',b.dataset.mode===mode)
   b.setAttribute('aria-pressed',b.dataset.mode===mode)
 }
 $('#hint').textContent={auto:'Ближние стены просвечивают. Сверху виден срез.',low:'Низкие стены по всей квартире.',full:'Все стены видны с любой стороны.'}[mode]
 $('#height').disabled=mode==='low'
 render()
}
for(const b of document.querySelectorAll('#modes button'))b.onclick=()=>setMode(b.dataset.mode)
let interacting=false
controls.addEventListener('start',()=>{interacting=true})
controls.addEventListener('end',()=>{interacting=false})
controls.addEventListener('change',()=>interacting?navigate():render())
function view(top){
 if(activeDetail){
   controls.target.set(...activeDetail.target)
   camera.position.copy(controls.target).add(new T.Vector3(...(top?[0,900,.01]:activeDetail.offset)))
   const availableWidth=Math.max(605,670*stage.clientWidth/Math.max(1,stage.clientHeight))
   camera.zoom=activeDetail.zoom*Math.min(1,availableWidth/790)
   $('#iso').classList.toggle('active',!top)
   $('#top').classList.toggle('active',top)
   camera.updateProjectionMatrix();controls.update();render();return
 }
 controls.target.set(337,36,260)
 camera.position.set(...(top?[337,900,260.01]:[615,850,845]))
 camera.zoom=top?1.17:1.08
 $('#iso').classList.toggle('active',!top)
 $('#top').classList.toggle('active',top)
 camera.updateProjectionMatrix();controls.update();render()
}
new ResizeObserver(()=>{
 const w=stage.clientWidth,h=stage.clientHeight,s=Math.max(605/w,670/h)/2
 renderer.setSize(w,h,false)
 Object.assign(camera,{left:-w*s,right:w*s,top:h*s,bottom:-h*s})
 camera.updateProjectionMatrix();render()
}).observe(stage)
$('#iso').onclick=focusRoom
canvas.ondblclick=()=>{
 if(!chosen)return
 const center=new T.Box3().setFromObject(chosen).getCenter(new T.Vector3())
 camera.position.add(center.clone().sub(controls.target))
 controls.target.copy(center);camera.zoom=Math.min(16,Math.max(3,camera.zoom*1.6))
 camera.updateProjectionMatrix();controls.update();render()
}
$('#top').onclick=()=>{if(!activeDetail)setRoom(0);view(true)}
$('#export').onclick=()=>{
 draw(false,Math.min(devicePixelRatio,2))
 const link=document.createElement('a')
 link.href=canvas.toDataURL()
 link.download='flat-544-'+Date.now()+'.png';link.click()
 render()
}
const titles='Обложка|Обмеры|Мебель|Демонтаж|Монтаж|Гипсокартон|Перепланировка|Отопление|Монтажные узлы|Кондиционеры|Дверные проёмы|Двери|Сантехника|Оборудование|Освещение|Светильники|Электрооборудование|Группы света|Розетки и выключатели|Пол|Узлы пола|Потолки|Разрез потолка|Плинтусы|Отделка стен|Узлы отделки|Ведомость отделки|Схема развёрток|Прихожая I|Прихожая II|Санузел I|Санузел II|Кухня-гостиная I|Кухня-гостиная II|Кухня-гостиная III|Кухня-гостиная IV|Спальня I|Спальня II|Гардеробная I|Гардеробная II|Лоджия I|Лоджия II'.split('|')
const layers={
 walls:['Наружные стены',2],inner:['Перегородки',5],floor:['Покрытия пола',20],
 furniture:['Мебель',3],bath:['Сантехника',13],heating:['Радиаторы',8],pipes:['Разводка труб · эскиз',13],ac:['Кондиционеры',10],light:['Освещение',15],electric:['Электрика',19],vent:['Вентиляция',17]
}
let sheet=3,chosen=null,outline
const pad=i=>String(i).padStart(3,'0')
function tab(i){
 document.querySelectorAll('nav button').forEach((b,j)=>{
   b.classList.toggle('active',i===j)
   $('#'+['layers','parameters','sheets','views'][j]).hidden=i!==j
 })
 $('aside').scrollTop=0
}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>i===2?openSheet(sheet):tab(i))
const paramKind=$('#paramKind')
function showParams(kind,open=true){
 paramKind.value=kind
 for(const section of document.querySelectorAll('[data-param]'))section.hidden=section.dataset.param!==kind
 if(open){
   if(panel.hidden)menuToggle.click()
   tab(1)
 }
}
paramKind.onchange=()=>showParams(paramKind.value,false)

function showImage(src,url){
 $('#preview img').src=src;$('#preview a').href=url
 $('#preview').showModal()
}
const sheets=$('#sheets')
sheets.innerHTML='<select aria-label="Лист"></select><img alt="Чертёж"><button>Увеличить лист ↗</button><h3>Все листы</h3>'
const select=$('#sheets select')
const planPages=[2,3,4,5,6,7,8,10,11,13,15,17,18,19,20,22,24,25,28]
const overlay=document.createElement('button')
select.after(overlay)
const sectionLink=document.createElement('button')
sectionLink.hidden=true
overlay.after(sectionLink)
sectionLink.onclick=()=>selectScene([20,21].includes(sheet)?7:8)

const plan=new T.Mesh(new T.PlaneGeometry(403,441),new T.MeshBasicMaterial({
 transparent:true,depthTest:false,depthWrite:false,opacity:.62,premultipliedAlpha:true,
 blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneMinusSrcAlphaFactor
}))
plan.rotation.x=-Math.PI/2
plan.position.set(334.5,0,259.5)
plan.renderOrder=100
scene.add(plan)
function drawPlan(on){
 plan.visible=on
 overlay.textContent=on?'Убрать наложение':'Наложить чертёж на 3D'
 if(on){
   plan.material.map?.dispose()
   const map=new T.TextureLoader().load($('#sheets img').src,render)
   map.colorSpace=T.SRGBColorSpace
   const pageHeight=1486/2.1
   map.repeat.set(.403,441/pageHeight)
   map.offset.set(.133,1-480/pageHeight)
   plan.material.map=map
   plan.material.needsUpdate=true
 }
 render()
}
overlay.onclick=()=>{if(!plan.visible){setRoom(0);view(true)};drawPlan(!plan.visible)}
function openSheet(i){
 sheet=i;select.value=i
 $('#sheets img').src='pages/p-'+String(i).padStart(2,'0')+'.jpg'
 overlay.hidden=!planPages.includes(i)
 sectionLink.hidden=![20,21,22,23].includes(i)
 sectionLink.textContent=[20,21].includes(i)?'Открыть пирог пола в 3D ↗':'Открыть разрез потолка в 3D ↗'
 drawPlan(false)
 tab(2)
}
select.onchange=()=>apply(+select.value)
$('#sheets img').onclick=$('#sheets img + button').onclick=()=>showImage($('#sheets img').src,'project.pdf#page='+sheet)
titles.forEach((title,j)=>{
 const i=j+1,label=pad(i)+'  '+title,b=document.createElement('button')
 select.add(new Option(label,i))
 b.textContent=label;b.onclick=()=>apply(i);sheets.append(b)
})
const pipeFilter=$('#pipeFilter')
function filterPipes(value){
 pipeFilter.value=value
 for(const key of document.querySelectorAll('[data-system]'))key.hidden=value!=='all'&&key.dataset.system!==value
 const categories={heating:['supply','return'],water:['hot','cold','drain'],condensate:['condensate']}
 for(const m of groups.pipes.children){
   const {pipeKind,pipeCategory}=m.userData
   m.visible=value==='all'||(pipeKind?categories[value].includes(pipeKind):!pipeCategory||pipeCategory.includes(value))
 }
 render()
}
pipeFilter.onchange=()=>{
 const value=pipeFilter.value
 if(!groups.pipes.visible)setPipesView(true)
 filterPipes(value)
}
function enable(id,on){
 groups[id].visible=on
 $('#'+id).checked=on
 if(id==='furniture')lights.update()
}
function apply(i){
 beforePipes=null
 clear()
 setRoom(0)
 openSheet(i)
 for(const id in layers)enable(id,['walls','floor','inner','bath','furniture','heating','ac'].includes(id))
 if(i===2||i===4)for(const id of ['inner','bath','furniture','floor'])enable(id,false)
 if([5,6,7,20,22,24,25,28].includes(i))for(const id of ['bath','furniture'])enable(id,false)
 if([15,16,18].includes(i))enable('light',true)
 if([17,18,19].includes(i))enable('electric',true)
 if(i===13||i===14)enable('furniture',false)
 if(i===8||i===13){enable('furniture',false);enable('ac',false);enable('pipes',true);filterPipes(i===8?'heating':'water');showParams('pipes',false)}
 if([15,16,18].includes(i))showParams('light',false)
 if(i===19)showParams('electric',false)
 if(i===17)enable('vent',true)
 if([2,4,5,6,7,20,22,24,25,28].includes(i)){enable('heating',false);enable('ac',false)}
 view(i<29)
 if(i>=29){
   const [x,z]=i<=30?[408,423]:i<=32?[228,383]:i<=36?[270,187]:i<=38?[450,221]:i<=40?[445,350]:[458,84]
   const offset=new T.Vector3().subVectors(camera.position,controls.target)
   controls.target.set(x,24,z);camera.position.copy(controls.target).add(offset)
   camera.zoom=i>=33&&i<=36?1.65:2.3;camera.updateProjectionMatrix();controls.update()
 }
 render()
}
const layerParams={walls:'walls',inner:'walls',furniture:'curtains',light:'light',pipes:'pipes',electric:'electric'}
for(const [id,[title,i]] of Object.entries(layers)){
 const row=document.createElement('div')
 row.className='row'
 row.innerHTML='<label><input type="checkbox" id="'+id+'">'+title+'</label><button title="Открыть лист">'+pad(i)+' ↗</button>'
 $('#'+(['walls','inner','floor','furniture','bath'].includes(id)?'interiorRows':'engineeringRows')).append(row)
 row.querySelector('button').onclick=()=>openSheet(i)
 if(layerParams[id]){
   const settings=document.createElement('button')
   settings.className='layer-settings';settings.textContent='⚙'
   settings.title='Параметры · '+title;settings.setAttribute('aria-label',settings.title)
   settings.onclick=()=>showParams(layerParams[id])
   row.append(settings)
 }
 $('#'+id).onchange=e=>{
   if(id==='pipes'){setPipesView(e.target.checked);if(e.target.checked)showParams('pipes');return}
   clear();drawPlan(false);sheet=i;enable(id,e.target.checked);if(id==='electric'&&e.target.checked)showParams('electric');render()
 }
}
function compareLights(){
 clear()
 setRoom(0)
 enable('light',true)
 openSheet(15)
 view(true)
 drawPlan(true)
}
$('#compareLights').onclick=compareLights
$('#views').insertAdjacentHTML('afterbegin','<p class="original-views">Исходные рендеры проекта</p>')
for(let i=1;i<=24;i++){
 const b=document.createElement('button'),src='views/'+i+'.jpg'
 b.innerHTML='<img loading="lazy" alt="Рендер '+i+'" src="'+src+'">'
 b.onclick=()=>showImage(src,src)
 $('#views').append(b)
}
for(const [code,[title,color]] of Object.entries(symbols)){
 const count=frames.map(f=>f[3]).join('').split(code).length-1
 const key=document.createElement('div')
 key.innerHTML='<i style="background:#'+color.toString(16).padStart(6,'0')+'"></i>'+title+' · '+count
 $('#keys').append(key)
}
const list=document.createElement('details')
list.innerHTML='<summary>Все точки и высоты</summary>'
for(const [index,[x,z,h,code,place]] of frames.entries()){
 const row=document.createElement('button')
 row.textContent=place+' · '+h+' мм'
 row.title=[...code].map(c=>symbols[c][0]).join(', ')
 row.onclick=()=>{
   clear();setRoom(0);enable('electric',true)
   controls.target.set(x,h/18.9,z)
   camera.position.copy(controls.target).add(new T.Vector3(x>360?-400:400,330,z<260?550:-550))
   camera.zoom=6
   camera.updateProjectionMatrix();controls.update()
   const target=groups.electric.children.find(m=>m.userData.frame===index)
   selectObject(target)
 }
 list.append(row)
}
$('#legend').append(list)
function height(){
 $('#meters').textContent=(2.87*$('#height').value/100).toFixed(2).replace('.',',')+' м'
 render()
 outline?.update()
}
$('#height').oninput=height
function clear(){
 if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose()}
 outline=chosen=null;$('#selected').hidden=true;render()
}
const designSelect=$('#design')
for(const [id,preset] of Object.entries(designs))designSelect.add(new Option(preset.title,id))
function setDesign(id){
 if(!Object.hasOwn(designs,id))id='main'
 design=id
 designSelect.value=id
 $('#designDescription').textContent=designs[id].description
 changeMaterials(id)
 clear()
 render()
}
designSelect.onchange=()=>setDesign(designSelect.value)
function setPipesView(on){
 clear();drawPlan(false)
 if(!on){
   if(!beforePipes){enable('pipes',false);render();return}
   const previous=beforePipes
   beforePipes=null
   for(const id in layers)enable(id,previous.layers.includes(id))
   setMode(previous.mode)
   $('#height').value=previous.height;height()
   setRoom(previous.room)
   camera.position.fromArray(previous.camera);controls.target.fromArray(previous.target)
   camera.zoom=previous.zoom;camera.updateProjectionMatrix();controls.update()
   $('#iso').classList.toggle('active',!previous.top)
   $('#top').classList.toggle('active',previous.top)
   render();return
 }
 beforePipes={layers:Object.keys(layers).filter(id=>groups[id].visible),mode,height:$('#height').value,
   room,camera:camera.position.toArray(),target:controls.target.toArray(),zoom:camera.zoom,top:$('#top').classList.contains('active')}
 setRoom(0)
 for(const id in layers)enable(id,['walls','inner','floor','heating','pipes','ac'].includes(id))
 filterPipes(pipeFilter.value)
 setMode('auto');view(true)
 camera.zoom=1.45;camera.updateProjectionMatrix();render()
}
function resetAll(){
 collectorOpen=false;collectorAccess(false)
 beforePipes=null
 setDesign('main')
 filterPipes('all');showParams('design',false)
 apply(3);tab(0)
 $('#height').value=100
 setMode('auto');height();view(false)
 setCurtain(0);lights.reset()
 list.open=false
 $('#lighting details').open=false
}
$('#reset').onclick=resetAll
resetAll()
const ray=new T.Raycaster()
let down
canvas.onpointerdown=e=>down=[e.clientX,e.clientY]
canvas.onpointerup=e=>{
 if(activeDetail||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return
 const r=canvas.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
 clear()
 const hits=ray.intersectObjects(Object.values(groups).filter(g=>g.visible)).filter(h=>
   h.object.visible&&!h.object.userData.pass&&!h.object.material.clippingPlanes?.some(p=>p.distanceToPoint(h.point)<0))
 const hit=hits.find(h=>h.object.userData.symbol)||hits[0]
 if(!hit)return
 selectObject(hit.object)
}
function selectObject(obj){
 chosen=obj
 outline=new T.BoxHelper(chosen,0xe35825);scene.add(outline)
 const {name,page,frame}=chosen.userData
 sheet=page
 const label=$('#selected')
 label.hidden=false
 label.textContent=frame===undefined?name+' ':frames[frame][4]+' · '+frames[frame][2]+' мм · '+[...frames[frame][3]].map(c=>symbols[c][0]).join(' / ')+' '
 label.append(document.createElement('button'),document.createElement('button'))
 label.children[0].textContent=pad(page)+' ↗';label.children[0].onclick=()=>{if(panel.hidden)menuToggle.click();openSheet(page)}
 label.children[1].textContent='×';label.children[1].onclick=clear
 if(chosen.userData.collectorDoor){
   const access=document.createElement('button')
   access.textContent=collectorOpen?'Закрыть':'Открыть'
   access.onclick=()=>{
     collectorOpen=!collectorOpen
     collectorAccess(collectorOpen)
     clear();render()
   }
   label.insertBefore(access,label.children[1])
 }

 if(!sheets.hidden&&sheet!==+select.value)openSheet(page)
 render()
}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.parentNode.close())
