import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from "three";
import sizes from "../../data/highway.json";
import { Shape } from "../models/shape.ts";
import { makeTrees } from "../models/trees.ts";
import { type Heights, HIGHWAY_STRIDE, heightAt } from "../worker/land.ts";
import { drawn, TINT } from "./shared.ts";

const EDGE = sizes.medianHalf + sizes.innerShoulder + sizes.laneWidth * 2 + sizes.outerShoulder;
/** Points in one piece of road. */
const PIECE = 48;
/** Planting and lamps stop here, where nobody can see them. */
const FURNISHED = 2700;

const ROAD = 0;
const PLAIN = 1;
const KERB = 2;

/** [metres left of the middle, metres above the road], drawn from right to left. */
type Line = { points: [number, number][]; part: number; colour: number };

const SURFACE: Line = {
	part: ROAD,
	colour: 0x5f5b55,
	points: [
		[-EDGE, 0],
		[EDGE, 0],
	],
};
const MEDIAN: Line[] = [
	{
		part: KERB,
		colour: 0xffffff,
		points: [
			[-sizes.medianHalf, 0],
			[-sizes.medianHalf, 0.28],
			[-sizes.medianHalf + 0.25, 0.28],
		],
	},
	{
		part: PLAIN,
		colour: 0x8b7048,
		points: [
			[-sizes.medianHalf + 0.25, 0.24],
			[sizes.medianHalf - 0.25, 0.24],
		],
	},
	{
		part: KERB,
		colour: 0xffffff,
		points: [
			[sizes.medianHalf - 0.25, 0.28],
			[sizes.medianHalf, 0.28],
			[sizes.medianHalf, 0],
		],
	},
];
const VERGES: Line[] = [
	{
		part: PLAIN,
		colour: 0xa98e63,
		points: [
			[-EDGE - 5, -1.5],
			[-EDGE - 1.6, -0.1],
			[-EDGE, 0],
		],
	},
	{
		part: PLAIN,
		colour: 0xa98e63,
		points: [
			[EDGE, 0],
			[EDGE + 1.6, -0.1],
			[EDGE + 5, -1.5],
		],
	},
];
const DECK: Line = {
	part: PLAIN,
	colour: 0xd8c49c,
	points: [
		[EDGE, 0],
		[EDGE, 1.05],
		[EDGE + 0.45, 1.05],
		[EDGE + 0.45, -1.7],
		[-EDGE - 0.45, -1.7],
		[-EDGE - 0.45, 1.05],
		[-EDGE, 1.05],
		[-EDGE, 0],
	],
};

const COLOUR = `
	float across=abs(road.x),along=road.y;float px=max(fwidth(road.x),1e-4),py=max(fwidth(along),1e-4);
	float fine=1.-smoothstep(.05,.4,px);
	#define BAND(m,w) (1.-smoothstep((w)-px*.5,(w)+px*.5,abs(across-(m))))
	if(kind<.5){
		vec3 c=diffuseColor.rgb*(.90+.12*fbm(at.xz*.07)+.10*vn(at.xz*1.3)*fine+.10*vn(at.xz*9.)*fine);
		float lane=${sizes.laneWidth.toFixed(2)},first=${(sizes.medianHalf + sizes.innerShoulder).toFixed(2)};
		// Tyres darken the lines they really follow.
		float x=mod(across-first,lane)-lane*.5;float inLanes=step(first,across)*step(across,first+lane*2.);
		c*=1.-.13*inLanes*(exp(-pow((abs(x)-.78)*3.2,2.)));
		c=mix(c,c*.74,step(.955,h21(floor(vec2(road.x/1.8,along/4.6))))*.7*fine);
		float worn=.72+.28*smoothstep(.25,.5,vn(at.xz*3.1));
		float dash=smoothstep(0.,py,mod(along,9.))*(1.-smoothstep(3.-py,3.,mod(along,9.)));
		dash=mix(dash,.33,smoothstep(2.,6.,py));
		c=mix(c,vec3(.86,.83,.74),BAND(first+lane,.08)*dash*worn);
		c=mix(c,vec3(.86,.83,.74),BAND(first+lane*2.+.15,.08)*worn);
		c=mix(c,vec3(.80,.57,.16),BAND(first-.2,.08)*worn);
		c=mix(c,vec3(.52,.43,.30),smoothstep(${(EDGE - 1.3).toFixed(2)},${EDGE.toFixed(2)},across+vn(at.xz*.8)*.9)*.6);
		diffuseColor.rgb=c;
	}else if(kind>1.5){
		float block=mix(step(1.5,mod(along,3.)),.5,smoothstep(.8,2.5,py));
		diffuseColor.rgb=mix(vec3(.12,.11,.10),vec3(.78,.56,.14),block);
	}else diffuseColor.rgb*=.88+.16*fbm(at.xz*.2)+.10*vn(at.xz*3.+at.y)*fine;`;

