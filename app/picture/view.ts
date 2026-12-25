import { MOUSE, PerspectiveCamera, Vector3 } from "three";
import { MapControls } from "three/addons/controls/MapControls.js";
import { type Heights, heightAt } from "../worker/land.ts";

const CLOSEST = 14;
const FURTHEST = 2400;
/** Metres kept between the camera and the ground. */
const CLEARANCE = 4;

/** The camera. It stays over the map and out of the ground. */
export class View {
	readonly camera = new PerspectiveCamera(38, 1, 2, 16000);
	readonly controls: MapControls;
	readonly #edge: number;
	readonly #fix = new Vector3();

	constructor(
		canvas: HTMLCanvasElement,
		readonly ground: Heights,
	) {
		this.#edge = ((ground.across - 1) / 2) * ground.cell - 60;
		this.controls = new MapControls(this.camera, canvas);
		Object.assign(this.controls, {
			enableDamping: true,
			dampingFactor: 0.09,
			zoomToCursor: true,
			minDistance: CLOSEST,
			maxDistance: FURTHEST,
			maxPolarAngle: 1.5,
		});
		this.controls.mouseButtons = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.ROTATE, RIGHT: MOUSE.ROTATE };
	}

	look(from: [number, number, number], to: [number, number]) {
		this.camera.position.set(...from);
		this.controls.target.set(to[0], this.#floor(to[0], to[1]), to[1]);
		this.controls.update();
	}

	update() {
		this.controls.update();
		const { target } = this.controls;
		const { position } = this.camera;
		this.#fix.set(
			Math.min(Math.max(target.x, -this.#edge), this.#edge) - target.x,
			(this.#floor(target.x, target.z) - target.y) * 0.12,
			Math.min(Math.max(target.z, -this.#edge), this.#edge) - target.z,
		);
		target.add(this.#fix);
		position.add(this.#fix);
		position.y = Math.max(position.y, this.#floor(position.x, position.z) + CLEARANCE);
	}

	#floor(x: number, z: number) {
		return Math.max(heightAt(this.ground, x, z), 0);
	}
}
