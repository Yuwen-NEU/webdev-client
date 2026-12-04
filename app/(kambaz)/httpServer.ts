// Base URL for Kambaz API requests.
//
// Deployed (NEXT_PUBLIC_HTTP_SERVER is an https:// URL): requests go to
// /backend on this same site, and next.config.ts forwards them to the API.
// The session cookie is then first-party, so browsers that block third-party
// cookies (Safari, private/incognito windows) keep users signed in.
//
// Local (http://localhost:4000): the browser calls the API directly.
const API = process.env.NEXT_PUBLIC_HTTP_SERVER ?? "";
export const HTTP_SERVER = API.startsWith("https://") ? "/backend" : API;
