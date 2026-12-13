# House of Drip Production Setup

## Required Secrets

### Server

Set these in the hosting environment:

- `PORT`: server listen port, commonly `5001` or a platform-provided port
- `MONGODB_URI`: MongoDB Atlas or production MongoDB connection string
- `CLIENT_URL`: public frontend origin, such as `https://www.houseofdrip.com`
- `JWT_SECRET`: long random secret used to sign admin sessions
- `STRIPE_SECRET_KEY`: Stripe live or test secret key
- `STRIPE_WEBHOOK_SECRET`: Stripe webhook signing secret
- `NODE_ENV=production`

Do not commit real secrets.

### Frontend

Set these before building:

- `VITE_PORT=3000` for local development only
- `VITE_API_PROXY_TARGET=http://localhost:5001` for local development only
- `VITE_GA_MEASUREMENT_ID=G-...` only when analytics are approved

When frontend and backend are hosted on different domains, set `CLIENT_URL` to the exact frontend origin and configure the frontend API base or reverse proxy to the backend domain.

## HTTPS and Security

- Use HTTPS for frontend and API origins.
- Configure the exact frontend domain in `CLIENT_URL`.
- Use MongoDB Atlas network/IP restrictions.
- Use Stripe live keys only in production.
- Rotate `JWT_SECRET` if it is ever exposed.
- Store media uploads on durable object storage for horizontally scaled deployments.

## Health Check

`GET /api/health` should return API status and MongoDB connection state.
