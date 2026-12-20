/** @typedef {Record<PropertyKey, any>} PlainObject */
/** @typedef {string|string[]} Path */
/**
 * @callback ValueComparator
 * @param {any} value1
 * @param {any} value2
 * @returns {number}
 */
/**
 * @template {PlainObject} [Item=PlainObject]
 * @callback PlainObjectIteratee
 * @param {Item} object
 * @returns {unknown}
 */
/**
 * @callback KeyGenerator
 * @param {number} index
 * @returns {string}
 */
/**
 * @callback ValueGenerator
 * @param {number} index
 * @returns {any}
 */
/**
 * @callback TestCallback
 * @param {number} index
 * @returns {void}
 */
/**
 * @template {unknown[]} Args
 * @template Result
 * @typedef {(...args: Args) => Result} MemoizedFunction
 */
/**
 * @template {unknown[]} Args
 * @typedef {(...args: Args) => PropertyKey} MemoizeKeyGenerator
 */

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const ALPHANUMERIC =
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

const ESCAPE_REG_EXP = /[-/\\^$*+?.()|[\]{}]/g;
const HEXADECIMAL = /^[0-9a-f]+$/i;
const MEMOIZE_MAX_SIZE = 500;

// Date

/**
 * Date object to mysql date string.
 * @param {Date} [date=new Date()] The date object.
 * @return {string} The mysql string.
 */
