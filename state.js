import { World } from "./simulation.js";
export { state as default };

let state = {
	// simulation
	tps: 10,
	running: false,
	world: null,
	update_hooks: {},

	frame_tasks: [],
	drawing_call_stack: [],

	// graphics
	fade: 0,
	fps: 20,
	camera: {min: {x:0,y:0}, max: {x:0,y:0}},
	canvas: {},
	ctx: {},
	html: document.getElementById('html'),
	shared: {},
	set restore(s) {
		this.tps = s.tps ?? this.tps;
		this.running = s.running ?? this.running;
		this.world = s.world ?? this.world;
		this.update_hooks = s.update_hooks ?? this.update_hooks;

		this.frame_tasks = s.frame_tasks ?? this.frame_tasks;
		this.drawing_call_stack = s.drawing_call_stack ?? this.drawing_call_stack;

		this.fade = s.fade ?? this.fade;
		this.fps = s.fps ?? this.fps;
		this.camera = s.camera ?? this.camera;
		this.canvas = s.canvas ?? this.canvas;
		this.ctx = s.ctx ?? this.ctx;
		this.html = s.html ?? this.html;
		this.shared = s.shared ?? this.shared;

		document.getElementById('html').replaceWith(this.html);
	},
	get clone() {
		let {...update_hooks} = this.update_hooks;
		console.log("world instanceof World: " + (this.world instanceof World))
		const copy = {
			tps: this.tps,
			running: this.running,
			world: this.world.clone,
			update_hooks: update_hooks,

			frame_tasks: [...this.frame_tasks],
			drawing_call_stack: [...this.drawing_call_stack],

			fade: this.fade,
			fps: this.fps,
			camera: structuredClone(this.camera),
			canvas: this.canvas,
			ctx: this.ctx,
			html: this.html.cloneNode(true),
			shared: structuredClone(this.shared),
		};

		console.log("copy world instanceof World: " + (this.world instanceof World))
		console.log("copy == world: " + (this.world.buffer === copy.world.buffer));
		return copy;
	}
}