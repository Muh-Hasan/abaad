import type { BufferGeometry } from "three";
import { Shape } from "./shape.ts";

const GLASS = 0x2f4d5a;
const DARK = 0x2b2725;
const CHROME = 0xd8d4c8;
const LAMP = 0xfff3d2;
const TAIL = 0xb3261a;
const YELLOW = 0xf5c332;
const TEAL = 0x1b8a86;
const CREAM = 0xf7ead0;
const ORANGE = 0xe2572b;
const SKIN = 0x9a6844;

const SIDES = [-1, 1] as const;

/** White paint takes the colour of each copy. */
const PAINT = 0xffffff;

function car() {
	const shape = new Shape();
	shape.body(
		[
			[-2.12, 0.42, 0.72, 0.62],
			[-2.02, 0.32, 0.88, 0.78],
			[-1.2, 0.24, 0.95, 0.86],
			[0.5, 0.22, 0.94, 0.86],
			[1.4, 0.26, 0.86, 0.82],
			[1.95, 0.3, 0.75, 0.72],
			[2.14, 0.4, 0.62, 0.56],
		],
		4.5,
		PAINT,
		true,
	);
	shape.body(
		[
			[-1.8, 0.86, 0.95, 0.67],
			[-1.35, 0.86, 1.28, 0.72],
			[-0.9, 0.86, 1.42, 0.74],
			[-0.1, 0.86, 1.42, 0.74],
			[0.4, 0.86, 1.18, 0.75],
			[0.8, 0.86, 0.93, 0.73],
		],
		5,
		GLASS,
		false,
		0.2,
	);
	shape.body(
		[
			[-1.2, 1.36, 1.42, 0.52],
			[-0.9, 1.38, 1.48, 0.6],
			[-0.15, 1.38, 1.48, 0.59],
			[0.02, 1.34, 1.42, 0.52],
		],
		5,
		PAINT,
		true,
	);
	for (const side of SIDES) {
		shape.box(-0.5, 1.13, side * 0.7, 0.07, 0.5, 0.06, PAINT, true);
		shape.box(2.06, 0.62, side * 0.5, 0.14, 0.13, 0.26, LAMP).box(-2.08, 0.72, side * 0.56, 0.1, 0.13, 0.24, TAIL);
		shape.wheel(1.3, side * 0.76, 0.31, 0.2).wheel(-1.3, side * 0.76, 0.31, 0.2);
	}
	return shape.box(2.1, 0.4, 0, 0.1, 0.12, 1.2, DARK).box(-2.1, 0.42, 0, 0.1, 0.12, 1.2, DARK);
}

function rider(shape: Shape, x: number, seat: number) {
	shape.body(
		[
			[x - 0.15, seat + 0.05, seat + 0.5, 0.12],
			[x - 0.08, seat, seat + 0.6, 0.2],
			[x + 0.1, seat, seat + 0.58, 0.19],
			[x + 0.16, seat + 0.08, seat + 0.45, 0.11],
		],
		3,
		PAINT,
		true,
	);
	for (const side of SIDES) {
		shape.box(x + 0.16, seat - 0.02, side * 0.17, 0.46, 0.15, 0.13, 0x3a3f4a);
		shape.box(x + 0.34, seat - 0.24, side * 0.17, 0.13, 0.4, 0.12, 0x3a3f4a);
		shape.box(x + 0.26, seat + 0.42, side * 0.24, 0.42, 0.09, 0.09, PAINT, true, -0.25);
	}
	return shape.ball(x + 0.06, seat + 0.76, 0, 0.13, SKIN).ball(x + 0.03, seat + 0.82, 0, 0.155, 0xe9e2d2);
}

function motorbike() {
	const shape = new Shape().wheel(-0.62, 0, 0.3, 0.09).wheel(0.66, 0, 0.3, 0.09);
	shape.body(
		[
			[-0.02, 0.6, 0.76, 0.08],
			[0.14, 0.56, 0.86, 0.15],
			[0.36, 0.6, 0.86, 0.12],
		],
		3,
		0xb3261a,
	);
	shape.box(-0.36, 0.74, 0, 0.72, 0.1, 0.24, DARK).box(0.02, 0.42, 0, 0.42, 0.3, 0.2, 0x6d6a64);
	shape.box(0.54, 0.66, 0, 0.07, 0.72, 0.1, CHROME, false, 0.35).box(0.42, 1, 0, 0.06, 0.05, 0.66, DARK).box(0.56, 0.84, 0, 0.1, 0.16, 0.16, LAMP);
	return rider(shape, -0.24, 0.8);
}

