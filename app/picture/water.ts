import { DataTexture, DataUtils, HalfFloatType, LinearFilter, Mesh, MeshLambertMaterial, PlaneGeometry, RedFormat } from "three";
import type { Heights } from "../worker/land.ts";
import { drawn } from "./shared.ts";

const COLOUR = `
	vec2 p=at.xz;float px=max(fwidth(p.x),fwidth(p.y)),t=time;
	vec2 place=p/reach+.5;float inside=step(max(abs(p.x),abs(p.y)),reach*.5);
	float depth=mix(4.,-texture2D(bed,place).r,inside);
	float w=vn(p*.12+t*vec2(.10,.24));
	vec3 col=mix(vec3(.27,.50,.44),vec3(.075,.27,.32),smoothstep(.1,4.5,depth+w*.6));
	col=mix(col,vec3(.045,.19,.26),smoothstep(5.,14.,depth));
	// Broad flat patches of light, then thin drawn ripples close up.
	vec2 g=vec2(vn(p*.23+t*vec2(.3,.5)),vn(p*.23+vec2(7.,3.)-t*vec2(.4,.2)))-.5;
	vec3 view=normalize(cameraPosition-at),up=normalize(vec3(g.x*.22,1.,g.y*.22));
	float glance=pow(1.-max(dot(view,up),0.),4.);
	col=mix(col,mix(haze,skyTop,.45),.05+.68*glance);
	float shine=pow(max(dot(reflect(-view,up),sunWay),0.),90.);col+=sunlight*smoothstep(.35,.6,shine)*.5;
	float ripple=smoothstep(.72,.80,vn(p*vec2(.5,1.5)+t*vec2(.5,.2)))*(1.-smoothstep(.12,.7,px));col=mix(col,col*1.35+.04,ripple*.5);
	float line=sin(depth*9.-t*1.1+w*6.);
	float foam=smoothstep(.55,.12,depth+w*.25)*.85+smoothstep(.78,.95,line)*smoothstep(1.5,.3,depth)*.5;
	col=mix(col,vec3(.93,.95,.90),clamp(foam,0.,1.)*inside);
	diffuseColor.rgb=col;`;

/** The river and the sea share one flat sheet of water. */
export function makeWater(near: Heights): Mesh {
	const reach = near.cell * (near.across - 1);
	const bed = new DataTexture(
		Uint16Array.from(near.values, (value) => DataUtils.toHalfFloat(value / 100)),
		near.across,
		near.across,
		RedFormat,
		HalfFloatType,
	);
	bed.minFilter = LinearFilter;
	bed.magFilter = LinearFilter;
	bed.unpackAlignment = 2;
	bed.needsUpdate = true;
	const material = drawn(new MeshLambertMaterial(), {
		head: "uniform sampler2D bed;uniform float reach;",
		colour: COLOUR,
		ink: 0.4,
		uniforms: { bed: { value: bed }, reach: { value: reach } },
	});
	const water = new Mesh(new PlaneGeometry(26000, 26000).rotateX(-Math.PI / 2), material);
	water.receiveShadow = true;
	return water;
}