type Frame = { x: number; y: number; z: number; leftX: number; leftZ: number; bridge: boolean; along: number };

/** The highway, its bridge, its lamps and its planting. */
export function makeHighway(points: Float32Array, ground: Heights): Group {
	const group = new Group();
	const frames = readFrames(points);
	const material = drawn(new MeshLambertMaterial({ vertexColors: true }), {
		vertexHead: "attribute vec3 lay;varying vec2 road;varying float kind;",
		vertex: "road=lay.xy;kind=lay.z;",
		head: "varying vec2 road;varying float kind;",
		colour: COLOUR,
	});
	for (let from = 0; from < frames.length - 1; from += PIECE) {
		const mesh = new Mesh(extrude(frames.slice(from, from + PIECE + 1)), material);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		group.add(mesh);
	}
	const things = drawn(new MeshLambertMaterial({ vertexColors: true }), TINT);
	const seen = frames.filter((frame) => Math.abs(frame.x) < FURNISHED);
	group.add(...lamps(seen, things), piers(seen, ground, things), ...planting(seen, things));
	return group;
}

function readFrames(points: Float32Array): Frame[] {
	const count = points.length / HIGHWAY_STRIDE;
	const read = (i: number, part: number) => points[Math.min(Math.max(i, 0), count - 1) * HIGHWAY_STRIDE + part] ?? 0;
	let along = 0;
	return Array.from({ length: count }, (_, i) => {
		const dx = read(i + 1, 0) - read(i - 1, 0);
		const dz = read(i + 1, 2) - read(i - 1, 2);
		const length = Math.hypot(dx, dz) || 1;
		if (i > 0) along += Math.hypot(read(i, 0) - read(i - 1, 0), read(i, 2) - read(i - 1, 2));
		return { x: read(i, 0), y: read(i, 1), z: read(i, 2), leftX: dz / length, leftZ: -dx / length, bridge: read(i, 3) > 0.5, along };
	});
}

