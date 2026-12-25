/** Heights in centimetres above the water, in rows from north to south. */
export type Heights = { cell: number; across: number; values: Int16Array };

/** Everything about the land that the picture needs, sent once at the start. */
export type Land = {
	near: Heights;
	far: Heights;
	/** x, y, z, and 1 on a bridge. */
	highway: Float32Array;
	/** x, y, z, kind, size. */
	trees: Float32Array;
};

export const HIGHWAY_STRIDE = 4;
export const TREE_STRIDE = 5;
/** Id, kind, tint, x, y, z, and the way it faces. */
export const VEHICLE_STRIDE = 9;

export const grid = (values: Int16Array, cell: number): Heights => ({ cell, across: Math.round(Math.sqrt(values.length)), values });

/** Metres above the water. Outside the grid it gives the nearest edge. */
export function heightAt(heights: Heights, x: number, z: number): number {
	const { cell, across, values } = heights;
	const half = (across - 1) / 2;
	const column = Math.min(Math.max(x / cell + half, 0), across - 1.001);
	const row = Math.min(Math.max(z / cell + half, 0), across - 1.001);
	const i = Math.floor(column);
	const j = Math.floor(row);
	const u = column - i;
	const v = row - j;
	const read = (di: number, dj: number) => values[(j + dj) * across + i + di] ?? 0;
	return ((read(0, 0) * (1 - u) + read(1, 0) * u) * (1 - v) + (read(0, 1) * (1 - u) + read(1, 1) * u) * v) / 100;
}
