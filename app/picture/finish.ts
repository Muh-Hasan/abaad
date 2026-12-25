import {
	type Camera,
	DepthTexture,
	HalfFloatType,
	Matrix4,
	type Scene,
	ShaderMaterial,
	UnsignedIntType,
	Vector2,
	type WebGLRenderer,
	WebGLRenderTarget,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

/**
 * Draws the scene, then adds the ink lines.
 * One over the distance changes evenly across any flat surface, so a bend in it marks an edge.
 */
export class Finish {
	readonly #target: WebGLRenderTarget;
	readonly #uniforms;
	readonly #quad: FullScreenQuad;

	constructor(readonly renderer: WebGLRenderer) {
		const depthTexture = new DepthTexture(4, 4, UnsignedIntType);
		this.#target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4, depthTexture });
		this.#uniforms = {
			image: { value: this.#target.texture },
			depth: { value: depthTexture },
			undo: { value: new Matrix4() },
			pixel: { value: new Vector2() },
		};
		this.#quad = new FullScreenQuad(
			new ShaderMaterial({
				uniforms: this.#uniforms,
				depthTest: false,
				depthWrite: false,
				vertexShader: "varying vec2 spot;void main(){spot=uv;gl_Position=vec4(position.xy,0.,1.);}",
				fragmentShader: `varying vec2 spot;uniform sampler2D image,depth;uniform mat4 undo;uniform vec2 pixel;
				float nearness(vec2 q){return undo[2][3]*(texture2D(depth,q).r*2.-1.)+undo[3][3];}
				void main(){
					vec4 t=texture2D(image,spot);vec3 c=max(t.rgb,0.);
					c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.02));
					vec2 e=pixel*max(1.,1./(pixel.y*1100.));
					float m=nearness(spot),top=m,g=0.,k=2.*undo[1][1]*e.y;
					vec2 o[4];o[0]=vec2(1.,0.);o[1]=vec2(0.,1.);o[2]=vec2(.7,.7);o[3]=vec2(.7,-.7);
					for(int i=0;i<4;i++){
						float p=nearness(spot+e*o[i]),q=nearness(spot-e*o[i]);top=max(top,max(p,q));
						float r=abs(p+q-2.*m)/(max(m,max(p,q))*k);
						g+=.42*smoothstep(.8,3.,r)+.58*smoothstep(5.,18.,r);
					}
					float line=clamp(g*.42,0.,1.)*clamp(t.a,0.,1.)*mix(1.,.10,smoothstep(40.,420.,1./top));
					c=mix(c,c*.12+vec3(.012,.007,.004),line*.86);
					vec2 v=spot-.5;c*=1.-dot(v,v)*.12;
					gl_FragColor=vec4(c,1.);
					#include <tonemapping_fragment>
					#include <colorspace_fragment>
				}`,
			}),
		);
	}

	/** More samples make smoother edges and cost speed. */
	smooth(samples: number) {
		this.#target.samples = samples;
		this.#target.dispose();
	}

	resize(width: number, height: number) {
		this.#target.setSize(width, height);
		this.#uniforms.pixel.value.set(1 / width, 1 / height);
	}

	render(scene: Scene, camera: Camera) {
		this.renderer.setRenderTarget(this.#target);
		this.renderer.render(scene, camera);
		this.#uniforms.undo.value.copy(camera.projectionMatrixInverse);
		this.renderer.setRenderTarget(null);
		this.#quad.render(this.renderer);
	}
}
