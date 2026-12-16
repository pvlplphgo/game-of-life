import state from './state.js';
import * as exec_ctl from './execution_control.js';

function cell_size() {
	const x = Math.floor(document.documentElement.clientWidth / (state.camera.max.x - state.camera.min.x));
	const y = Math.floor(document.documentElement.clientHeight / (state.camera.max.y - state.camera.min.y));
	return Math.min(x,y);
}

export function transition(from, to) {
	draw();

	let transition_duration = 1000/state.tps * state.fade;

	const cam = state.camera;
	const canvas = state.canvas.overlay;
	const ctx = state.ctx.overlay;

	let size = cell_size();
	let y_offset = cam.min.y * to.width;
	for (let y = cam.min.y; y <= cam.max.y; y++) {
		for (let x = cam.min.x; x <= cam.max.x; x++) {
			if (from[y_offset+x] === to[y_offset+x])
				ctx.clearRect((x - cam.min.x) * size, (y - cam.min.y) * size, size, size);
			else {
				if (from[y_offset+x] && !to[y_offset+x])
					ctx.fillStyle = "#d00";
				else if (!from[y_offset+x] && to[y_offset+x])
					ctx.fillStyle = "#0d0";
				ctx.fillRect((x - cam.min.x) * size + state.margin, (y - cam.min.y) * size + state.margin, size - state.margin*2, size-state.margin*2);
			}
		}
		y_offset += to.width;
	}
	// for (let x = cam.min.x; x < cam.max.x; x++)
	// 	for (let y = cam.min.y; y < cam.max.y; y++) {
	// 		if (from.cell(x,y) && !to.cell(x,y))
	// 			ctx.fillStyle = "#d00";
	// 		else if (!from.cell(x,y) && to.cell(x,y))
	// 			ctx.fillStyle = "#0d0";
	// 		else
	// 			ctx.fillStyle = "#0000";
	// 		ctx.fillRect(x * size, y * size, size, size);
	// 	}
	requestAnimationFrame(() => {
		canvas.style.transition = 'none';
		canvas.style.opacity = 1;

		requestAnimationFrame(() => {
			canvas.style.transition = `opacity ${transition_duration}ms linear`;
			canvas.style.opacity = 0;
		});
	});

	exec_ctl.halt(transition_duration);

}

export function draw() {
	let size = cell_size();
	let cam = state.camera;
	const ctx = state.ctx.primary;
	ctx.fillStyle = 'white';
	for (let x = cam.min.x; x <= cam.max.x; x++)
		for (let y = cam.min.y; y <= cam.max.y; y++) {
			if (state.world.cell(x,y)) {
				ctx.fillRect((x - cam.min.x) * size + state.margin, (y - cam.min.y) * size + state.margin, size - state.margin*2, size-state.margin*2);
			} else
				ctx.clearRect((x - cam.min.x) * size, (y - cam.min.y) * size, size, size);
		}
}

export function highlight(from_x, from_y, to_x, to_y) {
	let size = cell_size();
	const ctx = state.ctx.highlight;
	state.ctx.highlight.fillStyle = '#ff0';
	for (let x = from_x; x <= to_x; x++)
		for (let y = from_y; y <= to_y; y++) {
			ctx.fillRect((x - state.camera.min.x) * size, (y - state.camera.min.y) * size, size, size);
		}
}
export function clear_highlighting() {
	state.ctx.highlight.clearRect(0,0, state.canvas.highlight.width, state.canvas.highlight.height);
}