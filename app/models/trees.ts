import { type BufferGeometry, Matrix4, PlaneGeometry } from "three";
import { Shape } from "./shape.ts";

const BARK = 0x7a5f45;

/** Leaves are white, so each copy brings its own green. */
const LEAF = 0xffffff;

/** Always the same spread of clumps, so a tree never changes when the page reloads. */
const spread = (i: number, k: number) => {
	const value = Math.sin(i * 127.1 + k * 311.7) * 43758.5;
	return value - Math.floor(value);
};

function shade() {
	const shape = new Shape().drum(0, -0.3, 0, 0.4, 0.24, 4.2, BARK, 7);
	for (const side of [-1, 1]) shape.box(side * 0.75, 3.35, side * 0.3, 1.9, 0.17, 0.17, BARK, false, side * 0.75);
	for (let i = 0; i < 13; i++) {
		const angle = i * 2.4;
		const out = Math.sqrt(i / 13) * 2.7;
		const high = 5.7 - out * 0.52 + spread(i, 2) * 0.9;
		shape.ball(Math.cos(angle) * out, high, Math.sin(angle) * out, 1 + spread(i, 3) * 0.55, LEAF, 1, 0.82, true, 0.2);
	}
	return shape;
}

function tall() {
	const shape = new Shape().drum(0, -0.3, 0, 0.28, 0.14, 5.4, BARK, 6);
	for (let i = 0; i < 9; i++) {
		const angle = i * 2.4;
		const out = 0.3 + spread(i, 4) * 0.55;
		shape.ball(Math.cos(angle) * out, 2.9 + i * 0.72, Math.sin(angle) * out, 1.3 - Math.abs(i - 2.5) * 0.13, LEAF, 1, 1.15, true, 0.2);
	}
	return shape;
}

function palm() {
	const shape = new Shape();
	for (let i = 0; i < 5; i++) shape.drum(0.05 * i * i, i * 1.45 - 0.3, 0, 0.24 - i * 0.02, 0.22 - i * 0.02, 1.52, i % 2 ? 0x8f7455 : 0x9c8262, 7);
	const frond = new PlaneGeometry(3.1, 0.85, 6, 2).rotateX(-Math.PI / 2).translate(1.55, 0, 0);
	const position = frond.getAttribute("position");
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const z = position.getZ(i) * Math.sin(Math.min(1, x / 3.1 + 0.12) * Math.PI * 0.92 + 0.12);
		position.setXYZ(i, x, 0.5 * x - 0.3 * x * x - Math.abs(z) * 0.5, z);
	}
	frond.computeVertexNormals();
	for (let i = 0; i < 11; i++) {
		const lift = i % 2 ? 0.35 : -0.05;
		const matrix = new Matrix4()
			.makeTranslation(0.85, 6.95, 0)
			.multiply(new Matrix4().makeRotationY(i * 0.571))
			.multiply(new Matrix4().makeRotationZ(lift));
		shape.add(frond, matrix, LEAF, true);
	}
	frond.dispose();
	return shape.ball(0.85, 6.75, 0, 0.3, 0xa8803f, 0);
}

function shrub() {
	const shape = new Shape();
	for (let i = 0; i < 4; i++) {
		shape.ball(Math.cos(i * 1.7) * 0.6, 0.55 + spread(i, 6) * 0.3, Math.sin(i * 1.7) * 0.6, 0.7 + spread(i, 5) * 0.3, LEAF, 1, 0.85, true, 0.22);
	}
	return shape;
}

export type TreeModel = {
	near: BufferGeometry;
	greens: number[];
	/** The size of the plain shape that stands in for it far away: half width, height and middle. */
	far: [number, number, number];
};

/** In the order the city numbers them: shade, tall, palm, shrub. */
export function makeTrees(): TreeModel[] {
	return [
		{ near: shade().build(), greens: [0x64804a, 0x567443, 0x748c50, 0x4e6b40], far: [3.3, 2, 4.9] },
		{ near: tall().build(), greens: [0x48693f, 0x547446, 0x3f5e39], far: [1.5, 3.6, 5.6] },
		{ near: palm().build(), greens: [0x74914c, 0x809a54, 0x658347], far: [2.5, 0.9, 7] },
		{ near: shrub().build(), greens: [0x728a52, 0x83945a, 0x5f7a48], far: [1.2, 0.9, 0.6] },
	];
}

/** Very few faces, for thousands of trees at once. The trunk is long enough for a palm; the ground hides the rest. */
export const makeFarTree = () => new Shape().drum(0, -8.5, 0, 0.09, 0.07, 8, BARK, 3).ball(0, 0, 0, 1, LEAF, 0, 1, true).build();
