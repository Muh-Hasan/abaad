import { Color, Fog, GridHelper, HemisphereLight, Mesh, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Scene, WebGLRenderer } from "three";
import { MapControls } from "three/addons/controls/MapControls.js";
import world from "../../data/world.json";

const HAZE = new Color(0xe6dcc8);
const DUST = new Color(0xcdb58c);
const AREA_EDGE = new Color(0xa88f66);

/** Draws the empty map and keeps drawing it. */
export function startPicture(canvas: HTMLCanvasElement) {
	const size = world.map.areaMetres * world.map.areasAcross;
	const renderer = new WebGLRenderer({ canvas, antialias: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

	const scene = new Scene();
	scene.background = HAZE;
	scene.fog = new Fog(HAZE, size / 2, size * 1.6);
	scene.add(new HemisphereLight(0xffffff, DUST, 3));

	const ground = new Mesh(new PlaneGeometry(size, size), new MeshLambertMaterial({ color: DUST }));
	ground.rotation.x = -Math.PI / 2;
	const edges = new GridHelper(size, world.map.areasAcross, AREA_EDGE, AREA_EDGE);
	edges.position.y = 1;
	scene.add(ground, edges);

	const camera = new PerspectiveCamera(45, 1, 1, size * 3);
	camera.position.set(0, size * 0.3, size * 0.45);
	const controls = new MapControls(camera, canvas);
	controls.enableDamping = true;
	controls.minDistance = 12;
	controls.maxDistance = size;
	controls.maxPolarAngle = Math.PI * 0.47;

	const fit = () => {
		renderer.setSize(innerWidth, innerHeight, false);
		camera.aspect = innerWidth / innerHeight;
		camera.updateProjectionMatrix();
	};
	addEventListener("resize", fit);
	fit();

	renderer.setAnimationLoop(() => {
		controls.update();
		renderer.render(scene, camera);
	});
}
