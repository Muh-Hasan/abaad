import { Color, DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from "three";
import { makeFarTree, makeTrees } from "../models/trees.ts";
import { TREE_STRIDE } from "../worker/land.ts";
import { drawn, TINT } from "./shared.ts";

/** Metres along one side of a patch of trees. */
const PATCH = 200;
/** Patches nearer than this show whole trees. */
const WHOLE_UNTIL = 380;

const SWAY = `${TINT.vertex}
	vec3 root=toWorld[3].xyz;float high=max(position.y,0.)*.012;
	transformed.x+=sin(time*1.1+root.x*.05+position.y*.3)*high+sin(time*2.7+root.z*.4+position.x)*high*.35;
	transformed.z+=cos(time*.9+root.z*.06)*high*.6;`;
/** Pale tops and dark undersides, broken into small strokes. */
const LEAVES = `float leaf=vn(at.xz*2.3+at.y*1.7)*.4+vn(at.zy*5.1+at.x)*.35+vn(at.xy*9.+at.z*7.)*.25;
	diffuseColor.rgb*=.66+.62*smoothstep(.36,.64,leaf);`;

type Patch = { x: number; z: number; whole: InstancedMesh[]; plain: InstancedMesh };

/** Every tree on the map: whole ones nearby, plain ones further off. */
export class Woods {
	readonly group = new Group();
	readonly #patches: Patch[] = [];

	constructor(trees: Float32Array) {
		const models = makeTrees();
		const farTree = makeFarTree();
		const near = drawn(new MeshLambertMaterial({ vertexColors: true }), { ...TINT, vertex: SWAY, colour: LEAVES, ink: 0.3 });
		const far = drawn(new MeshLambertMaterial({ vertexColors: true }), { ...TINT, colour: LEAVES, ink: 0.3 });
		const sorted = new Map<string, number[]>();
		for (let k = 0; k < trees.length; k += TREE_STRIDE) {
			const key = `${Math.floor((trees[k] ?? 0) / PATCH)},${Math.floor((trees[k + 2] ?? 0) / PATCH)}`;
			const list = sorted.get(key);
			if (list) list.push(k);
			else sorted.set(key, [k]);
		}
		const matrix = new Matrix4();
		const position = new Vector3();
		const size = new Vector3();
		const turn = new Quaternion();
		const up = new Vector3(0, 1, 0);
		const colour = new Color();
		for (const [key, list] of sorted) {
			const [column = 0, row = 0] = key.split(",").map(Number);
			const plain = new InstancedMesh(farTree, far, list.length);
			const byKind = models.map((_, kind) => list.filter((k) => trees[k + 3] === kind));
			const whole = byKind.map((some, kind) => {
				const model = models[kind];
				if (!model) throw new Error(`there is no model for tree kind ${kind}`);
				const mesh = new InstancedMesh(model.near, near, some.length);
				mesh.castShadow = true;
				mesh.receiveShadow = true;
				mesh.visible = false;
				return mesh;
			});
			let placed = 0;
			for (const [kind, some] of byKind.entries()) {
				const model = models[kind];
				if (!model) continue;
				for (const [i, k] of some.entries()) {
					const [x = 0, y = 0, z = 0, , big = 1] = trees.subarray(k, k + TREE_STRIDE);
					const chance = Math.abs(Math.sin(x * 12.9 + z * 78.2));
					turn.setFromAxisAngle(up, chance * 50);
					colour.set(model.greens[Math.floor(chance * 997) % model.greens.length] ?? 0x6f8a3c).multiplyScalar(0.88 + chance * 0.24);
					whole[kind]?.setMatrixAt(i, matrix.compose(position.set(x, y, z), turn, size.setScalar(big)));
					whole[kind]?.setColorAt(i, colour);
					const [wide, high, middle] = model.far;
					plain.setMatrixAt(placed, matrix.compose(position.set(x, y + middle * big, z), turn, size.set(wide * big, high * big, wide * big)));
					plain.setColorAt(placed++, colour);
				}
			}
			for (const mesh of [plain, ...whole]) {
				if (mesh.count) mesh.computeBoundingSphere();
				this.group.add(mesh);
			}
			this.#patches.push({ x: (column + 0.5) * PATCH, z: (row + 0.5) * PATCH, whole, plain });
		}
	}

	/** `reach` changes how far whole trees go: 1 is the usual distance. */
	update(eye: Vector3, reach: number) {
		for (const patch of this.#patches) {
			const isNear = Math.hypot(eye.x - patch.x, eye.y, eye.z - patch.z) < WHOLE_UNTIL * reach * (patch.plain.visible ? 1 : 1.08);
			if (isNear !== patch.plain.visible) continue;
			patch.plain.visible = !isNear;
			for (const mesh of patch.whole) mesh.visible = isNear && mesh.count > 0;
		}
	}
}

export const moving = (mesh: InstancedMesh) => {
	mesh.instanceMatrix.setUsage(DynamicDrawUsage);
	mesh.frustumCulled = false;
	return mesh;
};
