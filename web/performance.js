import * as T from 'three'
import {mergeGeometries} from './vendor/examples/jsm/utils/BufferGeometryUtils.js'

// Static parts with identical finishes and selection semantics share a draw.
// Keep each owner's local origin so the feedback coordinates stay meaningful.
export function batchDetails(groups){
 for(const group of [groups.floor,groups.furniture,groups.bath]){
   const batches=new Map()
   for(const m of group.children){
     const {name,side,pass,halo}=m.userData
     const mat=m.material
     if(pass||halo||mat.transparent||mat.clippingPlanes||mat.map?.isVideoTexture)continue
     if(!['BoxGeometry','CylinderGeometry','SphereGeometry','RoundedBoxGeometry'].includes(m.geometry.type))continue
     const plane=side==="X"?m.position.x:side==="Z"?m.position.z:null
     const key=[name,side,plane,mat.color.getHex(),mat.side,mat.roughness,mat.map?.uuid,m.geometry.type,m.castShadow].join('/')
     if(!batches.has(key))batches.set(key,[])
     batches.get(key).push(m)
   }
   for(const parts of batches.values()){
     if(parts.length<4)continue
     const first=parts[0]
     const origin=first.position.clone()
     const spans=[]
     let end=0
     const pieces=parts.map(m=>{
       m.updateMatrix()
       const geo=m.geometry.clone().applyMatrix4(m.matrix).translate(-origin.x,-origin.y,-origin.z)
       end+=(geo.index?.count??geo.attributes.position.count)/3
       spans.push({end,part:m})
       return geo
     })
     const geometry=mergeGeometries(pieces)
     if(!geometry)continue
     const batch=new T.Mesh(geometry,first.material)
     batch.position.copy(origin)
     batch.userData={...first.userData}
     batch.castShadow=first.castShadow
     batch.receiveShadow=first.receiveShadow
     // Return the original mesh to the picker, e.g. for a single chair leg.
     batch.raycast=function(raycaster,hits){
       const start=hits.length
       T.Mesh.prototype.raycast.call(this,raycaster,hits)
       for(let i=start;i<hits.length;i++){
         const part=spans.find(s=>hits[i].faceIndex<s.end).part
         part.userData.pass=this.userData.pass
         part.material.clippingPlanes=this.material.clippingPlanes
         part.updateMatrixWorld()
         hits[i].object=part
       }
     }
     group.remove(...parts)
     group.add(batch)
   }
 }
}

// Three r180 unrolls all point lights. Keep the PBR equation, but only run
// it inside the light's range and for fragments facing the source.
const chunk=T.ShaderChunk.lights_fragment_begin
const start=chunk.indexOf('#pragma unroll_loop_start')
const end=chunk.indexOf('#pragma unroll_loop_end',start)
const localLights=start<0||end<0||!chunk.slice(start,end).includes('getPointLightInfo')?chunk:chunk.slice(0,start)+`
 for (int i=0;i<NUM_POINT_LIGHTS;i++){
   pointLight = pointLights[i];
   vec3 delta = pointLight.position - geometryPosition;
   if(dot(delta, geometryNormal)<=0.0) continue;
   if(pointLight.distance>0.0 && dot(delta,delta)>=pointLight.distance*pointLight.distance) continue;
   getPointLightInfo(pointLight, geometryPosition, directLight);
   RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 }
`+chunk.slice(end+'#pragma unroll_loop_end'.length)

// Sample each strip at ~8 cm nearby. Combine adjacent emitters farther
// away, conserving total power. No per-diode draw calls or shadow maps.
const ledShader=`
 vec3 worldP=cameraPosition+transpose(mat3(viewMatrix))*geometryPosition;
 vec3 worldN=transpose(mat3(viewMatrix))*geometryNormal;
 float energy=0.0;
 for(int k=0;k<STRIPS;k++){
   float power=ledSpan[k].w;
   if(power<=0.0)continue;
   vec3 d=ledStart[k].xyz-worldP, span=ledSpan[k].xyz;
   float radius=ledStart[k].w;
   float len2=dot(span,span);
   vec3 nearest=d+span*clamp(-dot(d,span)/len2,0.0,1.0);
   float dist2=dot(nearest,nearest);
   if(dist2>=radius*radius)continue;
   float samples=ceil(sqrt(len2)/max(4.2,sqrt(dist2)*.45));
   float sum=0.0;
   for(float j=.5;j<samples;j+=1.0){
     vec3 v=d+span*(j/samples);
     float r2=dot(v,v);
     float falloff=max(0.0,1.0-pow2(r2/(radius*radius)));
     sum+=max(dot(worldN,v),0.0)*inversesqrt(max(.01,r2))*falloff*falloff/max(9.0,r2);
   }
   energy+=sum*power/samples;
 }
 reflectedLight.directDiffuse+=energy*vec3(1.0,.546,.246)*BRDF_Lambert(material.diffuseColor);
`
export function prepareMaterials(scene,lamps){
 const strips=lamps.filter(l=>l.span)
 function localLightShader(shader){
   shader.uniforms.ledStart={value:strips.map(l=>l.start)}
   shader.uniforms.ledSpan={value:strips.map(l=>l.span)}
   shader.fragmentShader=`#define STRIPS ${strips.length}
 uniform vec4 ledStart[STRIPS], ledSpan[STRIPS];
 `+shader.fragmentShader.replace('#include <lights_fragment_begin>',localLights+ledShader)
 }
 scene.traverse(m=>{
   if(m.material?.isMeshStandardMaterial)m.material.onBeforeCompile=localLightShader
 })
}
