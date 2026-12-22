import * as T from 'three'

// Матовая штукатурка, текстиль и шпон. Повторяемая фактура без сетевых текстур.
function texture(type){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 const pixels=ctx.createImageData(512,512)
 let seed=53
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   seed=seed*16807%2147483647
   const noise=seed/2147483647
   const grain=type==='wood'?16*Math.sin(x*.84+3*Math.sin(y*.023+x*.13))+7*Math.sin(x*.18+y*.03):0
   const v=type==='fabric'?195+55*noise:232+22*noise+grain
   pixels.data.set([v,v,v,255],4*(y*512+x))
 }
 ctx.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace
 map.repeat.set(type==='wood'?3:2,2)
 return map
}
export function finishes(groups){
 const wood=texture('wood'),fabric=texture('fabric'),silk=texture('silk')
 for(const group of Object.values(groups))for(const m of group.children){
   const mat=m.material
   if(!mat||mat.map||!mat.color)continue
   const c=mat.color.getHex()
   if([0xb59a83,0x705244,0xddd0c1].includes(c)){
     mat.map=wood
     mat.color.setHex(c===0xddd0c1?0xe9ded3:c===0xb59a83?0xc7afa0:0x7a6053)
   }else if(['Шторы','Кровать','Диван','Кресло','Банкетка'].includes(m.userData.name)){
     mat.map=fabric;mat.roughness=1
   }else if([0xf6f1ed,0xc6c0b7,0xe4dad4,0xece2dc].includes(c)){
     mat.map=silk
   }
 }
}