export function dateToMysql(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = date.getMonth() + 1;
  const dd = date.getDate();
  const hh = date.getHours();
  const min = date.getMinutes();
  const ss = date.getSeconds();

  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

/**
 * Date object to readable date string.
 * @param {Date} [date=new Date()] The date object.
 * @return {string} The date string.
 */
export function dateToString(date = new Date()) {
  const dd = numberToString(date.getDate());
  const mm = MONTHS[date.getMonth()];
  const yyyy = numberToString(date.getFullYear());
  const hh = numberToString(date.getHours());
  const min = numberToString(date.getMinutes());
  const ss = numberToString(date.getSeconds());

  return `${paddingLeft(dd, '0', 2)}-${mm}-${yyyy.substring(2)} ${paddingLeft(
    hh,
    '0',
    2,
  )}:${paddingLeft(min, '0', 2)}:${paddingLeft(ss, '0', 2)}`;
}

/**
 * Get the actual date as a readable string.
 * @return {string} A readable date string.
 */
export function now() {
  const date = new Date();
  const string = dateToString(date);
  const millis = numberToString(date.getMilliseconds());
  return `${string}.${paddingLeft(millis, '0', 3)}`;
}

/**
 * Clone a Date object.
 * @param {Date} date The original Date object.
 * @return {Date} The cloned Date.
 */
export function cloneDate(date) {
  return new Date(date.getTime());
}

// Array

/**
 * Split an array into chunks.
 * @param {any[]} array The array.
 * @param {number} chunkSize The chunk size.
 * @return {any[]} An array of chunks.
 */
export function arrayChunk(array, chunkSize) {
  const size = array.length;
  const tempArray = new Array(Math.ceil(size / chunkSize));

  for (let i = 0, j = 0; j < size; j += chunkSize, i++) {
    tempArray[i] = copyArray(array, j, j + chunkSize);
  }

  return tempArray;
}

/**
 * Recursive quicksort using Hoare partitioning with random pivot and cut off to insertion sort.
 * @param {any[]} array The array to sort.
 * @param {ValueComparator|number} [comparator=_numericComparator] An optional comparator, it will be called
 *   with two values and must return 1 if the first is greater than the second, 0 if they are
 *   equals or -1 if the second is greater than the first one. Defaults to a numerical comparator.
 * @param {number} [left=0] The left index. Defaults to 0.
 * @param {number} [right=array.length-1] the right index. Defaults to array length - 1.
 */
export function sort(array, comparator, left, right) {
  if (isNumber(comparator)) {
    right = left;
    left = comparator;
    comparator = undefined;
  }

  left = left ?? 0;
  right = right ?? array.length - 1;
  comparator = comparator ?? _numericComparator;

  _quickSort(array, comparator, left, right);
}

/**
 * @param {any[]} array
 * @param {ValueComparator} comparator
 * @param {number} left
 * @param {number} right
 */
function _quickSort(array, comparator, left, right) {
  if (right - left < 27) {
    _insertionSort(array, comparator, left, right);
    return;
  }

  let leftIndex = left;
  let rightIndex = right;
  const pivot = array[randomNumber(left, right + 1)];

  while (leftIndex <= rightIndex) {
    while (comparator(array[leftIndex], pivot) < 0) {
      leftIndex++;
    }

    while (comparator(array[rightIndex], pivot) > 0) {
      rightIndex--;
    }

    if (leftIndex <= rightIndex) {
      swap(array, leftIndex, rightIndex);
      leftIndex++;
      rightIndex--;
    }
  }

  if (left < rightIndex) {
    _quickSort(array, comparator, left, rightIndex);
  }

  if (right > leftIndex) {
    _quickSort(array, comparator, leftIndex, right);
  }
}

/**
 * @param {any[]} array
 * @param {ValueComparator} comparator
 * @param {number} left
 * @param {number} right
 */
function _insertionSort(array, comparator, left, right) {
  for (let i = left; i <= right; i++) {
    for (let j = i; j > left && comparator(array[j], array[j - 1]) < 0; j--) {
      swap(array, j, j - 1);
    }
  }
}

/**
 * @param {number} number1
 * @param {number} number2
 */
function _numericComparator(number1, number2) {
  return number1 - number2;
}

/**
 * Swap the two values in an array.
 * @param {any[]} array The array.
 * @param {number} from From index.
 * @param {number} to To index.
 */
export function swap(array, from, to) {
  const aux = array[from];
  array[from] = array[to];
  array[to] = aux;
}

/**
 * Add all the elements in source at the end of dest.
 * @param {any[]} dest The destiny array.
 * @param {any[]} source The source array.
 */
export function concatArrays(dest, source) {
  const destLength = dest.length;
  dest.length += source.length;

  for (let i = 0; i < source.length; i++) {
    dest[destLength + i] = source[i];
  }
}

/**
 * Shallow copy of an array.
 * @param {any[]} array The array to copy.
 * @param {number} [start=0] The start inclusive index. Defaults to 0.
 * @param {number} [end=array.length] The end exclusive index. Defaults to array length.
 * @return {any[]} The copied array.
 */
export function copyArray(array, start = 0, end = array.length) {
  if (end > array.length) {
    end = array.length;
  }

  const copyLength = end - start;

  if (copyLength === 1) {
    return [array[start]];
  }

  if (copyLength < 50) {
    const copy = new Array(copyLength);
    for (let i = 0; i < copyLength; i++) {
      copy[i] = array[i + start];
    }

    return copy;
  }

  return array.slice(start, end);
}

/**
 * Empty the content of an array.
 * @param {any[]} array The array to clear.
 */
export function clearArray(array) {
  array.length = 0;
}

/**
 * Return a random array of generated elements by valueGenerator.
 * @param {number} length The length.
 * @param {ValueGenerator} [valueGenerator=_defaultValueGenerator] The value generator. Defaults to a RNG from 1 to 1000000.
 * @return {any[]} The array.
 */
export function randomArray(length, valueGenerator = _defaultValueGenerator) {
  const array = new Array(length);

  for (let i = 0; i < length; i++) {
    array[i] = valueGenerator(i);
  }

  return array;
}

/**
 * Intersect two sorted arrays.
 * @param {any[]} array1 The first array.
 * @param {any[]} array2 The second array.
 * @return {any[]} The intersected array.
 * @param {ValueComparator} [comparator=_numericComparator] An optional comparator, it will be called
 *   with two values and must return 1 if the first is greater than the second, 0 if they are
 *   equals or -1 if the second is greater than the first one. Defaults to a numerical comparator.
 */
export function intersectSorted(
  array1,
  array2,
  comparator = _numericComparator,
) {
  let i1 = 0;
  let i2 = 0;
  const result = [];
  let previous = Infinity;

  while (i1 < array1.length && i2 < array2.length) {
    if (comparator(array1[i1], array2[i2]) < 0) {
      i1++;
    } else if (comparator(array1[i1], array2[i2]) > 0) {
      i2++;
    } else {
      if (array1[i1] !== previous) {
        previous = array1[i1];
        result.push(previous);
      }

      i1++;
      i2++;
    }
  }

  return result;
}

/**
 * About 1.5x faster than the two-arg version of Array#splice(). This
 * algorithm was taken from the core of Node.js.
 * @param {any[]} array The array.
 * @param {number} index The element to remove.
 */
export function spliceOne(array, index) {
  if (index === 0) {
    array.shift();
    return;
  }

  for (; index + 1 < array.length; index++) {
    array[index] = array[index + 1];
  }

  array.pop();
}

/**
 * Inserts a value into a sorted array using an iterative binary search to find
 * the insertion index. 'rejectDuplicates' defines the behaviour when the value
 * that will be inserted is already in the array.
 * @param {any} value The value to insert.
 * @param {any[]} array The array.
 * @param {ValueComparator|boolean} [comparator=_numericComparator] An optional comparator, it will be called
 *   with two values and must return 1 if the first is greater than the second, 0 if they are
 *   equals or -1 if the second is greater than the first one. Defaults to a numerical comparator.
 * @param {boolean} [rejectDuplicates=false] Specify if duplicated values will be rejected. Defaults to false.
 */
export function binaryInsert(value, array, comparator, rejectDuplicates) {
  if (isBoolean(comparator)) {
    rejectDuplicates = comparator;
    comparator = undefined;
  }

  rejectDuplicates = rejectDuplicates === true;
  comparator = comparator ?? _numericComparator;

  let left = 0;
  let right = array.length - 1;

  while (left <= right) {
    const middle = (left + right) >>> 1;
    const computed = array[middle];
    const cmpValue = comparator(computed, value);

    if (cmpValue > 0) {
      right = middle - 1;
      continue;
    }

    left = middle + 1;
    if (cmpValue === 0) {
      if (rejectDuplicates) {
        return;
      }
      break;
    }
  }

  array.splice(left, 0, value);
}

/**
 * Find a value into a sorted array using an iterative binary search.
 * @param {any} value The value to search.
 * @param {any[]} array The array.
 * @param {ValueComparator|number} [comparator=_numericComparator] An optional comparator, it will be called
 *   with two values and must return 1 if the first is greater than the second, 0 if they are
 *   equals or -1 if the second is greater than the first one. Defaults to a numerical comparator.
 * @param {number} [left=0] The left index. Defaults to 0.
 * @param {number} [right=array.length-1] The right index. Defaults to array length - 1.
 * @return {number} The index if the value was found or -1.
 */
export function binarySearch(value, array, comparator, left, right) {
  if (isNumber(comparator)) {
    right = left;
    left = comparator;
    comparator = undefined;
  }

  left = left ?? 0;
  right = right ?? array.length - 1;
  comparator = comparator ?? _numericComparator;

  while (left <= right) {
    /** @type {number} */
    const middle = (left + right) >>> 1;
    const computed = array[middle];
    const cmpValue = comparator(computed, value);

    if (cmpValue > 0) {
      right = middle - 1;
      continue;
    }

    left = middle + 1;
    if (cmpValue === 0) {
      return middle;
    }
  }

  return -1;
}

/**
 * Returns a random value within the provided array.
 * @param {any[]} array The array.
 * @param {number} [start=0] The start inclusive index. Defaults to 0.
 * @param {number} [end=array.length] The end exclusive index. Defaults to array length.
 * @return {any} A random item.
 */
export function randomArrayItem(array, start = 0, end = array.length) {
  if (end > array.length) {
    end = array.length;
  }

  return array[randomNumber(start, end)];
}

// Arguments

/**
 * Convert arguments to array.
 * @param {IArguments} args The arguments object.
 * @return {any[]} The array.
 */
export function argumentsToArray(args) {
  const array = new Array(args.length);
  for (let i = 0; i < args.length; i++) {
    array[i] = args[i];
  }
  return array;
}

// String

/**
 * Return a random alphanumeric string.
 * @param {number} size The size
 * @param {boolean} [caseInsensitive=false] If true, only lower case letters will be returned. Defaults to false.
 * @return {string} The random string.
 */
export function randomString(size, caseInsensitive = false) {
  let string = '';
  const limit = caseInsensitive ? 36 : 62;

  for (let i = 0; i < size; i++) {
    string += ALPHANUMERIC[randomNumber(0, limit)];
  }

  return string;
}

/**
 * Convert a string to a number.
 * @param {string} string The string.
 * @return {number} The number.
 */
export function stringToNumber(string) {
  // @ts-ignore
  return string * 1;
}

/**
 * Add a left padding to string.
 * @param {string} string The string.
 * @param {string} pad The pad.
 * @param {number} length The length final length.
 * @return {string} The padded string.
 */
export function paddingLeft(string, pad, length) {
  return repeat(pad, length - string.length) + string;
}

/**
 * Add a right padding to string.
 * @param {string} string The string.
 * @param {string} pad The pad.
 * @param {number} length The length final length.
 * @return {string} The padded string.
 */
export function paddingRight(string, pad, length) {
  return string + repeat(pad, length - string.length);
}

/**
 * Add a left and right padding to string.
 * @param {string} string The string.
 * @param {string} pad The pad.
 * @param {number} length The length final length.
 * @return {string} The padded string.
 */
export function paddingBoth(string, pad, length) {
  const right = Math.ceil((length - string.length) / 2);
  const left = length - (right + string.length);
  return repeat(pad, left) + string + repeat(pad, right);
}

/**
 * Repeat a string N times.
 * @param {string} string The string to repeat.
 * @param {number} times The times to repeat.
 * @return {string} The repeated string.
 */
export function repeat(string, times) {
  const length = times * string.length;
  const n1 = Math.floor(logN(2, string.length));
  const n2 = Math.ceil(logN(2, length));

  for (let i = n1; i < n2; i++) {
    string += string;
  }

  return string.substring(0, length);
}

/**
 * Replace all ocurrences in string.
 * @param {string} string The string.
 * @param {string} substr The substring to be replaced.
 * @param {string} newSubstr The string that replaces the substr param.
 * @param {boolean} [ignoreCase=false] If ignore case or not. Defaults to false.
 * @return {string} The final string.
 */
export function replaceAll(string, substr, newSubstr, ignoreCase = false) {
  const flags = ignoreCase ? 'gi' : 'g';
  return string.replace(new RegExp(escapeRegExp(substr), flags), newSubstr);
}

/**
 * Check if a string starts by a given prefix.
 * @param {string} string The string.
 * @param {string} prefix The prefix.
 * @return {boolean} If the string starts by prefix of not.
 */
export function startsWith(string, prefix) {
  return string.slice(0, prefix.length) === prefix;
}

/**
 * Check if a string ends by a given suffix.
 * @param {string} string The string.
 * @param {string} suffix The suffix.
 * @return {boolean} If the string ends by suffix of not.
 */
export function endsWith(string, suffix) {
  const { length } = suffix;
  return length === 0 || string.slice(-length) === suffix;
}

/**
 * Escapes a regex expression string.
 * @param {string} string The string to be escaped.
 * @return {string} The escaped string.
 */
export function escapeRegExp(string) {
  return string.replace(ESCAPE_REG_EXP, '\\$&');
}

/**
 * If is a string value representing a date. The string should be in a format
 * recognized by the Date.parse().
 * @param {string} string The string.
 * @return {boolean} If is a valid date string or not.
 */
export function isDateString(string) {
  const date = new Date(string);
  return !isNaN(date.getTime());
}

/**
 * Check whether a string represent a hexadecimal string or not.
 * @param {string} string The string.
 * @return {boolean} If is a valid hexadecimal string or not.
 */
export function isHexString(string) {
  return HEXADECIMAL.test(string);
}

/**
 * Split a string into chunks.
 * @param {string} string The string.
 * @param {number} chunkSize The chunk size.
 * @return {any[]} An array of chunks.
 */
export function stringChunk(string, chunkSize) {
  const size = string.length;
  const tempArray = new Array(Math.ceil(size / chunkSize));

  for (let i = 0, j = 0; j < size; j += chunkSize, i++) {
    tempArray[i] = string.substring(j, j + chunkSize);
  }

  return tempArray;
}

/**
 * Splits an object path into an array of tokens.
 * @param {string} path the object path.
 * @return {string[]} The path tokens.
 */
export function splitPath(path) {
  const arr = [];
  let first = 0;
  let last = 0;
  for (; last < path.length; last++) {
    if (path[last] === '[' || path[last] === '.') {
      if (first < last) {
        arr.push(path.substring(first, last));
      }

      first = last + 1;
    } else if (path[last] === ']') {
      arr.push(path.substring(first, last));
      first = last + 1;
    }
  }

  if (first < last) {
    arr.push(path.substring(first, last));
  }

  return arr;
}

// Number

/**
 * Convert a number to string.
 * @param {number} number The number.
 * @return {string} The string.
 */
export function numberToString(number) {
  return `${number}`;
}

/**
 * Get a random number.
 * @param {number} min The inclusive min value.
 * @param {number} max The exclusive max value.
 * @return {number} The random number.
 */
export function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min) + min);
}

