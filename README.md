# Marine OS

## Deploy the existing GitHub repo on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/import)

Choose the existing `goofygooberr60-boop/marine-OS` repository, then click **Deploy**. The repository already contains the Vercel settings: it serves the Marine OS app from `marine-OS-full/public` and routes the browser proxy and WebSocket traffic through the included Node.js function. No build settings or environment variables need to be entered.

The first time, Vercel may ask you to sign in and connect GitHub. Once the project is linked, pushes to the connected branch trigger new deployments automatically.

The proxy function is configured for Vercel's 300-second maximum request duration. Long-running browser connections may need to reconnect when that limit is reached.
