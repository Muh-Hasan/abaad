import {
	BufferAttribute,
	BufferGeometry,
	DataTexture,
	Group,
	LinearFilter,
	LinearMipmapLinearFilter,
	Mesh,
	MeshLambertMaterial,
	RedFormat,
	Sphere,
	Vector3 as Vec,
	type Vector3,
} from "three";
import { type Heights, type Land, TREE_STRIDE } from "../worker/land.ts";
import { drawn } from "./shared.ts";

/** Readings along one side of a tile. */
const TILE = 50;
/** How many readings each level of detail skips. */
const STEPS = [1, 2, 5] as const;
/** The first two levels are used up to these distances, in metres. */
const UNTIL = [650, 2000] as const;
const MOST_BUILT_IN_A_FRAME = 4;
const SKIRT = 6;

const COLOUR = `
	vec2 p=at.xz;float px=max(fwidth(p.x),fwidth(p.y)),hgt=at.y;
	float a=fbm(p*.0042),b=fbm(p*.021+5.),c=vn(p*.33),d=vn(p*1.7)*(1.-smoothstep(.15,1.1,px)),e=vn(p*6.)*(1.-smoothstep(.04,.3,px));
	vec3 lush=vec3(.200,.290,.120),dry=vec3(.390,.385,.200),deep=vec3(.095,.165,.080),earth=vec3(.46,.345,.205),sand=vec3(.69,.57,.375);
	vec3 col=mix(lush,dry,smoothstep(.40,.66,a*.55+b*.45)*.8);
	col=mix(col,earth,smoothstep(.70,.80,b*.75+c*.25)*.45);
	float steep=1.-normalize(shape).y;
	// Fields on the flat land, in strips of slightly different greens and golds.
	vec2 q=mat2(.94,.34,-.34,.94)*p/vec2(118.,72.);vec2 id=floor(q),in1=fract(q);float r=h21(id);
	float farmed=smoothstep(.50,.56,fbm(id*.23+11.))*(1.-smoothstep(.008,.03,steep))*smoothstep(3.6,4.6,hgt)*(1.-smoothstep(24.,34.,hgt));
	// Nobody farms among trees, so ask how wooded the whole field is.
	vec2 heart=(id+.5)*vec2(118.,72.);heart=vec2(.94*heart.x+.34*heart.y,-.34*heart.x+.94*heart.y)/.9992;
	farmed*=1.-smoothstep(.05,.10,textureLod(woods,heart/reach+.5,4.).r);
	vec3 crop=r<.28?vec3(.54,.47,.21):r<.52?vec3(.25,.35,.13):r<.74?vec3(.41,.31,.19):vec3(.35,.42,.17);
	float rows=.92+.08*sin((r>.5?in1.y*72.:in1.x*118.)*2.1)*(1.-smoothstep(.4,1.6,px));
	vec2 side=min(in1,1.-in1)*vec2(118.,72.);float hedge=1.-smoothstep(1.6,2.2+px,min(side.x,side.y));
	col=mix(col,mix(crop*rows,deep*.9,hedge*.85),farmed*.88);
	col*=.80+.14*c+.16*d+.12*e;
	// Short strokes of grass, as a pen would leave them.
	float fade=1.-smoothstep(.015,.07,px);
	if(fade>0.)for(int layer=0;layer<3;layer++){
		vec2 s=p*(1.7+float(layer)*.9)+float(layer)*17.3,cell=floor(s);float k=h21(cell),lean=(k-.5)*1.1;
		vec2 f=fract(s)-.5-vec2(h21(cell+3.)-.5,h21(cell+7.)-.5)*.45;
		float up=clamp(f.y/.26*.5+.5,0.,1.);float blade=1.-smoothstep(.0,.028+px,abs(f.x-lean*f.y)-.022*up);
		blade*=step(abs(f.y),.26);col*=1.+(k>.55?.22:-.26)*blade*fade*step(.25,k);
	}
	float wooded=texture2D(woods,p/reach+.5).r;col=mix(col,deep*(.85+.3*c),wooded*.6);
	col=mix(col,deep*1.35,smoothstep(28.,90.,hgt)*.5);
	col=mix(col,vec3(.47,.42,.33)*(.8+.3*vn(vec2(p.x*.1,hgt*.7))),smoothstep(.20,.36,steep)*step(6.,hgt));
	col=mix(col,sand*(.90+.12*c+.08*d),1.-smoothstep(1.1,2.5,hgt+c*.8));
	col=mix(col,sand*vec3(.62,.66,.58),1.-smoothstep(-.1,.35,hgt));
	diffuseColor.rgb=col;`;