/**
 * Get the middle value.
 * @param {number} a The first number.
 * @param {number} b The second number.
 * @param {number} c The third number.
 * @return {number} The middle number.
 */
export function getMiddleNumber(a, b, c) {
  if ((a > b && b > c) || (c > b && b > a)) return b;
  if ((b > a && a > c) || (c > a && a > b)) return a;
  return c;
}

/**
 * Get the number of digits in a number. See
 * <a href="http://stackoverflow.com/questions/14879691/get-number-of-digits-with-javascript/
 * 28203456#28203456">link</a>.
 * @param {number} integer The integer.
 * @param {number} [base=10] The base of the number. Defaults to 10.
 * @return {number} The number of digits.
 */
export function numDigits(integer, base = 10) {
  return Math.max(Math.floor(logN(base, Math.abs(integer))), 0) + 1;
}

/**
 * Check if a number is an integer or not.
 * @param {number} number The number to check.
 * @return {boolean} If the number is an integer.
 */
export function isInteger(number) {
  return number % 1 === 0;
}

/**
 * Checks if a value is NaN. Taken from <a href="http://jacksondunstan.com/articles/983">link</a>.
 * @param {unknown} number The value to check.
 * @return {boolean} Whether the value is NaN.
 */
export function isNaN(number) {
  return number !== number;
}

