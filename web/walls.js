import * as T from 'three'
const cut=new T.Plane(new T.Vector3(0,-1,0),152)
const clipping=[cut]
const aboveSection=[cut,new T.Plane(new T.Vector3(0,1,0),-12)]
export function updateWalls(groups,camera,controls,mode,percent){
 const dx=camera.position.x-controls.target.x,dz=camera.position.z-controls.target.z
 const length=Math.hypot(dx,dz),top=length<1
 const nx=dx/length||0,nz=dz/length||0
 const toward={N:-nz,S:nz,W:-nx,E:nx,X:Math.abs(nx),Z:Math.abs(nz)}
 const auto=mode==='auto'&&!top
 const low=mode==='low'||(mode==='auto'&&top)
 cut.constant=low?12:percent===100?153:percent*2870/1890
 for(const group of Object.values(groups)){
   if(!group.visible)continue
   for(const m of group.children){
     const {side,alpha,section}=m.userData
     if(!side)continue
     if(group===groups.ac&&groups.pipes.visible){
       // The engineering cutaway keeps both indoor units visible as route endpoints.
       m.material.clippingPlanes=[]
       m.material.opacity=1
       if(m.material.transparent){m.material.transparent=false;m.material.needsUpdate=true}
       m.material.depthWrite=true
       m.userData.pass=false
       m.castShadow=false
       continue
     }
     m.material.clipShadows=true
     const interior=side==='X'||side==='Z'
     let facing=toward[side]
     if(interior&&camera.zoom>1.45){
       const rel=side==='X'?(m.position.x-controls.target.x)*nx:(m.position.z-controls.target.z)*nz
       if(rel<0)facing=0
     }
     const fade=auto?Math.min(1,Math.max(0,(facing-.06)*4)):0
     // A section replaces the solid part of the wall. The translucent
     // remainder starts at its top, so the two never share a visible face.
     if(section){
       section.visible=low||percent<100||fade>0
       const level=fade>0?Math.min(12,cut.constant):cut.constant
       const {height,options}=m.geometry.parameters
       if(m.geometry.type==='ExtrudeGeometry')section.scale.z=level/options.depth
       else {section.scale.y=level/height;section.position.y=level/2}
       m.visible=!section.visible||cut.constant>level
     }
     m.material.clippingPlanes=section?.visible ? aboveSection : clipping
     const opacity=alpha*(1-.92*fade)
     m.material.opacity=opacity
     if(m.material.transparent!==(opacity<1)){
       m.material.transparent=opacity<1
       m.material.needsUpdate=true
     }
     m.material.depthWrite=opacity>=.95
     m.userData.pass=fade>.5
     m.castShadow=opacity>.7
   }
 }
}