/** The ground, in square tiles that get simpler with distance. */
export class Ground {
	readonly group = new Group();
	readonly #tiles: Tile[] = [];
	readonly #material: MeshLambertMaterial;
	readonly #faces: Uint16Array[];

	constructor(readonly land: Land) {
		const { near } = land;
		const reach = near.cell * (near.across - 1);
		this.#material = drawn(new MeshLambertMaterial(), {
			vertexHead: "varying vec3 shape;",
			vertex: "shape=normal;",
			head: "varying vec3 shape;uniform sampler2D woods;uniform float reach;",
			colour: COLOUR,
			ink: 0.55,
			uniforms: { woods: { value: drawWoods(land.trees, reach) }, reach: { value: reach } },
		});
		this.#faces = STEPS.map((step) => faces(TILE / step));
		const tiles = (near.across - 1) / TILE;
		for (let row = 0; row < tiles; row++) {
			for (let column = 0; column < tiles; column++) this.#tiles.push(new Tile(near, column * TILE, row * TILE));
		}
		this.group.add(this.#scenery(land.far, reach / 2));
	}

	/** Swaps in the right detail. `all` does the whole map at once, for the first picture. */
	update(eye: Vector3, all = false) {
		let left = all ? Number.POSITIVE_INFINITY : MOST_BUILT_IN_A_FRAME;
		for (const tile of this.#tiles) {
			const wanted = tile.wanted(eye);
			if (wanted === tile.shown) continue;
			if (!tile.meshes[wanted]) {
				if (left-- <= 0) continue;
				const mesh = new Mesh(tile.build(STEPS[wanted] ?? 1, this.#faces[wanted] ?? new Uint16Array()), this.#material);
				mesh.receiveShadow = true;
				tile.meshes[wanted] = mesh;
				this.group.add(mesh);
			}
			for (const [level, mesh] of tile.meshes.entries()) if (mesh) mesh.visible = level === wanted;
			tile.shown = wanted;
		}
	}

	/** The land beyond the map, with a hole where the map is. */
	#scenery(far: Heights, half: number): Mesh {
		const { across, cell } = far;
		const middle = (across - 1) / 2;
		const positions = new Float32Array(across * across * 3);
		const index: number[] = [];
		for (let j = 0, k = 0; j < across; j++) {
			for (let i = 0; i < across; i++, k++) positions.set([(i - middle) * cell, (far.values[k] ?? 0) / 100, (j - middle) * cell], k * 3);
		}
		for (let j = 0; j < across - 1; j++) {
			for (let i = 0; i < across - 1; i++) {
				const inside = (value: number) => value * cell >= -half && (value + 1) * cell <= half;
				if (inside(i - middle) && inside(j - middle)) continue;
				const a = j * across + i;
				index.push(a, a + across, a + 1, a + 1, a + across, a + across + 1);
			}
		}
		const geometry = new BufferGeometry();
		geometry.setAttribute("position", new BufferAttribute(positions, 3));
		geometry.setIndex(index);
		geometry.computeVertexNormals();
		return new Mesh(geometry, this.#material);
	}
}

class Tile {
	readonly meshes: (Mesh | undefined)[] = [];
	shown = -1;
	readonly #middle = new Vec();
	readonly #wet: boolean;

	constructor(
		readonly heights: Heights,
		readonly column: number,
		readonly row: number,
	) {
		const half = (heights.across - 1) / 2;
		let lowest = Number.POSITIVE_INFINITY;
		for (let j = 0; j <= TILE; j++) for (let i = 0; i <= TILE; i++) lowest = Math.min(lowest, this.#read(i, j));
		// The simplest level would turn a shore into a zigzag.
		this.#wet = lowest < 1;
		this.#middle.set((column + TILE / 2 - half) * heights.cell, 0, (row + TILE / 2 - half) * heights.cell);
	}

	wanted(eye: Vector3): number {
		const distance = Math.hypot(eye.x - this.#middle.x, eye.y * 0.8, eye.z - this.#middle.z);
		// Hold on a little longer to the level already shown, so that tiles do not flicker between two.
		const slack = (level: number) => (this.shown >= 0 && this.shown <= level ? 1.1 : 1);
		if (distance < UNTIL[0] * slack(0)) return 0;
		return this.#wet || distance < UNTIL[1] * slack(1) ? 1 : 2;
	}

	build(step: number, index: Uint16Array): BufferGeometry {
		const { cell, across } = this.heights;
		const half = (across - 1) / 2;
		const count = TILE / step;
		const positions: number[] = [];
		const normals: number[] = [];
		const normal = new Vec();
		const point = (i: number, j: number, drop: number) => {
			positions.push((this.column + i - half) * cell, this.#read(i, j) - drop, (this.row + j - half) * cell);
			normal.set(this.#read(i - step, j) - this.#read(i + step, j), 2 * cell * step, this.#read(i, j - step) - this.#read(i, j + step)).normalize();
			normals.push(normal.x, normal.y, normal.z);
		};
		for (let j = 0; j <= count; j++) for (let i = 0; i <= count; i++) point(i * step, j * step, 0);
		// A skirt hangs from each edge and hides the gap to a neighbour with other detail.
		for (let k = 0; k <= count; k++) point(k * step, 0, SKIRT);
		for (let k = 0; k <= count; k++) point(k * step, TILE, SKIRT);
		for (let k = 0; k <= count; k++) point(0, k * step, SKIRT);
		for (let k = 0; k <= count; k++) point(TILE, k * step, SKIRT);
		const geometry = new BufferGeometry();
		geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
		geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
		geometry.setIndex(new BufferAttribute(index, 1));
		geometry.computeBoundingSphere();
		geometry.boundingSphere ??= new Sphere();
		return geometry;
	}

	#read(i: number, j: number): number {
		const { across, values } = this.heights;
		const column = Math.min(Math.max(this.column + i, 0), across - 1);
		const row = Math.min(Math.max(this.row + j, 0), across - 1);
		return (values[row * across + column] ?? 0) / 100;
	}
}

function faces(count: number): Uint16Array {
	const index: number[] = [];
	const wide = count + 1;
	const quad = (a: number, b: number, c: number, d: number) => index.push(a, c, b, b, c, d);
	for (let j = 0; j < count; j++) for (let i = 0; i < count; i++) quad(j * wide + i, j * wide + i + 1, (j + 1) * wide + i, (j + 1) * wide + i + 1);
	const skirt = wide * wide;
	for (let k = 0; k < count; k++) {
		quad(skirt + k, skirt + k + 1, k, k + 1);
		quad(count * wide + k, count * wide + k + 1, skirt + wide + k, skirt + wide + k + 1);
		quad(skirt + 2 * wide + k, k * wide, skirt + 2 * wide + k + 1, (k + 1) * wide);
		quad(k * wide + count, skirt + 3 * wide + k, (k + 1) * wide + count, skirt + 3 * wide + k + 1);
	}
	return new Uint16Array(index);
}

/** A small picture of where trees stand, so the ground under them is dark. */
function drawWoods(trees: Float32Array, reach: number): DataTexture {
	const size = 512;
	const cover = new Float32Array(size * size);
	for (let k = 0; k < trees.length; k += TREE_STRIDE) {
		const x = ((trees[k] ?? 0) / reach + 0.5) * size - 0.5;
		const z = ((trees[k + 2] ?? 0) / reach + 0.5) * size - 0.5;
		const [i, j] = [Math.floor(x), Math.floor(z)];
		for (const [di, dj] of [
			[0, 0],
			[1, 0],
			[0, 1],
			[1, 1],
		] as const) {
			if (i + di < 0 || j + dj < 0 || i + di >= size || j + dj >= size) continue;
			const share = Math.abs(1 - di - (x - i)) * Math.abs(1 - dj - (z - j));
			const spot = (j + dj) * size + i + di;
			cover[spot] = (cover[spot] ?? 0) + share * 0.9;
		}
	}
	const texture = new DataTexture(
		Uint8Array.from(cover, (value) => Math.min(value, 1) * 255),
		size,
		size,
		RedFormat,
	);
	texture.minFilter = LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.magFilter = LinearFilter;
	texture.unpackAlignment = 1;
	texture.needsUpdate = true;
	return texture;
}
