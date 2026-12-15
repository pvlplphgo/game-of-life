import state from "./state.js";

export function call(func) {
	if (typeof func === 'function') {
		state.drawing_call_stack.push(func);
		func();
	};
}
export function ret(func) {
	if (typeof func === 'function')
		state.drawing_call_stack.splice(state.drawing_call_stack.indexOf(func), 1);
	else state.drawing_call_stack.pop();
}

let timeout;
export function execution_loop() {
	const time_of_frame = Date.now();
	const l = state.drawing_call_stack.length;
	if (l > 0) state.drawing_call_stack[l-1]();
	const delay = 1000/state.fps - (Date.now() - time_of_frame);
	timeout = setTimeout(() => requestAnimationFrame(execution_loop), delay);
}

export function halt(time) {
	clearTimeout(timeout);
	timeout = setTimeout(() => requestAnimationFrame(execution_loop), time);
}