# PhishGuard dashboard

The React dashboard runs on Vite. Use Node.js 24 LTS and start the local API from the [repository root](../README.md#local-development).

```sh
npm ci
npm run dev
npm run lint
npm run build
```

The dev server defaults to `http://localhost:5173` and sends scans to the local API. Copy [.env.example](.env.example) to `.env.local` if you need another backend. Set `VITE_API_URL` before building to override the checked-in production endpoint. Any values prefixed with `VITE_` are public.
