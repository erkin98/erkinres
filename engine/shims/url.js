// In a browser a module's address is its URL path, which is also what the grammar is fetched by.
export const fileURLToPath = (url) => decodeURIComponent(new URL(url).pathname)
