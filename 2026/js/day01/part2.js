import {open} from "node:fs/promises";

const args = process.argv.slice(2);
const fileName = args[0];
if (!fileName) {
    console.error("Must send a file as argument");
    process.exit(1);
}

const handle = await open(fileName);
const freqMap = new Map();
for await (const line of handle.readLines()) {
    const current = freqMap.get(line) ?? 0;
    freqMap.set(line, current + 1)
}

const sorted = new Map([...freqMap.entries()].sort((a, b) => b[1] - a[1]));
// This is the only changed needed compared to part1
const top = [...sorted].slice(-3);

const final = top.reduce((acc, curr) => {
    acc *= curr[0]
    return acc
}, 1);

console.info(final);