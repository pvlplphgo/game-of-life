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
			},
			down: {
				left: rle('x = 3, y = 3 obo$2ob$bob$!')
			}
		}
	],
	century: rle('x=4,y=3 2o2b$2obo$2b2o!'),
	with_gliders: {
		beehive: rle('x=6,y=4 2o4b$ob2o2b$3b3o$4b2o!')
	},
	gosper_gun: rle('x=36,y=9 24bo11b$22bobo11b$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o14b$2o8bo3bob2o4bobo11b$10bo5bo7bo11b$11bo3bo20b$12b2o!'),
	many_gliders: rle('x = 191, y = 13, rule = B3/S23 97bo36bo18bo$bo18bo19bo16bo19bo18bo19bo16bo18bo36bo$o18bo19bo16bo19bo19b3o16bo17b3o16b3o15bo17bo$3o16b3o17b3o14b3o17b3o36b3o51bo18b3o$169b3o4$133bo$b3o17b3o89bo18b2o55bo$bo19bo20bo17bo20bo13b2o15b2o18bobo14b2o20bo16b2o$2bo19bo18b2o16b2o19b2o13bobo14bobo34bobo18b2o16bobo$41bobo15bobo18bobo12bo53bo20bobo!'),
	eater: Pattern.from_2d_array([
		[o,o,_,_],
		[o,_,o,_],
		[_,_,o,_],
		[_,_,o,o],
	]),
	reflector: rle('x = 23, y = 9, rule = B3/S23 9bo$7bobo$6bobo$2o3bo2bo$2o4bobo$7bobo9b2o$9bo9bobo$21bo$21b2o!'),
	reflector_ring: rle('x = 51, y = 52, rule = B3/S23 20b2o$20bobo$22bo4b2o$18b4ob2o2bo2bo$18bo2bobobobob2o$21bobobobo$22b2o bobo$26bo2$12b2o$13bo7b2o$13bobo5b2o$14b2o25bo$39b3o$38bo$38b2o3$46b2o $24b2o21bo$24bo22bob2o$14b3o8b3o11b2o4b3o2bo$4bo11bo10bo11b2o3bo3b2o$ 2b5o8bo5b2o21b4o$bo5bo13bo8b2o15bo$bo2b3o12bobo7bobo12b3o$2obo15b2o8b o13bo$o2b4o21b2o5bo8b5o$b2o3bo3b2o11bo10bo11bo2bo$3b3o4b2o11b3o8b3o11b 2o$3bo22bo$2obo21b2o$2ob2o3$11b2o$12bo$9b3o$9bo25b2o$28b2o5bobo$28b2o 7bo$37b2o2$24bo$23bobob2o4b2o$23bobobobo2bo2bo$22b2obobobo3b2o$23bo2b 2ob4o$23bo4bo3bo$24b3obo2bo$26bobobo$29bo!')
};
