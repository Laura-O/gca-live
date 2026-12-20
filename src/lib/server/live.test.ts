import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearLiveCache, liveUrl } from './live';

const respond = (status: number) =>
	vi.fn().mockResolvedValue(new Response(null, { status }));

describe('liveUrl', () => {
	beforeEach(() => clearLiveCache());

	it('uses the WCA website when the competition runs on it', async () => {
		expect(await liveUrl('Comp2026', respond(200))).toBe(
			'https://www.worldcubeassociation.org/competitions/Comp2026/live'
		);
	});

	it('uses the old WCA Live site when the WCA website refuses', async () => {
		expect(await liveUrl('Comp2026', respond(403))).toBe(
			'https://live.worldcubeassociation.org/link/competitions/Comp2026'
		);
	});

	it('falls back to the WCA website when the check fails', async () => {
		const failing = vi.fn().mockRejectedValue(new Error('timeout'));
		expect(await liveUrl('Comp2026', failing)).toBe(
			'https://www.worldcubeassociation.org/competitions/Comp2026/live'
		);
		expect(await liveUrl('Comp2026', respond(500))).toBe(
			'https://www.worldcubeassociation.org/competitions/Comp2026/live'
		);
	});

	it('asks the WCA website only once per competition', async () => {
		const check = respond(403);
		await liveUrl('Comp2026', check);
		await liveUrl('Comp2026', check);
		expect(check).toHaveBeenCalledOnce();
	});

	it('asks again after a failed check', async () => {
		const failing = vi.fn().mockRejectedValue(new Error('timeout'));
		await liveUrl('Comp2026', failing);
		const check = respond(403);
		expect(await liveUrl('Comp2026', check)).toContain(
			'live.worldcubeassociation.org'
		);
	});

	it('keeps at most 500 competitions, dropping the oldest', async () => {
		const check = respond(403);
		for (let i = 0; i <= 500; i++) await liveUrl(`Comp${i}`, check);
		expect(check).toHaveBeenCalledTimes(501);
		await liveUrl('Comp500', check); // newest: still cached
		expect(check).toHaveBeenCalledTimes(501);
		await liveUrl('Comp0', check); // oldest: asked again
		expect(check).toHaveBeenCalledTimes(502);
	});
});