/**
 * Checks if a number is NaN, Infinity or -Infinity.
 * Taken from <a href="http://jacksondunstan.com/articles/983">link</a>.
 * @param {number} number The number to ckeck.
 * @return {boolean} If the number is NaN, Infinity or -Infinity.
 */
export function isNaNOrInfinity(number) {
  return number * 0 !== 0;
}

/**
 * Truncates the number. This method is as fast as "number | 0" but it's
 * able to handle correctly numbers greater than 2^31 or lower than -2^31.
 * @param {number} number The number to be truncated.
 * @return {number} The truncated number.
 */
export function truncateNumber(number) {
  return number - (number % 1);
}

// Object

/**
 * Merge a plain object or array into dest in place. Nested plain objects and
 * arrays are merged recursively. Other nested values are assigned directly.
 * @param {any} dest The destination object or array.
 * @param {any} source The source object or array.
 */
export function mergeObjects(dest, source) {
  if (isPlainObject(source)) {
    for (const i in source) {
      if (!Object.prototype.hasOwnProperty.call(source, i)) continue;
      _mergeObjects(dest, source, i);
    }
  } else if (isArray(source)) {
    for (let i = 0; i < source.length; i++) {
      _mergeObjects(dest, source, i);
    }
  }
}

/**
 * @param {any} dest
 * @param {any} source
 * @param {string|number} i
 */
