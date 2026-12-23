import * as T from 'three'

export const designs={
 main:{title:'Основной проект',description:'Дизайн по исходному PDF.'},
 beige:{title:'Бежевый и коричневый',description:'Тёплые ткани, песочные акценты, коричневый декор.',art:'beige'},
 red:{title:'Красный и розовый',description:'Бордовые акценты, пудровые ткани и тёплое панно.',art:'red'},
 grey:{title:'Серый и чёрно-белый',description:'Серый текстиль, графитовые акценты, монохромное панно.',art:'grey'},
 dark:{title:'Альтернативы · графит',description:'Тёмная отделка, графитовый шпон и чёрная обеденная группа.',art:'grey'},
 bath:{title:'Санузел · альтернативы',description:'Светлая тумба и тёплая каменная отделка по подборке санузла.'},
 custom:{title:'Мой вариант · правки',description:'Полотенцесушитель-лесенка, люк гидроузла и кондиционер над диваном.'}
}

const palette={
 beige:{accent:0x8d6953,curtain:0xc9b9a2,linen:0xd7c7b2,grey:0xb2a298,throw:0xa38b75,sofa:0xe8dbcd},
 red:{accent:0x822d49,curtain:0xb8959a,linen:0xd7aeb4,grey:0xb79b9e,throw:0x9b6875,sofa:0xf0e0df},
 grey:{accent:0x333438,curtain:0x9b9c9f,linen:0xc2c4c7,grey:0x85868a,throw:0x4a4b50,sofa:0xdcdde0},
 dark:{accent:0x26282b,curtain:0x717176,linen:0x99999c,grey:0x55565a,throw:0x37383c,sofa:0xb5b4b3}
}

// Материалы переключаются на одной и той же геометрии. Запоминаем
// исходные значения после пакетной сборки, чтобы смена варианта была обратимой.
export function designSwitcher(groups,render){
 const items=[]
 const loader=new T.TextureLoader()
 const artMaps={}
 for(const name of ['grey','beige','red']){
   const map=loader.load('design/'+name+'.jpg',render)
   map.colorSpace=T.SRGBColorSpace
   artMaps[name]=map
 }
 for(const [group,objects] of Object.entries(groups)){
   for(const m of objects.children){
     if(!m.material?.color)continue
     items.push({m,group,color:m.material.color.getHex(),map:m.material.map,role:m.userData.name})
   }
 }
 return function setDesign(id){
   const p=palette[id]
   for(const {m,group,color,map,role} of items){
     if(m.userData.design)m.visible=m.userData.design===(id==='custom'?'custom':'original')
     let next=color
     if(p&&group==='furniture'){
       if(color===0x81213e)next=p.accent
       if(color===0xb9aca5)next=role==='Шторы'?p.curtain:p.linen
       if(color===0x938b87)next=p.grey
       if(color===0x776e70)next=p.throw
       if(color===0xe7dfd7&&['Диван','Кресло','Обеденная группа','Кровать'].includes(role))next=p.sofa
       if(color===0xb4a59b)next=p.linen
       if(id==='dark'){
         if([0xc7afa0,0x7a6053].includes(color))next=0x444346
         if(['Кухня','Шкаф в прихожей'].includes(role)&&color===0xf6f1ed)next=0x888481
       }
     }
     if(id==='dark'&&group==='floor'&&color===0xe9ded3)next=0x9a928b
     if(id==='bath'&&group==='bath'){
       if(role==='Тумба под раковиной'&&color===0xc8bdb5)next=0xf1eeea
       if([0xe4dad4,0xece2dc,0xe6dcd7,0xb5aaa6,0xdcd3ce].includes(color))next=0xd4c4ae
       if(color===0xc5bbb6)next=0xb5a58f
     }
     m.material.color.setHex(next)
     if(m.userData.designArt){
       m.material.map=artMaps[designs[id]?.art]||map
       m.material.needsUpdate=true
     }
   }
 }
}
