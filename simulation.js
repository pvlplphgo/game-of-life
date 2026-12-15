import state from './state.js';
import {call, ret} from './execution_control.js';
import {transition, draw} from './rendering.js';

export class World extends Uint8Array {
	alive(x,y) { this[y*this.width + x] = 1; }
	dead(x,y) { this[y*this.width + x] = 0; }
	cell(x,y) { return this[y*this.width + x]; }

	#width; #height;
	get width() { return this.#width; }
	get height() { return this.#height; }
	constructor(w,h, buffer) {
		super(buffer || w*h);
		this.#width = w;
		this.#height = h;
	}
	static create_with_same_size(world) {
		return new World(world.width, world.height);
	}
	static from_cell_size(cell_size) {
		return new World(Math.floor(document.documentElement.clientWidth/cell_size), Math.floor(document.documentElement.clientHeight/cell_size));
	}
	put(wx, wy, dx, dy, object, ox, oy) {
		if (wx <= 1) wx *= this.width; if (wy <= 1) wy *= this.height;
		wx = Math.floor(wx) + dx; wy = Math.floor(wy) + dy;
		if (ox <= 1) ox *= object.width; if (oy <= 1) oy *= object.height;
		ox = Math.floor(ox); oy = Math.floor(oy);
		const [x, y] = [wx+ox, wy+oy];
		if (x < 0 || y < 0 || x+object.width >= this.#width || y+object.height > this.#height)
			throw "Out of bounds"
		let offset = y*this.#width + x;
		for (let i = 0; i < object.length; ) {
			this[offset + (i % object.width)] = object[i];
			if (++i % object.width == 0)
				offset += this.#width;
		}
		return {x: x, y: y};
	}
	compare_size(other) {
		return this.width === other.width && this.height === other.height && this.length === other.length;
	}
	get clone() {
		return new World(this.width, this.height, this);
	}
}

let next;
export function update() {
	let start = performance.now();
	if (! state.world instanceof World) throw "No world initialised";
	if (!(next instanceof World && state.world.compare_size(next)))
		next = World.create_with_same_size(state.world);
	for (let i = 0; i < state.world.length; i++) {
		let n = 0;
		const dx_min = i % state.world.width === 0 ? 0 : -1;
		const dx_max = i % state.world.width === state.world.width-1 ? 0 : 1;
		for (let dy = -state.world.width; dy <= state.world.width; dy += state.world.width)
			for (let dx = dx_min; dx <= dx_max; dx++)
				if (dx || dy) // dont add the cell itself
					n += state.world[i+dy+dx] || 0;
		if (n === 3)
			next[i] = 1;
		else if (n === 2)
			next[i] = state.world[i];
		else
			next[i] = 0;
	}
	[state.world, next] = [next, state.world];
	console.log("update finished in: " + (performance.now() - start));
}


export function start(updates) {
	let start = performance.now();
	if (state.running) return;
	let last_update_time = Date.now() - 1000/state.tps;
	let update_index = 0;
	const loop = () => {
		let delta = Date.now() - last_update_time;
		if (!state.running) {
			ret(loop);
			console.log("simulation finished in: " + (performance.now() - start));
		}
		else if (delta > 1000/state.tps) {
			while (delta > 1000/state.tps) {
				console.log(delta);
				let hs = performance.now();
				Object.entries(state.update_hooks).forEach(([key, hook]) => {
					if (typeof hook === 'function')
						hook(update_index);
				});
				update_index++;
				console.log("hooks finished in: " + (performance.now() - hs));

				update();

				if (typeof updates === 'number' && --updates <= 0)
					state.running = false;

				delta -= 1000/state.tps;
			}
			last_update_time = Date.now()-delta;
			if (state.fade > 0)
				transition(next, state.world);
			else
				draw();
		}
	}
	state.running = true;
	call(loop);
	console.log("start finished in ", + (performance.now() - start))
}