function _mergeObjects(dest, source, i) {
  if (isPlainObject(source[i])) {
    if (!isPlainObject(dest[i])) {
      dest[i] = {};
    }

    mergeObjects(dest[i], source[i]);
  } else if (isArray(source[i])) {
    if (!isArray(dest[i])) {
      dest[i] = new Array(source[i].length);
    }

    mergeObjects(dest[i], source[i]);
  } else {
    dest[i] = source[i];
  }
}

/**
 * Update an object or array using a given path string.
 * @param {object} dest The object or array to update.
 * @param {unknown} value The value to place in path.
 * @param {Path} path The path where to place the new value.
 */
export function updateObject(dest, value, path) {
  const keys = isArray(path) ? path : splitPath(path);
  const parentPath = keys.slice(0, keys.length - 1);

  const parent = parentPath.length ? get(dest, parentPath) : dest;
  if (isObject(parent)) {
    const key = keys[keys.length - 1];
    // @ts-ignore
    parent[key] = value;
  }
}

/**
 * @param {number} index
 */
// eslint-disable-next-line no-unused-vars
function _defaultKeyGenerator(index) {
  return randomString(6);
}

/**
 * @param {number} index
 */
// eslint-disable-next-line no-unused-vars
function _defaultValueGenerator(index) {
  return randomNumber(1, 1000000);
}

/**
 * Get a random object.
 * @param {number[]|number} lengths number of items per level.
 * @param {KeyGenerator} [keyGenerator=_defaultKeyGenerator] The key generator. Defaults to a random string of 6 characters.
 * @param {ValueGenerator} [valueGenerator=_defaultValueGenerator] The value generator. Defaults to a RNG from 1 to 1000000.
 * @return {PlainObject} The random object.
 */
export function randomObject(
  lengths,
  keyGenerator = _defaultKeyGenerator,
  valueGenerator = _defaultValueGenerator,
) {
  const lengthArray = isNumber(lengths) ? [lengths] : lengths;

  const object = {};
  _randomObject(lengthArray, keyGenerator, valueGenerator, object, 1);
  return object;
}

/**
 * @param {number[]} lengths
 * @param {KeyGenerator} keyGenerator
 * @param {ValueGenerator} valueGenerator
 * @param {PlainObject} object
 * @param {number} actualDepth
 */
function _randomObject(
  lengths,
  keyGenerator,
  valueGenerator,
  object,
  actualDepth,
) {
  const maxDepth = lengths.length;

  if (actualDepth > maxDepth) {
    return;
  }

  for (let i = 0; i < lengths[actualDepth - 1]; i++) {
    const key = keyGenerator(i);
    object[key] = actualDepth === maxDepth ? valueGenerator(i) : {};
    _randomObject(
      lengths,
      keyGenerator,
      valueGenerator,
      object[key],
      actualDepth + 1,
    );
  }
}

/**
 * Divide an object into chunks by keys number.
 * @param {PlainObject} object The object.
 * @param {number} chunkSize The max key number per chunk.
 * @return {PlainObject[]} An array of chunks objects.
 */
export function objectChunk(object, chunkSize) {
  const chunks = [];
  let index = 0;
  let counter = 0;

  for (const key in object) {
    if (!Object.prototype.hasOwnProperty.call(object, key)) continue;
    if (chunks[index] === undefined) {
      chunks[index] = /**@type {PlainObject} */ ({});
    }

    chunks[index][key] = object[key];

    if (++counter % chunkSize === 0) {
      index++;
    }
  }

  return chunks;
}

/**
 * Deep copy of object or array.
 * @param {PlainObject|any[]} object The object or array.
 * @return {PlainObject|any[]} The cloned object.
 */
export function cloneObject(object) {
  const clone = isArray(object) ? [] : {};
  mergeObjects(clone, object);
  return clone;
}

/**
 * Get the value using a path in an object.
 * @param {PlainObject|any[]} object The object or array.
 * @param {Path} path The path.
 * @param {any} [def] Value to return if no value is found in path.
 * @return {any} The found value in path.
 */
export function get(object, path, def) {
  const keys = isArray(path) ? path : splitPath(path);
  let value = keys.length ? object : undefined;
  for (let i = 0; i < keys.length && value !== undefined; i++) {
    // @ts-ignore
    value = value !== null ? value[keys[i]] : undefined;
  }

  return value !== undefined ? value : def;
}