function rickshaw() {
	const shape = new Shape();
	shape.body(
		[
			[-1.36, 0.36, 0.76, 0.54],
			[-1.28, 0.28, 0.88, 0.64],
			[-0.1, 0.26, 0.86, 0.66],
			[0.1, 0.26, 0.44, 0.65],
			[0.5, 0.26, 0.42, 0.6],
			[0.8, 0.28, 0.92, 0.54],
			[1.12, 0.32, 0.96, 0.4],
			[1.3, 0.48, 0.82, 0.22],
		],
		5,
		PAINT,
		true,
	);
	shape.body(
		[
			[-1.32, 0.84, 1.45, 0.6],
			[-1.2, 0.84, 1.66, 0.64],
			[-0.75, 0.84, 1.72, 0.65],
			[-0.72, 1.56, 1.72, 0.65],
			[0.5, 1.58, 1.72, 0.64],
			[0.72, 1.52, 1.6, 0.6],
		],
		7,
		0x2a2622,
	);
	shape.box(0.76, 1.24, 0, 0.05, 0.62, 1, GLASS, false, 0.18).box(-0.5, 0.92, 0, 0.5, 0.16, 1.05, 0x7c2f26);
	for (const side of SIDES) {
		shape.box(0.7, 1.24, side * 0.54, 0.06, 0.7, 0.06, YELLOW, false, 0.18).box(-0.62, 0.62, side * 0.66, 0.9, 0.16, 0.03, YELLOW);
		shape.wheel(-0.86, side * 0.56, 0.22, 0.12).box(-1.36, 0.6, side * 0.42, 0.06, 0.12, 0.14, TAIL);
		for (let i = 0; i < 7; i++) shape.box(-0.6 + i * 0.18, 1.55, side * 0.66, 0.09, 0.1, 0.03, i % 2 ? CREAM : ORANGE);
	}
	return rider(shape.wheel(0.98, 0, 0.22, 0.12).box(1.3, 0.7, 0, 0.08, 0.16, 0.16, LAMP), 0.2, 0.62);
}

function van() {
	const shape = new Shape();
	shape.body(
		[
			[-1.98, 0.42, 1.6, 0.68],
			[-1.88, 0.34, 1.84, 0.76],
			[0.9, 0.34, 1.86, 0.77],
			[1.2, 0.34, 1.76, 0.77],
			[1.6, 0.34, 1.34, 0.76],
			[1.88, 0.36, 1.02, 0.74],
			[1.98, 0.44, 0.84, 0.66],
		],
		6,
		PAINT,
		true,
	);
	shape.box(1.4, 1.36, 0, 0.06, 0.68, 1.26, GLASS, false, 0.66).box(-1.95, 1.34, 0, 0.05, 0.44, 1.1, GLASS);
	for (const side of SIDES) {
		for (let i = 0; i < 3; i++) shape.box(-1.28 + i * 0.86, 1.34, side * 0.765, 0.74, 0.44, 0.03, GLASS);
		shape.box(-0.4, 0.86, side * 0.775, 2.7, 0.12, 0.02, ORANGE);
		shape.wheel(1.2, side * 0.68, 0.29, 0.18).wheel(-1.2, side * 0.68, 0.29, 0.18);
		shape.box(1.95, 0.72, side * 0.5, 0.08, 0.16, 0.22, LAMP).box(-1.97, 0.84, side * 0.6, 0.06, 0.28, 0.12, TAIL);
	}
	for (let i = 0; i < 4; i++) shape.box(-1.1 + i * 0.5, 1.98, i % 2 ? 0.2 : -0.16, 0.44, 0.26, 0.6, [0x8a5a34, 0x2f6f9f, 0xc9a064, 0x4f8a5b][i] ?? DARK);
	return shape;
}

/** The painted bus is the brightest thing on the road. */
function bus() {
	const shape = new Shape();
	shape.body(
		[
			[-4.6, 0.55, 2.7, 1.04],
			[-4.45, 0.45, 2.92, 1.17],
			[3.9, 0.45, 2.92, 1.17],
			[4.35, 0.45, 2.78, 1.14],
			[4.6, 0.55, 2.5, 1.04],
		],
		11,
		PAINT,
		true,
	);
	const bright = [YELLOW, TEAL, CREAM, ORANGE];
	for (const side of SIDES) {
		shape.box(-0.2, 1.42, side * 1.18, 8.1, 0.09, 0.03, YELLOW).box(-0.2, 0.68, side * 1.18, 8.1, 0.09, 0.03, YELLOW);
		for (let i = 0; i < 7; i++) shape.box(-3.6 + i * 1.12, 1.94, side * 1.175, 0.94, 0.72, 0.04, GLASS);
		for (let i = 0; i < 14; i++) {
			shape.box(-3.95 + i * 0.58, 1.05, side * 1.185, 0.4, 0.4, 0.03, bright[i % 4] ?? YELLOW, false, Math.PI / 4);
			shape.box(-3.95 + i * 0.58, 1.05, side * 1.2, 0.18, 0.18, 0.03, bright[(i + 2) % 4] ?? TEAL, false, Math.PI / 4);
		}
		for (let i = 0; i < 20; i++) shape.box(-3.95 + i * 0.4, 2.56, side * 1.19, 0.2, 0.14, 0.04, bright[i % 4] ?? YELLOW);
		shape.wheel(2.9, side * 1, 0.46, 0.3).wheel(-2.7, side * 1, 0.46, 0.3);
		shape.box(4.55, 0.95, side * 0.78, 0.1, 0.24, 0.3, LAMP).box(-4.58, 1.05, side * 0.8, 0.06, 0.34, 0.2, TAIL);
	}
	shape.box(4.5, 1.86, 0, 0.12, 0.92, 1.9, GLASS, false, 0.12).box(4.32, 3.02, 0, 0.2, 0.44, 1.9, YELLOW);
	for (let i = 0; i < 5; i++) shape.box(4.44, 3.02, -0.72 + i * 0.36, 0.05, 0.24, 0.24, bright[(i + 1) % 4] ?? TEAL);
	for (let i = 0; i < 6; i++) shape.box(-3 + i * 1.05, 3.08, i % 2 ? 0.3 : -0.3, 0.8, 0.34, 0.9, [0x8a5a34, 0x2f6f9f, 0xc9a064][i % 3] ?? DARK);
	return shape.box(-0.4, 2.95, 0, 7.2, 0.06, 2, CHROME);
}

