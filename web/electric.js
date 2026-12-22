// Лист 019. Центр рамки на стене, высота от чистого пола в мм.
// Условные обозначения читаются слева направо, как на плане.
export const frames=[
 [345,64,300,'R','Диван'],[199,127,1400,'NRRRR','ТВ гостиной','L'],[199,127,500,'RRR','Медиа','L'],
 [184.5,253,900,'SS','Столовая','L'],[184.5,253,300,'RR','Столовая','L'],
 [366,205,500,'RR','Кресло','X'],[366,247,900,'PPP','Гостиная','X'],
 [181,326,1050,'RR','Столешница'],[213,326,300,'C','Варочная панель'],[213,326,1600,'R','Вытяжка'],
 [242,326,1050,'SRR','Рабочая зона'],[260,326,500,'RRR','Посудомоечная машина'],
 [366,313,600,'R','СВЧ','X'],[366,325,600,'R','Духовой шкаф','X'],[366,345,300,'R','Холодильник','X'],
 [284,335,900,'PSS','Кухня','X'],[284,357,900,'SSS','Санузел и вентиляция','X'],
 [284,357,600,'T','Тёплый пол','X'],[284,357,300,'R','Коридор','X'],
 [258,337,1050,'SRR','Зеркало'],[271,432,1400,'R','Санузел'],
 [300,469,300,'R','Стиральная машина'],[441,469,2200,'RN','Роутер'],
 [516,469,900,'SSS','Мастер и прихожая','V'],[516,469,600,'T','Тёплый пол'],
 [524,326,300,'RR','Робот-пылесос','X'],[371,303,900,'S','Гардеробная','X'],
 [371,218,1400,'NRR','ТВ спальни','X'],[524,160,600,'PSRR','У кровати','X'],[524,284,600,'PSRR','У кровати','X'],
 [383,134,900,'SP','Лоджия'],[383,134,600,'T','Тёплый пол'],[383,134,300,'R','Спальня'],
 [391,91,900,'S','Бра лоджии','X'],[391,91,500,'RR','Лоджия','X'],
 [527,77,500,'RRN','Рабочий стол','X'],[514,109,900,'PRR','Кабинет']
]
export const symbols={
 R:['Розетка 220 В',0x1a69c6],N:['Сеть RJ45',0x188379],S:['Выключатель',0x333944],
 P:['Проходной',0xbd406e],T:['Терморегулятор',0x8048b4],C:['Вывод панели',0xe79810]
}
export function electrical(box,round,label){
 for(const [index,[x,z,h,code,place,dir]] of frames.entries()){
   const angle=dir==='X'?Math.PI/2:dir==='L'?1.685:0
   for(const [j,key] of [...code].entries()){
     const [title,color]=symbols[key]
     const offset=(j-(code.length-1)/2)*4
     const u=x+(dir==='V'?0:offset*Math.cos(angle))
     const v=z+(dir==='V'?0:offset*Math.sin(angle))
     const y=h/18.9+(dir==='V'?offset:0)
     label(title+' · '+place+' · '+h+' мм')
     const plate=box(u,v,3.95,2.5,4.2,color,y-2.1,.25)
     plate.rotation.y=-angle
     const ring=round(u,v,1.38,2.9,0xffffff,y-1.45)
     ring.rotation.set(Math.PI/2,-angle,0,'YXZ')
     if(key==='R')for(const sign of [-1,1]){
       const hole=round(u+.55*sign*Math.cos(angle),v+.55*sign*Math.sin(angle),.23,3,color,y-1.5)
       hole.rotation.copy(ring.rotation)
     }
     const pin=round(u,v,1.78,.4,color,y+2.1)
     for(const mesh of [plate,pin]){
       mesh.userData.frame=index
       mesh.userData.symbol=key
       mesh.renderOrder=20+y/1000
       mesh.material.depthTest=false
       mesh.material.depthWrite=false
       mesh.material.transparent=true
       mesh.castShadow=false
     }
   }
 }
}