/**
 * Performs a deep comparison between two values to determine if they are equivalent. Plain
 * objects and arrays will be recursively iterated and primitive values and references
 * will be compared using the identity operator (===). Even though it's still a bit slower than
 * JSON.stringify(), this method works well with unsorted objects.
 * @param {unknown} value The first value.
 * @param {unknown} other The other value to compare against.
 * @return {boolean} If the objects are equal or not.
 */
export function equals(value, other) {
  if (value === other || (isNaN(value) && isNaN(other))) {
    return true;
  }

  if (!isObject(other)) {
    return false;
  }

  if (isPlainObject(value)) {
    for (const key in value) {
      if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
      // @ts-ignore
      if (!equals(value[key], other[key])) {
        return false;
      }
    }

    for (const key in other) {
      if (!Object.prototype.hasOwnProperty.call(other, key)) continue;
      // @ts-ignore
      if (value[key] === undefined && other[key] !== undefined) {
        return false;
      }
    }

    return true;
  }
  if (isArray(value)) {
    // @ts-ignore
    if (value.length !== other.length) {
      return false;
    }

    for (let i = 0; i < value.length; i++) {
      // @ts-ignore
      if (!equals(value[i], other[i])) {
        return false;
      }
    }

    return true;
  }

  return false;
}

/**
 * Group an array of objects using the values of a list of keys.
 * Usage:
 * <pre>
 *   var array = [{lang:'spanish', age: 2}, {lang:'spanish', age:5}, {lang:'english', age:25}]
 *   ut.groupBy(array, 'lang', function(obj) { return obj.age; })
 *   return -> { spanish: [ 2, 5 ], english: [ 25 ] }
 * </pre>
 * @template {PlainObject} Item
 * @param {Item[]} array An array of objects.
 * @param {Path} keys The key or keys to group by.
 * @param {PlainObjectIteratee<Item>} [iteratee] A function that returns the value to add to the group for each object.
 * @return {PlainObject} The grouped object.
 */
export function groupBy(array, keys, iteratee) {
  const keyArray = isString(keys) ? [keys] : keys;

  /** @type {PlainObject} */
  const result = {};
  const lastKeyIndex = keyArray.length - 1;

  for (let i = 0; i < array.length; i++) {
    const obj = array[i];

    const pointer = obj;
    let resultPointer = result;

    for (let j = 0; j < keyArray.length; j++) {
      const key = keyArray[j];
      const keyValue = pointer[key];

      if (keyValue === undefined) {
        break;
      }

      if (resultPointer[keyValue] === undefined) {
        resultPointer[keyValue] = j < lastKeyIndex ? {} : [];
      }

      if (j === lastKeyIndex) {
        resultPointer[keyValue].push(iteratee ? iteratee(obj) : obj);
      }

      resultPointer = resultPointer[keyValue];
    }
  }

  return result;
}

/**
 * Counts and returns the length of the given object.
 * @param {PlainObject} object The object.
 * @return {number} The length of the object.
 */
export function objectLength(object) {
  let length = 0;

  for (const i in object) {
    if (!Object.prototype.hasOwnProperty.call(object, i)) continue;
    length++;
  }

  return length;
}

/**
 * Empty the content of an object. It uses "delete" so the object will be converted into a
 * hash table mode (slow properties).
 * @see {@link toFastProperties}
 * @param {PlainObject} object The plain object to clear.
 */
export function clearObject(object) {
  for (const key in object) {
    if (!Object.prototype.hasOwnProperty.call(object, key)) continue;
    delete object[key];
  }
}

/**
 * Converts a deoptimized object (dictionary mode) into an optimized object (fast mode).
 * Objects are deoptimized when you use them like a hash table like deleting properties. You
 * can check it using the native function "%HasFastProperties(object)" running nodejs with
 * the flag "--allow-natives-syntax". This code was taken from the module "bluebird".
 * @param {object} object The object to optimize.
 * @return {object} Reference to the same object.
 */
export function toFastProperties(object) {
  function FakeConstructor() {}

  FakeConstructor.prototype = object;

  // petkaantonov: v8 slack tracking lasts for 8 constructions
  let l = 8;
  while (l--) {
    // @ts-ignore
    new FakeConstructor();
  }

  return object;

  // Prevent the function from being optimized through dead code elimination
  // or further optimizations. This code is never reached but even using eval
  // in unreachable code causes v8 to not optimize functions.

  // @ts-ignore
  // eslint-disable-next-line no-unreachable
  eval(object);
}

// Boolean

/**
 * Returns a random boolean.
 * @return {boolean} The random boolean.
 */
export function randomBoolean() {
  return Math.random() < 0.5;
}

// Type

/**
 * If value has a numeric value or not. It can be a number or a string.
 * @param {any} value The value.
 * @return {value is number} If has a numeric value or not.
 */
