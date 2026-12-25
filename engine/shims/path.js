// path-browserify is Node's own POSIX path module, packaged for browsers.
import path from './path-browserify.cjs'
export const { basename, delimiter, dirname, extname, isAbsolute, join, normalize, relative, resolve, sep } = path
export const posix = path
export default path
