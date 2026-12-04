import { open } from "node:fs/promises";

const args = process.argv.slice(2);
const fileName = args[0];
if (!fileName) {
    console.error("Must send a file as argument");
    process.exit(1);
}

let final = 0;
const handle = await open(fileName);
const matrix = [[]];
let rowI = 0;
for await (const line of handle.readLines()) {
    matrix[rowI] = line.split('').map((char) => char == '#' ? 1 : 0);
    rowI++;
}
// It's always same width and height
const height = rowI;
const width = rowI;

// console.log({ height, width })
// console.table(matrix);
// Avoiding edges, as you can't make squares if you reached an edge of the grid
for (let i = 0; i < height - 1; i++) {
    for (let j = 0; j < width - 1; j++) {
        // console.log({ i, j, val: matrix[i][j] })
        if (matrix[i][j] == 1) {
            final += findSquare(matrix, i, j);
        }
    }
}

/**
 * 
 * @param {Array<Array<number>>} matrix 
 * @param {number} i 
 * @param {number} j 
 * @param {number} len 
 * @returns 
 */
function findSquare(matrix, i, j, len = 1, acc = 0) {
    if (i + len >= matrix.length) {
        return acc;
    }
    const tl = matrix[i][j];
    const tr = matrix[i][j + len];
    const br = matrix[i + len][j + len];
    const bl = matrix[i + len][j];

    if (tl + tr + br + bl == 4) {
        // console.log(`Found square startin on (${i},${j}) with len ${len}`);
        return findSquare(matrix, i, j, len + 1, ++acc);
    }
    return findSquare(matrix, i, j, len + 1, acc);

}


console.info(final);