function extrude(frames: Frame[]): BufferGeometry {
	const positions: number[] = [];
	const normals: number[] = [];
	const colours: number[] = [];
	const lay: number[] = [];
	const index: number[] = [];
	const colour = new Color();
	for (let i = 0; i < frames.length - 1; i++) {
		const [here, next] = [frames[i], frames[i + 1]];
		if (!here || !next) continue;
		const lines = [SURFACE, ...MEDIAN, ...(here.bridge || next.bridge ? [DECK] : VERGES)];
		for (const { points, part, colour: hex } of lines) {
			colour.set(hex);
			for (let k = 0; k < points.length - 1; k++) {
				const [a, b] = [points[k], points[k + 1]];
				if (!a || !b) continue;
				const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
				const [side, up] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
				const first = positions.length / 3;
				for (const frame of [here, next]) {
					for (const [left, high] of [a, b]) {
						positions.push(frame.x + frame.leftX * left, frame.y + high, frame.z + frame.leftZ * left);
						normals.push(frame.leftX * side, up, frame.leftZ * side);
						colours.push(colour.r, colour.g, colour.b);
						lay.push(left, frame.along, part);
					}
				}
				index.push(first, first + 2, first + 1, first + 1, first + 2, first + 3);
			}
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
	geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
	geometry.setAttribute("color", new BufferAttribute(new Float32Array(colours), 3));
	geometry.setAttribute("lay", new BufferAttribute(new Float32Array(lay), 3));
	geometry.setIndex(index);
	return geometry;
}

const matrix = new Matrix4();
const turn = new Quaternion();
const up = new Vector3(0, 1, 0);
const place = new Vector3();
const size = new Vector3();
const facing = (frame: Frame) => turn.setFromAxisAngle(up, Math.atan2(-frame.leftX, -frame.leftZ));

function lamps(frames: Frame[], material: MeshLambertMaterial): InstancedMesh[] {
	const shape = new Shape().drum(0, 0.2, 0, 0.2, 0.2, 0.7, 0x8f8a7e, 8).drum(0, 0.2, 0, 0.11, 0.07, 9.6, 0x6f756f, 7);
	for (const side of [-1, 1]) {
		shape.box(0, 9.8, side * 1.1, 0.1, 0.1, 2.3, 0x6f756f).box(0, 9.72, side * 2.5, 0.3, 0.14, 0.8, 0xf4ecd4);
	}
	const geometry = shape.build();
	return inPieces(frames, 5, (some) => {
		const mesh = new InstancedMesh(geometry, material, some.length);
		mesh.castShadow = true;
		for (const [i, frame] of some.entries()) mesh.setMatrixAt(i, matrix.compose(place.set(frame.x, frame.y, frame.z), facing(frame), size.setScalar(1)));
		return mesh;
	});
}

function planting(frames: Frame[], material: MeshLambertMaterial): InstancedMesh[] {
	const shrub = makeTrees()[3];
	if (!shrub) return [];
	// Mostly leaves, with a pink bush here and there.
	const greens = [0x5a7845, 0x6f8a50, 0x5f7d48, 0x67834a, 0xb85a80].map((hex) => new Color(hex));
	return inPieces(
		frames.filter((frame) => !frame.bridge),
		1,
		(some) => {
			const mesh = new InstancedMesh(shrub.near, material, some.length);
			mesh.receiveShadow = true;
			for (const [i, frame] of some.entries()) {
				const chance = Math.abs(Math.sin(frame.along * 3.7));
				mesh.setMatrixAt(
					i,
					matrix.compose(place.set(frame.x, frame.y + 0.2, frame.z), facing(frame), size.set(0.75 + chance * 0.5, 0.42 + chance * 0.22, 0.42)),
				);
				mesh.setColorAt(i, greens[Math.floor(chance * 97) % greens.length] ?? new Color());
			}
			return mesh;
		},
	);
}

function piers(frames: Frame[], ground: Heights, material: MeshLambertMaterial): InstancedMesh {
	const standing = frames.filter((frame, i) => frame.bridge && i % 4 === 0);
	const shape = new Shape();
	for (const side of [-1, 1]) shape.drum(0, 0, side * 6.4, 1.05, 1.05, 1, 0xcdb98f, 14);
	const mesh = new InstancedMesh(shape.box(0, 0.95, 0, 2.6, 0.1, 19, 0xd8c49c).build(), material, standing.length);
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	for (const [i, frame] of standing.entries()) {
		const bottom = heightAt(ground, frame.x, frame.z) - 2;
		mesh.setMatrixAt(i, matrix.compose(place.set(frame.x, bottom, frame.z), facing(frame), size.set(1, frame.y - 1.65 - bottom, 1)));
	}
	return mesh;
}

/** Splits a long line of things into groups, so that those out of view cost nothing. */
function inPieces(frames: Frame[], every: number, make: (some: Frame[]) => InstancedMesh): InstancedMesh[] {
	const chosen = frames.filter((_, i) => i % every === 0);
	const meshes: InstancedMesh[] = [];
	const long = Math.max(8, Math.round(PIECE / every));
	for (let from = 0; from < chosen.length; from += long) {
		const mesh = make(chosen.slice(from, from + long));
		mesh.computeBoundingSphere();
		meshes.push(mesh);
	}
	return meshes;
}
