import { DirectionalLight, Fog, HemisphereLight, NeutralToneMapping, PCFShadowMap, Scene, WebGLRenderer } from "three";
import type { Land } from "../worker/land.ts";
import { Finish } from "./finish.ts";
import { Ground } from "./ground.ts";
import { makeHighway } from "./highway.ts";
import { uniforms } from "./shared.ts";
import { makeSky } from "./sky.ts";
import { TrafficView } from "./traffic.ts";
import { View } from "./view.ts";
import { makeWater } from "./water.ts";
import { Woods } from "./woods.ts";

const OPENING = { from: [40, 105, 470], to: [420, 40] } as const;

/** The same city at three costs. None of them hides anything. */
const QUALITY = {
	high: { samples: 4, sharp: 1, shadow: 2048, shadowEvery: 1, trees: 1.3 },
	medium: { samples: 2, sharp: 1, shadow: 2048, shadowEvery: 2, trees: 0.8 },
	low: { samples: 0, sharp: 0.85, shadow: 1024, shadowEvery: 4, trees: 0.6 },
} as const;
export type Quality = keyof typeof QUALITY;

/** Milliseconds for one picture, on average, before the quality drops a step. */
const TOO_SLOW = 23;
const FRAMES_JUDGED = 90;
const MOST_JUDGED_MS = 4000;
/** Loading makes the first pictures slow on every computer, so they are not judged. */
const SETTLING_MS = 3000;

export type Picture = {
	/** Takes where the vehicles are now. */
	move(poses: Float32Array): void;
	/** Fixes the quality. Without this the game picks it. */
	setQuality(quality: Quality): void;
	quality(): Quality;
	/** Stops or restarts the drawing. The city carries on either way. */
	rest(resting: boolean): void;
	/** How many vehicles were drawn last. */
	vehicles(): number;
	view: View;
	renderer: WebGLRenderer;
};

/** Draws the land and keeps drawing it. */
export function startPicture(canvas: HTMLCanvasElement, land: Land): Picture {
	const renderer = new WebGLRenderer({ canvas, powerPreference: "high-performance" });
	renderer.toneMapping = NeutralToneMapping;
	renderer.toneMappingExposure = 1.08;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = PCFShadowMap;
	renderer.info.autoReset = false;

	const scene = new Scene();
	scene.fog = new Fog(uniforms.haze.value, 1500, 9500);
	const sun = new DirectionalLight(uniforms.sunlight.value, 3.1);
	sun.castShadow = true;
	sun.shadow.bias = -0.0005;
	const ground = new Ground(land);
	const woods = new Woods(land.trees);
	const traffic = new TrafficView();
	scene.add(
		makeSky(),
		sun,
		sun.target,
		new HemisphereLight(0xcfe3f5, 0xa99b78, 1.5),
		ground.group,
		makeWater(land.near),
		woods.group,
		makeHighway(land.highway, land.near),
		traffic.group,
	);

	const view = new View(canvas, land.near);
	view.look([...OPENING.from], [...OPENING.to]);
	const finish = new Finish(renderer);

	let quality: Quality = "high";
	let settings: (typeof QUALITY)[Quality] = QUALITY.high;
	const fit = () => {
		const sharp = Math.min(devicePixelRatio, 1.5) * settings.sharp;
		renderer.setPixelRatio(sharp);
		renderer.setSize(innerWidth, innerHeight, false);
		finish.resize(Math.round(innerWidth * sharp), Math.round(innerHeight * sharp));
		view.camera.aspect = innerWidth / innerHeight;
		view.camera.updateProjectionMatrix();
	};
	addEventListener("resize", fit);
	const use = (wanted: Quality) => {
		quality = wanted;
		settings = QUALITY[wanted];
		finish.smooth(settings.samples);
		sun.shadow.mapSize.setScalar(settings.shadow);
		sun.shadow.map?.dispose();
		sun.shadow.map = null;
		renderer.shadowMap.autoUpdate = settings.shadowEvery === 1;
		renderer.shadowMap.needsUpdate = true;
		fit();
	};
	use("high");

	/** Shadows follow the view, and move in whole pixels so that their edges do not crawl. */
	const aimSun = () => {
		const { target } = view.controls;
		const reach = Math.min(Math.max(view.camera.position.distanceTo(target) * 0.9, 60), 520);
		const lens = sun.shadow.camera;
		if (Math.abs(lens.right - reach) > reach * 0.05) {
			Object.assign(lens, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: reach * 5 });
			lens.updateProjectionMatrix();
			sun.shadow.normalBias = reach / 900;
		}
		const pixel = ((lens.right * 2) / settings.shadow) * 8;
		sun.target.position.set(Math.round(target.x / pixel) * pixel, 0, Math.round(target.z / pixel) * pixel);
		sun.position
			.copy(uniforms.sunWay.value)
			.multiplyScalar(lens.right * 2.5)
			.add(sun.target.position);
	};

	ground.update(view.camera.position, true);
	let frames = 0;
	let judged = 0;
	let spent = 0;
	let last = 0;
	const began = performance.now();
	let chosen = false;
	// The gap while the tab was hidden says nothing about speed.
	document.addEventListener("visibilitychange", () => {
		last = 0;
	});
	/** Drops the quality when this computer cannot keep up. */
	const judge = (now: number) => {
		const took = last ? now - last : 0;
		last = now;
		if (chosen || quality === "low" || !took || now - began < SETTLING_MS) return;
		spent += took;
		// A very slow computer should not have to wait for many frames.
		if (++judged < FRAMES_JUDGED && spent < MOST_JUDGED_MS) return;
		if (spent / judged > TOO_SLOW) use(quality === "high" ? "medium" : "low");
		judged = 0;
		spent = 0;
	};
	const draw = (now: number) => {
		renderer.info.reset();
		judge(now);
		if (settings.shadowEvery > 1 && frames++ % settings.shadowEvery === 0) renderer.shadowMap.needsUpdate = true;
		uniforms.time.value = now / 1000;
		view.update();
		ground.update(view.camera.position);
		woods.update(view.camera.position, settings.trees);
		traffic.update(performance.now());
		aimSun();
		finish.render(scene, view.camera);
	};
	renderer.setAnimationLoop(draw);
	return {
		move: (poses) => traffic.receive(poses, performance.now()),
		setQuality(wanted) {
			chosen = true;
			use(wanted);
		},
		quality: () => quality,
		rest: (resting) => renderer.setAnimationLoop(resting ? null : draw),
		vehicles: () => traffic.count(),
		view,
		renderer,
	};
}