export function isNumeric(value) {
  // @ts-ignore
  return !isNaNOrInfinity(parseFloat(value));
}

/**
 * If is a number or not.
 * @param {any} value The value.
 * @return {value is number} If is a number or not.
 */
export function isNumber(value) {
  return (
    typeof value === 'number' ||
    (isObject(value) && value.constructor === Number)
  );
}

/**
 * If is a string or not.
 * @param {any} value The value.
 * @return {value is string} If is a string or not.
 */
export function isString(value) {
  return (
    typeof value === 'string' ||
    (isObject(value) && value.constructor === String)
  );
}

/**
 * If is an Array or not.
 * @param {any} value The value.
 * @return {boolean} If is an Array or not.
 * @function
 */
export const { isArray } = Array;

/**
 * If is an Object or not.
 * @param {any} value The value.
 * @return {value is object} If is an Object or not.
 */
export function isObject(value) {
  return typeof value === 'object' && value !== null;
}

/**
 * If is a plain object (not an array) or not.
 * @param {any} value The value.
 * @return {value is PlainObject} If is an Object and not an Array.
 */
export function isPlainObject(value) {
  if (isObject(value)) {
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
  }

  return false;
}
/**
 * If is a boolean or not.
 * @param {any} value The value.
 * @return {value is boolean} If is a boolean or not.
 */
export function isBoolean(value) {
  return (
    typeof value === 'boolean' ||
    (isObject(value) && value.constructor === Boolean)
  );
}

/**
 * If is Function or not.
 * @param {any} value The value.
 * @return {value is Function} If is a Function or not.
 */
export function isFunction(value) {
  return typeof value === 'function';
}

/**
 * If is a RegExp or not.
 * @param {any} value The value.
 * @return {value is RegExp} If is a RegExp or not.
 */
export function isRegExp(value) {
  return value instanceof RegExp;
}

/**
 * If is a Date or not.
 * @param {any} value The value.
 * @return {value is Date} If is a Date or not.
 */
export function isDate(value) {
  return value instanceof Date;
}

/**
 * If is a number or not. NaN, Infinity or -Infinity aren't considered valid numbers.
 * @param {number} value The value.
 * @return {boolean} If is a number or not.
 */
export function isValidNumber(value) {
  return isNumber(value) && !isNaNOrInfinity(value);
}

// Math

/**
 * Calculate the log using a given base and value.
 * @param {number} base The base.
 * @param {number} value The value.
 * @return {number} The log result.
 */
export function logN(base, value) {
  const i = base === 2 ? Math.LN2 : base === 10 ? Math.LN10 : Math.log(base);
  return Math.log(value) / i;
}

// Miscellaneous

/**
 * Execute a function N times and print the execution time.
 * @param {TestCallback} fn The function to execute.
 * @param {number} [times=1] How many times to execute. Defaults to 1.
 * @param {string} [label='Default label']  A label to be used in the log string. Defaults to 'Default label'.
 */
export function test(fn, times = 1, label = 'Default label') {
  console.time(label);

  for (let i = 0; i < times; i++) {
    fn(i);
  }

  console.timeEnd(label);
}

/**
 * Check if a value is inside of a given range.
 * @param {any} val The value.
 * @param {number} [min=-Infinity] Min inclusive value. Defaults to -Infinity.
 * @param {number} [max=Infinity] Max inclusive value. Defaults to Infinity.
 * @return {boolean} If the value is inside of the given range or not.
 */
export function inRange(val, min = -Infinity, max = Infinity) {
  if (isNumber(val)) {
    return val >= min && val <= max;
  }
  if (isString(val)) {
    return val.length >= min && val.length <= max;
  }
  if (isArray(val)) {
    return val.length >= min && val.length <= max;
  }
  if (isPlainObject(val)) {
    const length = objectLength(val);
    return length >= min && length <= max;
  }

  return false;
}

/**
 * Fast error builder, it doesn't have a real stacktrace but is x10 faster than
 * new Error().
 * @param {string|ErrorConstructor} [message=''] The error message. Default to empty string.
 * @param {ErrorConstructor} [constructor=Error] Optional constructor for custom errors. Defaults to ErrorConstructor.
 * @return {Error} An Error instance.
 */
export function error(message, constructor) {
  if (isFunction(message)) {
    constructor = message;
    message = undefined;
  }

  message = message ?? '';
  constructor = constructor ?? Error;

  const object = {
    name: constructor.name,
    message,
    stack: `${constructor.name}: ${message}`,
  };
  Object.setPrototypeOf(object, constructor.prototype);
  return object;
}

/**
 * @param  {...unknown} args
 * @returns {PropertyKey}
 */
function _defaultMemoizeKeyGenerator(...args) {
  return typeof args[0] === 'symbol' ||
    typeof args[0] === 'string' ||
    typeof args[0] === 'number'
    ? args[0]
    : `${args[0]}`;
}

