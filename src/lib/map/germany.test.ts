import { describe, expect, it } from 'vitest';
import { MAP_HEIGHT, MAP_WIDTH, project } from './germany';

describe('project', () => {
	const berlin = project(52.52, 13.405);
	const munich = project(48.137, 11.575);
	const cologne = project(50.938, 6.96);
	const hamburg = project(53.551, 9.994);

	it('puts cities where they are', () => {
		expect(berlin.x).toBeGreaterThan(cologne.x); // east
		expect(munich.y).toBeGreaterThan(hamburg.y); // south is down
		expect(cologne.x).toBeLessThan(hamburg.x);
	});

	it('keeps all of Germany on the map', () => {
		const corners = [
			project(55.058, 8.42), // List on Sylt, north
			project(47.27, 10.18), // Haldenwanger Eck, south
			project(51.05, 5.87), // Isenbruch, west
			project(51.27, 15.04) // Görlitz, east
		];
		// The simplified outline can end a little short of the real border
		const margin = 3;
		for (const { x, y } of corners) {
			expect(x).toBeGreaterThanOrEqual(-margin);
			expect(x).toBeLessThanOrEqual(MAP_WIDTH + margin);
			expect(y).toBeGreaterThanOrEqual(-margin);
			expect(y).toBeLessThanOrEqual(MAP_HEIGHT + margin);
		}
	});

	it('keeps distances in proportion', () => {
		// Berlin–Munich (504 km) is about twice Berlin–Hamburg (255 km);
		// the flat projection may be a few percent off
		const dist = (a: typeof berlin, b: typeof berlin) =>
			Math.hypot(a.x - b.x, a.y - b.y);
		const ratio = dist(berlin, munich) / dist(berlin, hamburg);
		expect(ratio).toBeGreaterThan(1.98 * 0.94);
		expect(ratio).toBeLessThan(1.98 * 1.06);
	});
});
