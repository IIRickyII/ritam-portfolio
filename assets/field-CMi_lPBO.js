import{C as e,E as t,G as n,J as r,K as i,P as a,T as o,V as s,W as c,_ as l,c as u,f as d,g as f,h as p,k as m,l as h,m as g,n as _,o as v,q as y,r as b,s as ee,w as x,x as S,y as C,z as w}from"./three.module-QfK_Iv1d.js";import{t as T}from"./data-KR2G7Mj1.js";var E=new v,D=new i,O=class extends f{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new g([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new g([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new l(t,6,1);return this.setAttribute(`instanceStart`,new C(n,3,0)),this.setAttribute(`instanceEnd`,new C(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new l(t,6,1);return this.setAttribute(`instanceColorStart`,new C(n,3,0)),this.setAttribute(`instanceColorEnd`,new C(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new r(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new v);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),E.setFromBufferAttribute(t),this.boundingBox.union(E))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new s),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)D.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(D)),D.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(D));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}};b.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new n},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},_.line={uniforms:c.merge([b.common,b.fog,b.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var k=class extends w{constructor(e){super({type:`LineMaterial`,uniforms:c.clone(_.line.uniforms),vertexShader:_.line.vertexShader,fragmentShader:_.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},A=new y,j=new i,M=new i,N=new y,P=new y,F=new y,I=new i,L=new x,R=new S,z=new i,B=new v,V=new s,H=new y,U,W;function G(e,t,n){return H.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),H.multiplyScalar(1/H.w),H.x=W/n.width,H.y=W/n.height,H.applyMatrix4(e.projectionMatrixInverse),H.multiplyScalar(1/H.w),Math.abs(Math.max(H.x,H.y))}function K(e,t){let n=e.matrixWorld,r=e.geometry,a=r.attributes.instanceStart,o=r.attributes.instanceEnd,s=Math.min(r.instanceCount,a.count);for(let r=0,c=s;r<c;r++){R.start.fromBufferAttribute(a,r),R.end.fromBufferAttribute(o,r),R.applyMatrix4(n);let s=new i,c=new i;U.distanceSqToSegment(R.start,R.end,c,s),c.distanceTo(s)<W*.5&&t.push({point:c,pointOnLine:s,distance:U.origin.distanceTo(c),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}function q(t,n,r){let a=n.projectionMatrix,o=t.material.resolution,s=t.matrixWorld,c=t.geometry,l=c.attributes.instanceStart,u=c.attributes.instanceEnd,d=Math.min(c.instanceCount,l.count),f=-n.near;U.at(1,F),F.w=1,F.applyMatrix4(n.matrixWorldInverse),F.applyMatrix4(a),F.multiplyScalar(1/F.w),F.x*=o.x/2,F.y*=o.y/2,F.z=0,I.copy(F),L.multiplyMatrices(n.matrixWorldInverse,s);for(let n=0,c=d;n<c;n++){if(N.fromBufferAttribute(l,n),P.fromBufferAttribute(u,n),N.w=1,P.w=1,N.applyMatrix4(L),P.applyMatrix4(L),N.z>f&&P.z>f)continue;if(N.z>f){let e=N.z-P.z,t=(N.z-f)/e;N.lerp(P,t)}else if(P.z>f){let e=P.z-N.z,t=(P.z-f)/e;P.lerp(N,t)}N.applyMatrix4(a),P.applyMatrix4(a),N.multiplyScalar(1/N.w),P.multiplyScalar(1/P.w),N.x*=o.x/2,N.y*=o.y/2,P.x*=o.x/2,P.y*=o.y/2,R.start.copy(N),R.start.z=0,R.end.copy(P),R.end.z=0;let c=R.closestPointToPointParameter(I,!0);R.at(c,z);let d=e.lerp(N.z,P.z,c),p=d>=-1&&d<=1,m=I.distanceTo(z)<W*.5;if(p&&m){R.start.fromBufferAttribute(l,n),R.end.fromBufferAttribute(u,n),R.start.applyMatrix4(s),R.end.applyMatrix4(s);let e=new i,a=new i;U.distanceSqToSegment(R.start,R.end,a,e),r.push({point:a,pointOnLine:e,distance:U.origin.distanceTo(a),object:t,face:null,faceIndex:n,uv:null,uv1:null})}}}var J=class extends o{constructor(e=new O,t=new k({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)j.fromBufferAttribute(t,e),M.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+j.distanceTo(M);let i=new l(r,2,1);return e.setAttribute(`instanceDistanceStart`,new C(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new C(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;U=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;W=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),V.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?W*.5:G(r,Math.max(r.near,V.distanceToPoint(U.origin)),s.resolution),V.radius+=c,U.intersectsSphere(V)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),B.copy(o.boundingBox).applyMatrix4(a);let l;l=n?W*.5:G(r,Math.max(r.near,B.distanceToPoint(U.origin)),s.resolution),B.expandByScalar(l),U.intersectsBox(B)!==!1&&(n?K(this,t):q(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(A),this.material.uniforms.resolution.value.set(A.z,A.w))}},Y=class extends O{constructor(){super(),this.isLineGeometry=!0,this.type=`LineGeometry`}setPositions(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setPositions(n),this}setColors(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setColors(n),this}setFromPoints(e){let t=e.length-1,n=new Float32Array(6*t);for(let r=0;r<t;r++)n[6*r]=e[r].x,n[6*r+1]=e[r].y,n[6*r+2]=e[r].z||0,n[6*r+3]=e[r+1].x,n[6*r+4]=e[r+1].y,n[6*r+5]=e[r+1].z||0;return super.setPositions(n),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}},X=class extends J{constructor(e=new Y,t=new k({color:Math.random()*16777215})){super(e,t),this.isLine2=!0,this.type=`Line2`}},te=8,ne=2.3,Z=[[`#0a2138`,0],[`#0b4a78`,.28],[`#0a7fa8`,.48],[`#3cc0ad`,.64],[`#ffb02e`,.8],[`#fff1c9`,1]].map(([e,t])=>[new h(e),t]),re=(e,t)=>{let n=1;for(;n<Z.length-1&&e>Z[n][1];)n++;let[r,i]=Z[n-1],[a,o]=Z[n];return t.lerpColors(r,a,Math.min(Math.max((e-i)/(o-i),0),1))},Q=(e,t,n)=>Array.from({length:25},(r,i)=>{let a=t+(n-t)*(i/24);return[e+3*Math.sin(a),3*Math.cos(a)]}),$=[[0,3],[20,3],[35,3],...Q(40,0,Math.PI/2)],ie={flat:[[[0,3],[10,3]]],curved:[$],ring:[$,[...Q(49,-Math.PI/2,0),...Q(51,0,Math.PI/2)]],plate:[$]},ae={plate:[121.7,189.7],ring:[121.7,172.5]};async function oe(e,n){let{w:r,h:i,x:s,wide:c,deep:l,maps:d}=await T(e,`field-${n}`),f=d.map(e=>new Uint16Array(Uint8Array.from(atob(e),e=>e.charCodeAt(0)).buffer)),g=te/Math.max(c,l),_=e=>(e-s-c/2)*g,v=e=>(e-l/2)*g,y=new a(c*g,l*g,r-1,i-1).rotateX(-Math.PI/2),b=new u(new Float32Array(r*i*3),3);y.setAttribute(`color`,b);let x=new p,S=new o(y,new m({vertexColors:!0,roughness:.7,metalness:0,envMapIntensity:.12,side:2}));S.castShadow=S.receiveShadow=!0,x.add(S);let C=e=>Array.from({length:r},(t,n)=>e*r+n),w=e=>Array.from({length:i},(t,n)=>n*r+e),E=[C(0),C(i-1),w(0),w(r-1)].map(e=>{let n=new a(1,1,e.length-1,1);n.setAttribute(`color`,new u(new Float32Array(e.length*6),3));let r=new o(n,new t({vertexColors:!0,side:2}));return r.frustumCulled=!1,x.add(r),[e,n]}),D=ie[n].map(e=>{let t=e.filter(([e])=>e>=s&&e<=s+c),n=[];t.forEach(([e,r],i)=>{let[a,o]=t[i+1]??[e,r];for(let t=0;t<8;t++)n.push([e+(a-e)*t/8,r+(o-r)*t/8])});let r=new X(new Y().setPositions(new Float32Array(n.length*3)),new k({color:`#ffffff`,linewidth:3}));return r.frustumCulled=!1,x.add(r),[n,r.geometry]});if(n===`plate`){let e=new o(new ee(13*g,.1,.9),new m({color:`#ffc45a`,roughness:.22,metalness:1}));e.position.set(_(41.5),2.5,v(0)-.5),e.castShadow=!0,x.add(e)}let[O,A]=ae[n]??[0,1],j=new h,M;return{object:x,light:{at:[-5,7,4],power:2.4,reach:6,normalBias:.03},poses:[{yaw:.5,pitch:.78,far:16,look:[.1,1.15,-.3]},{yaw:-.3,pitch:.5,far:11,look:[-.5,1.1,-.6]},{yaw:-.5,pitch:.42,far:9.5,look:[.9,1.1,-.8]}],views:[[`Whole slice`,{yaw:-.5,pitch:.6,far:18.5,look:[0,.6,0]}],[`Along the surface`,{yaw:0,pitch:.16,far:14,look:[0,1,0]}],[`From behind`,{yaw:Math.PI-.5,pitch:.62,far:16,look:[0,.6,0]}],[`From above`,{yaw:0,pitch:1.52,far:17,look:[0,0,0]}]],closest:1.5,farthest:30,update({value:e}){let t=f.length>1?Math.min(Math.max((e-O)/(A-O),0),1):0;if(t===M)return;M=t;let n=f[f.length-1],a=y.attributes.position;for(let e=0;e<r*i;e++){let r=(f[0][e]+(n[e]-f[0][e])*t)/65535;a.setY(e,r*ne),re(r,j).toArray(b.array,e*3)}a.needsUpdate=b.needsUpdate=!0,y.computeVertexNormals();for(let[e,t]of E){let n=t.attributes.position,r=t.attributes.color,i=e.length;e.forEach((e,t)=>{n.setXYZ(t,a.getX(e),a.getY(e),a.getZ(e)),n.setXYZ(i+t,a.getX(e),-.5,a.getZ(e)),j.fromArray(b.array,e*3).multiplyScalar(.55).toArray(r.array,t*3),j.multiplyScalar(.12).toArray(r.array,(i+t)*3)}),n.needsUpdate=r.needsUpdate=!0}for(let[e,t]of D)t.setPositions(e.flatMap(([e,t])=>{let n=Math.min(Math.max((e-s)/c*(r-1),0),r-1),o=Math.min(Math.max(t/l*(i-1),0),i-1),u=Math.floor(n),d=Math.floor(o),f=Math.min(u+1,r-1),p=Math.min(d+1,i-1),m=(a.getY(d*r+u)*(1-n+u)+a.getY(d*r+f)*(n-u))*(1-o+d)+(a.getY(p*r+u)*(1-n+u)+a.getY(p*r+f)*(n-u))*(o-d);return[_(e),m+.03,v(t)]}))}}}export{oe as default};