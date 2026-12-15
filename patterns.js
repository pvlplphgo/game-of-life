const o = true;
const _ = false;

// function xor(m1, m2) {
// 	let m = [];
// 	for (let y = 0; y < m1.length; y++) {
// 		m[y] = [];
// 		for (let x = 0; x < m1[0].length; x++) {
// 			m[y][x] = m1[y][x] ^ m2[y][x];
// 		}
// 	}
// 	return m;
// }

export function rle(string) {
	const groups = string.match(/^(?:#.*\r?\n)*x\s*=\s*(?<x>\d+),\s*y\s*=\s*(?<y>\d+)(?:,\s*rule\s*=\s*[^\s]+)?\s+(?<pattern>(?:\d*[boxyz\$]|\s)+)!$/m).groups;
	const width = parseInt(groups.x);
	const pattern = new Pattern(width, parseInt(groups.y));
	let i = 0;
	groups.pattern
		.match(/\d*[boxyz\$]/gm)
		.forEach((cmd) => {
			let count = parseInt(cmd) || 1;
			let char = cmd.charAt(cmd.length-1);
			if (char === '$')
				i = i - 1 - (i-1) % width + width * count;
			else if (char !== 'b')
				for (; count > 0; count--)
					pattern[i++] = 1;
			else i += count;
		});
	return pattern;
}



class Pattern extends Uint8Array {
	#width; #height;
	get width() { return this.#width; }
	get height() { return this.#height; }
	constructor(w,h, buffer) {
		super(buffer || w*h);
		this.#width = w;
		this.#height = h;
	}
	static from_2d_array(arr) {
		return new Pattern(arr[0].length, arr.length, arr.flat());
	}
	flip_x() {
		const flip = new Pattern(this.width, this.height);
		for (let i = 0; i < this.length; i++)
			flip[i] = this[i + (flip.width - i % flip.width - 1) - (i % flip.width)];
		return flip;
	}
	flip_y() {
		const flip = new Pattern(this.width, this.height);
		for (let i = 0; i < this.length; i++)
			flip[i] = this[i + flip.length - flip.width - (i - i % flip.width)];
		return flip;
	}
	flip_x_this() {
		for (let y_offset = 0; y_offset < this.length; y_offset += this.width) {
			for (let x = 0; x < Math.floor(this.width/2); x++) {
				let [left_index, right_index] = [y_offset + x, y_offset+this.width-1 - x];
				[this[left_index], this[right_index]] = [this[right_index], this[left_index]];
			}
		}
	}
	flip_y_this() {
		const middle = Math.floor(this.length/2);
		const lim_offset = middle - middle % this.width;
		for (let y_offset = 0; y_offset < lim_offset; y_offset += this.width) {
			for (let x = 0; x < this.width; x++) {
				let [top_index, bottom_index] = [y_offset + x, this.length - this.width - y_offset + x];
				[this[top_index], this[bottom_index]] = [this[bottom_index], this[top_index]];
			}
		}
	}
	rotate(deg = 90) { // 180 90 or -90
		deg %= 360;
		if (deg === 0) return structuredClone(this);
		if (deg === 180) return this.flip_x().flip_y_this();
		if (Math.abs(deg) !== 90) throw "Wrong rotation";

		const rot = new Pattern(this.height, this.width);

		for (let y = 0; y < this.height; y++)
			for (let x = 0; x < this.width; x++)
				rot[deg === 90
					? x * rot.width + (rot.width - y - 1)
					: (rot.height - x - 1) * rot.width + y
				] = this[y * this.width + x];

		return rot;
	}
}

function glider_gen(b) {
	const cp = () => b.map(c => [...c]);
	const glider = {};
	let g = cp(); g[0][1] = true;
	glider.up = Pattern.from_2d_array(g);
	g = cp(); g[2][1] = true;
	glider.down = Pattern.from_2d_array(g);
	g = cp(); g[1][0] = true;
	glider.left = Pattern.from_2d_array(g);
	g = cp(); g[1][2] = true;
	glider.right = Pattern.from_2d_array(g);
	return glider;
};
export default {
	still: {
		block: Pattern.from_2d_array([
			[o,o],
			[o,o]
		]),
		beehive: Pattern.from_2d_array([
			[_,o,o,_],
			[o,_,_,o],
			[_,o,o,_]
		]),
		loaf: Pattern.from_2d_array([
			[_,_,o,_],
			[_,o,_,o],
			[o,_,_,o],
			[_,o,o,_]
		])
	},
	methuselah: {
		block_on_griddle: Pattern.from_2d_array([
			[_,_,_,o,o,_],
			[_,_,_,o,o,_],
			[o,o,o,o,o,o],
			[o,_,_,_,_,o]
		]),
		herschel: rle("x=3,y=4 o2b$2ob$obo$2bo!")
	},
	glider: [
		{
			up: glider_gen([
				[o,o,o],
				[_,_,_],
				[_,o,_]
			]),

			down: glider_gen([
				[_,o,_],
				[_,_,_],
				[o,o,o]
			]),
			left: glider_gen([
				[o,_,_],
				[o,_,o],
				[o,_,_]
			]),
			right: glider_gen([
				[_,_,o],
				[o,_,o],
				[_,_,o]
			])
		}, {
			up: {
				left: Pattern.from_2d_array([
                    [0,1,0],
                    [1,1,0],
                    [1,0,1]
                ])
			}
		}
	],
	century: rle('x=4,y=3 2o2b$2obo$2b2o!'),
	with_gliders: {
		beehive: rle('x=6,y=4 2o4b$ob2o2b$3b3o$4b2o!')
	},
	gosper_gun: rle('x=36,y=9 24bo11b$22bobo11b$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o14b$2o8bo3bob2o4bobo11b$10bo5bo7bo11b$11bo3bo20b$12b2o!'),
	many_gliders: rle('x=194,y=35 100bo36bo18bo$4bo18bo19bo16bo19bo18bo19bo16bo18bo36bo$3bo18bo19bo16bo19bo19b3o16bo17b3o16b3o15bo17bo$3b3o16b3o17b3o14b3o17b3o36b3o51bo18b3o$172b3o4$136bo$4b3o17b3o89bo18b2o55bo$4bo19bo20bo17bo20bo13b2o15b2o18bobo14b2o20bo16b2o$5bo19bo18b2o16b2o19b2o13bobo14bobo34bobo18b2o16bobo$44bobo15bobo18bobo12bo53bo20bobo9$176bo15bo$175bo15bo$32bo16bo17bo16bo16bo15bo17bo16bo22b3o13b3o$12bo18bo16bo17bo16bo16bo15bo17bo16bo$11bo19b3o14b3o15b3o14b3o14b3o13b3o15b3o14b3o$11b3o4$170b3o15b3o$22b3o16b3o16b3o15b3o15b3o14b3o16b3o15b3o19bo17bo$3o21bo18bo18bo17bo17bo16bo18bo17bo18bo17bo$2bo20bo18bo18bo17bo17bo16bo18bo17bo$bo!'),
	eater: Pattern.from_2d_array([
		[o,o,_,_],
		[o,_,o,_],
		[_,_,o,_],
		[_,_,o,o],
	])
};
