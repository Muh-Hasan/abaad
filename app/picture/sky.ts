import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { NOISE, uniforms } from "./shared.ts";

/** The sky, its sun and its clouds. It always sits behind everything. */
export function makeSky(): Mesh {
	const material = new ShaderMaterial({
		side: BackSide,
		depthWrite: false,
		uniforms,
		vertexShader: "varying vec3 way;void main(){way=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}",
		fragmentShader: `varying vec3 way;uniform vec3 skyTop,haze,sunWay,sunlight;uniform float time;${NOISE}
		void main(){
			vec3 d=normalize(way);float h=max(d.y,0.);
			vec3 c=mix(haze,skyTop,pow(h,.5));
			float s=max(dot(d,sunWay),0.);
			c+=sunlight*(pow(s,700.)*3.+pow(s,18.)*.16);
			if(h>.015){
				vec2 q=d.xz/(h+.16)*1.1+time*vec2(.004,.0016);
				float n=fbm(q)*.72+fbm(q*3.1+3.)*.28;
				float body=smoothstep(.5,.6,n),lit=smoothstep(.5,.78,n);
				// Flat tones with a firm edge, as if painted.
				c=mix(c,mix(vec3(1.),vec3(.80,.85,.89),floor(lit*3.)/3.),body*smoothstep(.015,.16,h)*.85);
			}
			gl_FragColor=vec4(c,0.);
		}`,
	});
	const sky = new Mesh(new SphereGeometry(1, 32, 20), material);
	sky.frustumCulled = false;
	sky.renderOrder = -1;
	return sky;
}
