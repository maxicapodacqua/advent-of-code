import { open } from "node:fs/promises";

const args = process.argv.slice(2);
const fileName = args[0];
if (!fileName) {
    console.error("Must send a file as argument");
    process.exit(1);
}

/**
 * @typedef {Object} InstructionLine
 * @property  {string}  location
 * @property  {string}  x 
 * @property  {string}  y
 * @property  {string}  instructionType
 * @property  {string}  locationRefL
 * @property  {string}  locationRefR
 * @property  {number}  moveX
 * @property  {number}  moveY
 * @property  {string}  moveLocationRef
 * @property  {() => {x: number, y: number}}  getCoords
 */

/** @type {Map<string, InstructionLine>} */
const instructionsMap = new Map();
/**
 * 
 * @param {string} line 
 * @returns {InstructionLine}
 * returns {{
 *      location: string,
 *      x: string,
 *      y: string,
 *      instructionType: string,
 *      locationRefL: string,
 *      locationRefR: string,
 *      moveX: string,
 *      moveY: string,
 *      moveLocationRef: string,
 *  }}
 */
function parseInstructionLine(line) {
    const instruction = line.split(' ');
    // console.log(instruction);
    let location = instruction[0];
    const instructionObj = {
        location,
        x: null,
        y: null,
        instructionType: null,
        locationRefL: null,
        locationRefR: null,
        moveX: null,
        moveY: null,
        moveLocationRef: null,
        getCoords() { }
    };
    if (line.includes(' at ')) {
        instructionObj.instructionType = 'at';
        const [x, y] = instruction[3].split(',');
        instructionObj.x = x;
        instructionObj.y = y;
        instructionObj.getCoords = function () {
            return { x: parseInt(this.x, 10), y: parseInt(this.y, 10) };
        };
    } else if (line.includes(' from ')) {
        instructionObj.instructionType = 'move';
        const [l, r] = instruction[2].split(',');
        instructionObj.moveX = parseInt(l, 10);
        instructionObj.moveY = parseInt(r, 10);
        instructionObj.moveLocationRef = instruction[4];
        instructionObj.getCoords = function () {
            const ref = instructionsMap.get(this.moveLocationRef);
            if (!ref) {
                throw new Error('Location ref not found');
            }
            const refCoords = ref.getCoords();
            const x = refCoords.x + this.moveX;
            const y = refCoords.y + this.moveY;
            return { x, y };
        };
    } else if (line.includes(' between ')) {
        instructionObj.instructionType = 'between';
        instructionObj.locationRefL = instruction[3];
        instructionObj.locationRefR = instruction[5];
        instructionObj.getCoords = function () {
            const refL = instructionsMap.get(this.locationRefL);
            const refR = instructionsMap.get(this.locationRefR);
            if (!refL || !refR) {
                throw new Error('Location ref not found');
            }
            const coordsL = refL.getCoords();
            const coordsR = refR.getCoords();
            const x = (coordsL.x + coordsR.x) / 2;
            const y = (coordsL.y + coordsR.y) / 2;

            return { x, y };
        };
    } else {
        throw new Error('Failed at parsing');
    }
    return instructionObj;
}

let final;
const handle = await open(fileName);
for await (const line of handle.readLines()) {
    const instructionObj = parseInstructionLine(line);
    instructionsMap.set(instructionObj.location, instructionObj);
}

// console.table(Object.fromEntries(instructionsMap));

const shovelNode = instructionsMap.get('SHOVEL');
const shovelCoords = shovelNode.getCoords();
final = shovelCoords.x + ',' + shovelCoords.y;

console.info(final);