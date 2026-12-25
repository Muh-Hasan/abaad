import { Color, DataTexture, LinearFilter, type Material, RedFormat, RepeatWrapping, Vector3, type WebGLProgramParametersWithUniforms } from "three";

/** Random greys. One reading of this replaces four sums in the shaders, which built-in graphics need. */
function makeGrain(): DataTexture {
	const size = 256;
	const values = new Uint8Array(size * size);
	let state = 4100;
	for (let i = 0; i < values.length; i++) {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		values[i] = state >>> 24;
	}
	const grain = new DataTexture(values, size, size, RedFormat);
	grain.wrapS = RepeatWrapping;
	grain.wrapT = RepeatWrapping;
	grain.minFilter = LinearFilter;
	grain.magFilter = LinearFilter;
	grain.needsUpdate = true;
	return grain;
}

/** Values that every material reads. Change them here and the whole picture follows. */
export const uniforms = {
	time: { value: 0 },
	grain: { value: makeGrain() },
	sunWay: { value: new Vector3(-0.62, 0.62, 0.48).normalize() },
	skyTop: { value: new Color(0x3f8fcf) },
	haze: { value: new Color(0xd9e4e6) },
	sunlight: { value: new Color(0xffe9c4) },
};

export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
uniform sampler2D grain;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(grain,(i+f+.5)/256.,0.).r;}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+4.)*.3+vn(p*4.4+9.)*.15;}
float clouds(vec2 p,float t){return smoothstep(.5,.74,fbm(p*.0011+t*vec2(.006,.0025)));}
`;

type Parts = {
	/** Added before main in each shader. */
	vertexHead?: string;
	head?: string;
	/** Runs after `transformed` is set. */
	vertex?: string;
	/** Changes `diffuseColor.rgb`. */
	colour?: string;
	/** How strongly the ink lines show here, from 0 to 1. */
	ink?: number;
	uniforms?: Record<string, { value: unknown }>;
};

/** Adds our own drawing to one of the library's materials. `at` is the place in the world. */
export function drawn<T extends Material>(material: T, parts: Parts): T {
	material.customProgramCacheKey = () => JSON.stringify([parts.vertexHead, parts.head, parts.vertex, parts.colour, parts.ink]);
	material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
		Object.assign(shader.uniforms, uniforms, parts.uniforms);
		shader.vertexShader = shader.vertexShader
			.replace("#include <common>", `#include <common>\nvarying vec3 at;uniform float time;${NOISE}${parts.vertexHead ?? ""}`)
			.replace(
				"#include <begin_vertex>",
				`#include <begin_vertex>
				mat4 toWorld=modelMatrix;
				#ifdef USE_INSTANCING
				toWorld=modelMatrix*instanceMatrix;
				#endif
				${parts.vertex ?? ""}
				at=(toWorld*vec4(transformed,1.)).xyz;`,
			);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				"#include <common>",
				`#include <common>\nvarying vec3 at;uniform float time;uniform vec3 skyTop,haze,sunWay,sunlight;${NOISE}${parts.head ?? ""}`,
			)
			.replace("#include <color_fragment>", `#include <color_fragment>\n${parts.colour ?? ""}\ndiffuseColor.rgb*=1.-.24*clouds(at.xz,time);`)
			.replace("#include <dithering_fragment>", `gl_FragColor.a=${(parts.ink ?? 1).toFixed(2)};`);
	};
	return material;
}

/** Each copy's colour goes only on the parts marked as tinted. */
export const TINT = {
	vertexHead: "attribute float tinted;",
	vertex: `#ifdef USE_INSTANCING_COLOR
		vColor.rgb=color.rgb*mix(vec3(1.),instanceColor.rgb,tinted);
		#endif`,
};