/**
 * Cache a function's results by its first argument or by a custom key.
 * @template {unknown[]} Args
 * @template Result
 * @param {MemoizedFunction<Args, Result>} fn The function to memoize.
 * @param {NoInfer<MemoizeKeyGenerator<Args>>|number} [keyGenerator=_defaultMemoizeKeyGenerator] A key generator called with the same arguments as the memoized function, or the cache size limit.
 * @param {number} [maxSize=500] The cache size limit. On a miss at the limit, the cache is cleared before inserting the result. Use 0 for no limit.
 * @returns {MemoizedFunction<Args, Result>} The memoized function.
 */
export function memoize(fn, keyGenerator, maxSize) {
  if (isNumber(keyGenerator)) {
    maxSize = keyGenerator;
    keyGenerator = undefined;
  }

  keyGenerator = keyGenerator ?? _defaultMemoizeKeyGenerator;
  maxSize = maxSize ?? MEMOIZE_MAX_SIZE;

  /**
   * @param {Args} args
   * @returns {Result}
   */
  const memoize = function memoize(...args) {
    const key = keyGenerator(...args);

    if (Object.prototype.hasOwnProperty.call(memoize.cache, key)) {
      return memoize.cache[key];
    }

    const result = fn(...args);
    if (memoize.size === maxSize) {
      memoize.cache = Object.create(null);
      memoize.size = 0;
    }
    memoize.cache[key] = result;
    memoize.size++;
    return result;
  };

  /** @type {PlainObject} */
  memoize.cache = Object.create(null);
  memoize.size = 0;
  return memoize;
}

// Logging

/**
 * A simple logger.
 */
export const logger = {
  /**
   * The log level debug.
   * @type {number}
   */
  DEBUG: 1,

  /**
   * The log level info.
   * @type {number}
   */
  INFO: 2,

  /**
   * The log level warn.
   * @type {number}
   */
  WARN: 3,

  /**
   * The log level error.
   * @type {number}
   */
  ERROR: 4,

  /**
   * Disable all logs.
   * @type {number}
   */
  NONE: Number.MAX_VALUE,

  _logLevel: 1,
  _usingDate: true,
  _prettify: false,

  /**
   * Set the log level.
   * @param {number} logLevel The new log level.
   */
  setLogLevel: function setLogLevel(logLevel) {
    this._logLevel = logLevel;
  },

  /**
   * If date will appear in the log string or not.
   * @param {boolean} usingDate If using date or not.
   */
  setUsingDate: function setUsingDate(usingDate) {
    this._usingDate = usingDate;
  },

  /**
   * If plain objects should be printed prettified or not.
   * @param {boolean} prettify If prettify plain objects or not.
   */
  setPrettify: function setPrettify(prettify) {
    this._prettify = prettify;
  },

  /**
   * Print a debug log.
   * @param {...any} args The arguments
   */
  debug: function debug(...args) {
    if (this._checkLogLevel(1)) {
      process.stdout.write(
        this._createHeader('[DEBUG] ') + this._createbody(args),
      );
    }
  },

  /**
   * Print a info log.
   * @param {...any} args The arguments
   */
  info: function info(...args) {
    if (this._checkLogLevel(2)) {
      process.stdout.write(
        this._createHeader('[INFO] ') + this._createbody(args),
      );
    }
  },

  /**
   * Print a warn log.
   * @param {...any} args The arguments
   */
  warn: function warn(...args) {
    if (this._checkLogLevel(3)) {
      process.stdout.write(
        this._createHeader('[WARN] ') + this._createbody(args),
      );
    }
  },

  /**
   * Print a error log.
   * @param {...any} args The arguments
   */
  error: function loggerError(...args) {
    if (this._checkLogLevel(4)) {
      process.stdout.write(
        this._createHeader('[ERROR] ') + this._createbody(args),
      );
    }
  },

  /**
   * @param {string} label
   * @returns {string}
   */
  _createHeader: function _createHeader(label) {
    if (this._usingDate) {
      return `${now()} ${label}`;
    }

    return label;
  },

  /**
   * @param {any[]} args
   * @returns {string}
   */
  _createbody: function _createbody(args) {
    if (args.length > 0) {
      let data = '';
      const { length } = args;

      for (let i = 0; i < length; i++) {
        const arg = args[i];

        if (isObject(arg)) {
          if (arg instanceof Error) {
            data += arg.stack ? arg.stack : `Error: ${arg.message}`;
          } else if (this._prettify && (isArray(arg) || isPlainObject(arg))) {
            data += JSON.stringify(arg, null, 2);
          } else {
            data += JSON.stringify(arg);
          }
        } else {
          data += arg;
        }

        if (i < length - 1) {
          data += ' ';
        }
      }

      return `${data}\n`;
    }

    return '\n';
  },

  /**
   * @param {number} methodLogLevel
   * @returns {boolean}
   */
  _checkLogLevel: function _checkLogLevel(methodLogLevel) {
    return this._logLevel <= methodLogLevel;
  },
};
