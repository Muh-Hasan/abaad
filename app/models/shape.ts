import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Euler, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Quaternion, Vector3 } from "three";

/** One slice of a rounded body: [along, bottom, top, half width]. */
type Slice = [number, number, number, number];

const colour = new Color();
const point = new Vector3();
const turn = new Matrix4();
const place = new Matrix4();

/** Collects small shapes into one geometry, so that a whole model is one drawing job. x is forward, y is up. */
export class Shape {
	readonly #positions: number[] = [];
	readonly #normals: number[] = [];
	readonly #colours: number[] = [];
	readonly #tinted: number[] = [];

	/** Tinted parts take the colour of each copy. The rest keep their own. */
	add(geometry: BufferGeometry, matrix: Matrix4, hex: number, tinted = false): this {
		const flat = geometry.index ? geometry.toNonIndexed() : geometry;
		const position = flat.getAttribute("position");
		const normal = flat.getAttribute("normal");
		turn.copy(matrix).invert().transpose();
		colour.set(hex);
		for (let i = 0; i < position.count; i++) {
			point.fromBufferAttribute(position, i).applyMatrix4(matrix);
			this.#positions.push(point.x, point.y, point.z);
			point.fromBufferAttribute(normal, i).transformDirection(turn);
			this.#normals.push(point.x, point.y, point.z);
			this.#colours.push(colour.r, colour.g, colour.b);
			this.#tinted.push(tinted ? 1 : 0);
		}
		if (flat !== geometry) flat.dispose();
		return this;
	}

	box(x: number, y: number, z: number, long: number, high: number, wide: number, hex: number, tinted = false, lean = 0): this {
		return this.#part(new BoxGeometry(long, high, wide), x, y, z, hex, tinted, 0, lean);
	}

	/** A wheel or a drum lying across the vehicle. */
	wheel(x: number, z: number, radius: number, wide: number): this {
		this.#part(new CylinderGeometry(radius, radius, wide, 14), x, radius, z, 0x25211f, false, Math.PI / 2);
		return this.#part(new CylinderGeometry(radius * 0.58, radius * 0.58, wide + 0.03, 10), x, radius, z, 0xc9c4b6, false, Math.PI / 2);
	}

	drum(x: number, y: number, z: number, bottom: number, top: number, high: number, hex: number, sides = 8): this {
		return this.#part(new CylinderGeometry(top, bottom, high, sides), x, y + high / 2, z, hex, false);
	}

	ball(x: number, y: number, z: number, radius: number, hex: number, detail = 1, squash = 1, tinted = false, rough = 0): this {
		const ball = new IcosahedronGeometry(radius, detail);
		// The library gives flat faces. A ball should look round.
		const position = ball.getAttribute("position");
		const normal = ball.getAttribute("normal");
		for (let i = 0; i < position.count; i++) {
			point.fromBufferAttribute(position, i).normalize();
			normal.setXYZ(i, point.x, point.y, point.z);
			// The same corner must move the same way in every face that uses it.
			const lump = Math.sin(point.x * 7.1 + x * 3) + Math.sin(point.y * 8.3 + y * 5) + Math.sin(point.z * 7.7 + z * 4);
			point.multiplyScalar(radius * (1 + (lump / 3) * rough));
			position.setXYZ(i, point.x, point.y, point.z);
		}
		ball.scale(1, squash, 1);
		return this.#part(ball, x, y, z, hex, tinted);
	}

	/** A rounded body through the slices. A higher `square` makes sharper corners. */
	body(slices: Slice[], square: number, hex: number, tinted = false, narrows = 0): this {
		const around = 16;
		const corners: number[] = [];
		const faces: number[] = [];
		for (const [x, bottom, top, half] of slices) {
			for (let i = 0; i < around; i++) {
				const angle = ((i + 0.5) / around) * Math.PI * 2;
				const round = (value: number) => Math.sign(value) * Math.abs(value) ** (2 / square);
				const up = (round(Math.sin(angle)) + 1) / 2;
				corners.push(x, bottom + (top - bottom) * up, round(Math.cos(angle)) * half * (1 - narrows * up));
			}
		}
		for (let slice = 0; slice < slices.length - 1; slice++) {
			for (let i = 0; i < around; i++) {
				const a = slice * around + i;
				const b = slice * around + ((i + 1) % around);
				faces.push(a, a + around, b, b, a + around, b + around);
			}
		}
		const side = new BufferGeometry();
		side.setAttribute("position", new Float32BufferAttribute(corners, 3));
		side.setIndex(faces);
		side.computeVertexNormals();
		this.add(side, place.identity(), hex, tinted);
		side.dispose();
		for (const end of [0, slices.length - 1]) {
			const slice = slices[end];
			if (!slice) continue;
			const [x, bottom, top] = slice;
			const cap: number[] = [];
			const normals: number[] = [];
			const way = end === 0 ? -1 : 1;
			for (let i = 0; i < around; i++) {
				const at = (k: number) => corners.slice((end * around + (k % around)) * 3, (end * around + (k % around)) * 3 + 3);
				const [first, second] = way < 0 ? [at(i), at(i + 1)] : [at(i + 1), at(i)];
				cap.push(x, (bottom + top) / 2, 0, ...first, ...second);
				normals.push(way, 0, 0, way, 0, 0, way, 0, 0);
			}
			const lid = new BufferGeometry();
			lid.setAttribute("position", new Float32BufferAttribute(cap, 3));
			lid.setAttribute("normal", new Float32BufferAttribute(normals, 3));
			this.add(lid, place.identity(), hex, tinted);
			lid.dispose();
		}
		return this;
	}

	build(): BufferGeometry {
		const geometry = new BufferGeometry();
		geometry.setAttribute("position", new Float32BufferAttribute(this.#positions, 3));
		geometry.setAttribute("normal", new Float32BufferAttribute(this.#normals, 3));
		geometry.setAttribute("color", new Float32BufferAttribute(this.#colours, 3));
		geometry.setAttribute("tinted", new Float32BufferAttribute(this.#tinted, 1));
		return geometry;
	}

	#part(geometry: BufferGeometry, x: number, y: number, z: number, hex: number, tinted: boolean, roll = 0, lean = 0): this {
		const rotation = new Quaternion().setFromEuler(new Euler(roll, 0, lean));
		this.add(geometry, place.compose(new Vector3(x, y, z), rotation, new Vector3(1, 1, 1)), hex, tinted);
		geometry.dispose();
		return this;
	}
}
