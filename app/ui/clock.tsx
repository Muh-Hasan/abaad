import type { Signal } from "@preact/signals";
import type { Change } from "../worker/made/types/Change.ts";
import type { Speed } from "../worker/made/types/Speed.ts";

const SPEEDS: { speed: Speed; label: string; name: string }[] = [
	{ speed: "paused", label: "Pause", name: "Pause" },
	{ speed: "normal", label: "1×", name: "Normal speed" },
	{ speed: "fast", label: "2×", name: "Twice as fast" },
	{ speed: "fastest", label: "4×", name: "Four times as fast" },
];

type Props = { time: Signal<Change | null>; failure: Signal<string | null>; setSpeed: (speed: Speed) => void };

export function Clock({ time, failure, setSpeed }: Props) {
	if (failure.value) {
		return (
			<p class="failure" role="alert">
				The game has stopped: {failure.value}. Reload the page to start again.
			</p>
		);
	}
	if (!time.value) return <p class="clock">Getting the land ready…</p>;
	const { date, speed } = time.value;
	return (
		<div class="clock">
			<output>
				Day {date.day}, month {date.month}, year {date.year}
			</output>
			{SPEEDS.map((choice) => (
				<button type="button" key={choice.speed} aria-label={choice.name} aria-pressed={choice.speed === speed} onClick={() => setSpeed(choice.speed)}>
					{choice.label}
				</button>
			))}
		</div>
	);
}
