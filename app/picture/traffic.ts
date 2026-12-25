import { Color, Group, InstancedMesh, Matrix4, MeshLambertMaterial, Vector3 } from "three";
import vehicles from "../../data/vehicles.json";
import { makeVehicle } from "../models/vehicles.ts";
import { VEHICLE_STRIDE } from "../worker/land.ts";
import { drawn, TINT } from "./shared.ts";
import { moving } from "./woods.ts";

const MOST_OF_A_KIND = 512;

/** Draws the vehicles where the city says they are, gliding between its steps. */
export class TrafficView {
	readonly group = new Group();
	readonly #kinds: { mesh: InstancedMesh; tints: Color[] }[];
	#before: Float32Array = new Float32Array();
	#now: Float32Array = new Float32Array();
	readonly #places = new Map<number, number>();
	#arrived = 0;
	#between = 100;

	constructor() {
		const material = drawn(new MeshLambertMaterial({ vertexColors: true }), TINT);
		this.#kinds = vehicles.map(({ name }) => {
			const model = makeVehicle(name);
			const mesh = moving(new InstancedMesh(model.geometry, material, MOST_OF_A_KIND));
			mesh.castShadow = true;
			mesh.receiveShadow = true;
			mesh.count = 0;
			this.group.add(mesh);
			return { mesh, tints: model.tints.map((hex) => new Color(hex)) };
		});
	}

	count(): number {
		return this.#kinds.reduce((sum, { mesh }) => sum + mesh.count, 0);
	}

	receive(poses: Float32Array, at: number) {
		if (this.#arrived) this.#between += (Math.min(at - this.#arrived, 200) - this.#between) * 0.2;
		this.#arrived = at;
		this.#before = this.#now;
		this.#now = poses;
		this.#places.clear();
		for (let k = 0; k < this.#before.length; k += VEHICLE_STRIDE) this.#places.set(this.#before[k] ?? 0, k);
	}

	update(at: number) {
		const part = Math.min((at - this.#arrived) / this.#between, 1);
		const now = this.#now;
		for (const { mesh } of this.#kinds) mesh.count = 0;
		for (let k = 0; k < now.length; k += VEHICLE_STRIDE) {
			const kind = this.#kinds[now[k + 1] ?? 0];
			if (!kind || kind.mesh.count >= MOST_OF_A_KIND) continue;
			const old = this.#places.get(now[k] ?? 0);
			const read = (i: number) => {
				const value = now[k + i] ?? 0;
				const from = old === undefined ? value : (this.#before[old + i] ?? value);
				return from + (value - from) * part;
			};
			ahead.set(read(6), read(7), read(8)).normalize();
			side.crossVectors(ahead, sky).normalize();
			matrix.makeBasis(ahead, above.crossVectors(side, ahead), side).setPosition(read(3), read(4) + 0.02, read(5));
			const i = kind.mesh.count++;
			kind.mesh.setMatrixAt(i, matrix);
			kind.mesh.setColorAt(i, kind.tints[(now[k + 2] ?? 0) % kind.tints.length] ?? white);
		}
		for (const { mesh } of this.#kinds) {
			mesh.instanceMatrix.needsUpdate = true;
			if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		}
	}
}

const ahead = new Vector3();
const side = new Vector3();
const above = new Vector3();
const sky = new Vector3(0, 1, 0);
const matrix = new Matrix4();
const white = new Color(0xffffff);
