# MealMesh

Food delivery platform built as a TypeScript microservices project.

Customers can browse restaurants, add items to a cart and pay online. Sellers manage their menu and incoming orders, riders accept and deliver orders, and admins verify new restaurants and riders. Services communicate over HTTP for internal calls and RabbitMQ for asynchronous events, while Socket.IO keeps order status up to date in the browser.

**Stack:** Node.js, TypeScript, Express 5, Mongoose, MongoDB, RabbitMQ, Socket.IO, React 19, Vite, Tailwind CSS, Leaflet.

## Features

- **Customers** — Google login, restaurant browsing, menu and cart, saved addresses, Razorpay/Stripe checkout, live order tracking and order history.
- **Sellers** — restaurant profile and menu management, order inbox, payment status, marking orders ready for a rider.
- **Riders** — profile and availability, nearby delivery notifications, accept/pick up/deliver flow.
- **Admins** — verify restaurants and riders, and inspect platform data from the admin page.

## Architecture

```
React client (Vite)
   │  HTTP + Socket.IO
   ├── auth ──────────────── Google OAuth, JWT, roles
   ├── restaurant ────────── restaurants, menu, cart, orders
   ├── utils ─────────────── Cloudinary uploads, Razorpay, Stripe
   ├── realTime ──────────── Socket.IO rooms and order updates
   ├── rider ─────────────── rider profile, availability, deliveries
   └── admin ─────────────── verification endpoints
        │
        └── RabbitMQ (payments, order-ready, rider events)
```

Internal service-to-service requests require the `x-internal-key` header, checked against `INTERNAL_SERVICE_KEY`.

## Services

| Service | Port | Responsibility |
| --- | --- | --- |
| `auth` | 5000 | Google login, JWT, user roles |
| `restaurant` | 5001 | Restaurants, menu, cart, address, orders |
| `utils` | 5002 | Cloudinary uploads, Razorpay and Stripe |
| `realTime` | 5003 | Socket.IO order updates |
| `rider` | 5004 | Rider profile, availability, deliveries |
| `admin` | 5005 | Verify restaurants and riders |
| `client` | 5173 | React web app |

## Prerequisites

- Node.js 22+
- MongoDB running locally, or a connection string you can reach
- RabbitMQ
- Accounts and API keys for Google OAuth, Cloudinary, Razorpay and Stripe

A quick local start with Docker:

```bash
docker run -d --name mealmesh-mongo -p 27017:27017 mongo:7
docker run -d --name mealmesh-rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

The RabbitMQ management UI is available at `http://localhost:15672` (guest / guest).

## Setup

1. Install dependencies in each folder (`services/auth`, `restaurant`, `utils`, `realTime`, `rider`, `admin`, `client`):

```bash
npm install
```

2. Copy the example env file in each folder and fill in the values:

```bash
cp .env.example .env
```

3. Build once, then start each backend service from its own folder:

```bash
npm run build
npm run dev
```

`dev` runs TypeScript in watch mode plus `node --watch` on the compiled output. For a production-style run use `npm start` after `npm run build`.

4. Start the client with `npm run dev` and open `http://localhost:5173`.

## Environment Variables

- Set `DB_NAME=MealMeshDB` for the admin service so it uses the same database as the other services.
- Add `http://localhost:5173` as an authorized JavaScript origin in Google Cloud Console.
- `VITE_*` variables are bundled into the browser build, so never put server secrets in the client.

## Order Flow

1. Customer places an order and pays; `utils` verifies the payment and publishes `PAYMENT_SUCCESS` to `PAYMENT_QUEUE`.
2. `restaurant` consumes the event, marks the order paid and shows it to the seller.
3. Seller marks the order `ready_for_rider`; `ORDER_READY_FOR_RIDER` is published to `ORDER_READY_QUEUE`.
4. `rider` finds nearby riders and notifies them over Socket.IO.
5. Rider accepts, picks up and delivers. Status changes reach the customer, seller and rider through `realTime` rooms.

## Folder Structure

```
MealMesh/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── public/
└── services/
    ├── auth/
    ├── restaurant/
    ├── utils/
    ├── realTime/
    ├── rider/
    └── admin/
```

Each service has `src/` (TypeScript) and `dist/` (compiled output). The client is a single Vite app that serves the customer, seller, rider and admin views.

## Notes

- Login is Google-only.
- New restaurants and riders start with `isVerified: false`.
- To use the admin panel, set a user's `role` to `"admin"` in the `users` collection and log in again.
- For local testing you can also set `isVerified: true` on a document directly in MongoDB.
- All services read configuration from `.env`; the repo only commits `.env.example` files.

## Troubleshooting

- **Service exits on startup** — check MongoDB and RabbitMQ are reachable, and that every variable referenced in `src/config` is present in `.env`.
- **Uploads fail** — the three `CLOUDINARY_*` variables are required by `utils`.
- **Payments never update the order** — confirm `PAYMENT_QUEUE` matches between `utils` and `restaurant`, and that the consumer is running.
- **Socket updates missing** — check the client connects to port `5003` and the JWT secret matches the other services.
- **401 on internal calls** — `INTERNAL_SERVICE_KEY` (and `VITE_INTERNAL_SERVICE_KEY` in the client) must be identical.
