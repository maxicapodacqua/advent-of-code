import fs from "node:fs";

const args = process.argv.slice(2);
const fileName = args[0];
if (!fileName) {
    console.error("Must send a file as argument");
    process.exit(1);
}

const file = fs.readFileSync(fileName);
const program = file.toString().split('');

const charToStep = {
    'r': 0,
    'o': 1,
    'y': 2,
    'g': 3,
    'b': 4,
    'v': 5,
}

let final = 0;
let a = charToStep['r']; // always start with r
for (const char of program) {
    const b = charToStep[char];
    // console.log(a, b, char);

    let distance;
    if (a >= b) {
        distance = (b + 6) - a;
    } else {
        distance = b - a;
    }

    final += distance;
    // swap for next iteration
    a = b;
}

console.info(final);