function lorry() {
	const shape = new Shape().box(-0.6, 0.72, 0, 6.2, 0.2, 0.9, DARK);
	shape.body(
		[
			[1.7, 0.5, 2.4, 1.02],
			[1.82, 0.46, 2.55, 1.1],
			[3.3, 0.46, 2.55, 1.1],
			[3.6, 0.48, 1.7, 1.08],
			[3.78, 0.55, 1.4, 1],
		],
		7,
		PAINT,
		true,
	);
	shape.box(3.48, 2.06, 0, 0.08, 0.8, 1.8, GLASS, false, 0.34);
	// The painted crown over the cab.
	shape.box(2.6, 2.92, 0, 2, 0.7, 2.2, TEAL).box(3.62, 2.95, 0, 0.06, 0.5, 1.9, YELLOW);
	for (let i = 0; i < 5; i++) shape.box(3.66, 2.95, -0.72 + i * 0.36, 0.05, 0.26, 0.26, [ORANGE, CREAM, TEAL][i % 3] ?? CREAM, false, Math.PI / 4);
	shape.box(-1.1, 0.95, 0, 5.4, 0.18, 2.3, 0x8a5a34);
	const boards = [ORANGE, YELLOW, TEAL, CREAM, 0x2d4fa0];
	for (const side of SIDES) {
		for (let i = 0; i < 9; i++) shape.box(-3.5 + i * 0.6, 1.62, side * 1.13, 0.56, 1.2, 0.08, boards[i % 5] ?? CREAM);
		shape.box(-1.1, 2.26, side * 1.14, 5.4, 0.1, 0.12, YELLOW).box(2.6, 1.98, side * 1.09, 0.9, 0.62, 0.04, GLASS);
		for (const x of [2.7, -1.9, -2.9]) shape.wheel(x, side * 0.95, 0.46, 0.32);
		shape.box(3.74, 0.95, side * 0.75, 0.08, 0.22, 0.28, LAMP).box(-3.82, 0.95, side * 0.95, 0.06, 0.2, 0.24, TAIL);
	}
	shape.box(-3.78, 1.62, 0, 0.08, 1.2, 2.3, boards[0] ?? ORANGE);
	return shape.body(
		[
			[-3.7, 1.8, 2.5, 0.95],
			[-3, 1.8, 3, 1.08],
			[-0.2, 1.8, 3, 1.08],
			[1.2, 1.8, 2.6, 1],
		],
		4,
		0xc9bda0,
	);
}

const MAKERS: Record<string, { make: () => Shape; tints: number[] }> = {
	car: { make: car, tints: [0xf2efe8, 0xf2efe8, 0xc9ccca, 0x9aa0a2, 0x8e2a22, 0x2f4f6f, 0x3a4244, 0xd9c9a0, 0x4f6f5a] },
	motorbike: { make: motorbike, tints: [0xe8e2d4, 0x9ab0b8, 0xb7a58a, 0x5f7f9a, 0xb8553f] },
	rickshaw: { make: rickshaw, tints: [0x2f8f4a, 0x1f6f9a, 0xc2341d, 0xe0a52a] },
	van: { make: van, tints: [0xf0ede4, 0x3d6f8a, 0xa8392b, 0xe8d9a8] },
	bus: { make: bus, tints: [0xb3261a, 0x1f5f8f, 0x2f7f4f, 0xd07a1f] },
	lorry: { make: lorry, tints: [0xc2341d, 0x2f6f9f, 0xd98a1f, 0x3f7f4f] },
};

export function makeVehicle(name: string): { geometry: BufferGeometry; tints: number[] } {
	const maker = MAKERS[name];
	if (!maker) throw new Error(`there is no model for the vehicle "${name}" in data/vehicles.json`);
	return { geometry: maker.make().build(), tints: maker.tints };
}
