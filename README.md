# SwiftParcel Courier Booking & Tracking

SwiftParcel is a React + Vite frontend and an Express + MongoDB/Mongoose REST API for booking and tracking courier parcels. Use your own name, choices, measurements, and screenshots in your final submission, and be prepared to explain every part of the implementation at viva.

## Requirements

- Node.js 20+ and npm
- MongoDB Community Server running locally, or a MongoDB Atlas cluster
- Git, a browser, and Postman or Thunder Client

## Project layout

```text
SwiftParcel/
  backend/
    cache/ config/ events/ listeners/ middleware/ models/ routes/ scripts/ utils/
    server.js
  frontend/
    src/components/ src/context/ src/pages/
  .env.example
```

## Setup and run

1. Open a terminal in the `SwiftParcel` folder.
2. Install both application dependencies:

   ```powershell
   npm install --prefix backend
   npm install --prefix frontend
   ```

3. Configure the backend environment. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`. Do not commit `.env`. For Atlas, create a database user, allow your current IP in Network Access, and paste the driver connection string as `MONGO_URI`.
4. Configure the frontend environment. Copy `frontend/.env.example` to `frontend/.env.local`. Set `VITE_API_URL` to the backend API base URL (default `http://localhost:5000/api/v1`).
5. Start MongoDB, then seed the three sample hubs:

   ```powershell
   npm run seed --prefix backend
   ```

6. Start the API in one terminal:

   ```powershell
   npm start --prefix backend
   ```

   It connects to MongoDB before listening. Confirm `http://localhost:5000/api/v1/health` returns JSON.
7. Start the frontend in another terminal:

   ```powershell
   npm run dev --prefix frontend
   ```

   Open the Vite URL printed in the terminal (usually `http://localhost:5173`).
8. Register a customer from the login screen, sign in, book a parcel, and view it on **My parcels**.

### Agent account

The public registration endpoint intentionally always creates a `customer`, even if a client tries to submit a different role. To test the agent page, register a separate account, then use MongoDB Compass or `mongosh` to update only that account's `role` to `agent` in the `Customer` collection. Sign out and sign in with that account. The login token will then contain the agent role. Do not expose or return password hashes.

### Seed data

`npm run seed --prefix backend` adds three hubs and is safe to repeat. It creates operational Anand and Vadodara hubs plus a non-operational Ahmedabad hub. A parcel may only be booked from an operational hub.

## API endpoints

All endpoints are under `/api/v1`. Protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/hubs` | Public |
| PATCH | `/hubs/:id` | Agent |
| POST | `/parcels` | Customer |
| GET | `/parcels/my` | Customer |
| PATCH | `/parcels/:id/cancel` | Owner |
| PATCH | `/parcels/:id/status` | Agent |

Unknown routes and errors return structured JSON. Parcel status moves forward in the order `booked → in-transit → out-for-delivery → delivered`. Only booked parcels can be cancelled. Express pricing is calculated on the server as `round((50 + 20 × weightKg) × 1.5)`; standard pricing omits the multiplier.

## Testing with Postman / Thunder Client

1. `POST /api/v1/auth/register` with `{ "name": "Your Name", "email": "you@example.com", "password": "your-password", "phone": "..." }`.
2. `POST /api/v1/auth/login` with email/password. Copy `token` from the response.
3. `GET /api/v1/hubs`; note a hub `_id` and use an operational one in the booking test.
4. `POST /api/v1/parcels`, with Bearer token and JSON such as:

   ```json
   {
     "originHubId": "PASTE_OPERATIONAL_HUB_ID",
     "destinationCity": "Surat",
     "weightKg": 2,
     "serviceType": "express",
     "charge": 1
   }
   ```

   Expected status is `201`; the server ignores submitted `charge` and returns ₹135 for this example. Save the returned parcel id and tracking id.
5. `GET /api/v1/parcels/my` with the customer token; capture the response and verify the newest parcel and populated hub.
6. `PATCH /api/v1/parcels/:id/cancel` with the same token while status is `booked`. Try again to see the non-booked `400`. For the owner check, log in as a different customer and use the first parcel id; expect `403`.
7. For invalid-data evidence, submit an invalid weight (for example `0`) or a non-operational hub id; capture the `400` JSON. A duplicate registration email should return `409`.
8. A 401 test: call `/parcels/my` with no token or an expired token. An unknown endpoint should return `404`.
9. Create an agent user by changing its stored role in MongoDB, sign in again to get a role-bearing token, then test `PATCH /api/v1/hubs/:id` and `PATCH /api/v1/parcels/:id/status`.

## Task 2: lazy-load and frontend measurement evidence

`AgentPanel` is imported with `React.lazy()` and rendered under `Suspense`. To collect your required production evidence:

1. Run `npm run build --prefix frontend` and capture the output showing the separate `AgentPanel` chunk.
2. Record the **main entry JS asset** and its exact raw size from the output or `frontend/dist/assets` in the “After” row below. To make a genuine “Before” measurement, temporarily switch the route to a normal static import in a separate local copy/branch and build it; record that result, then restore the lazy import and build again. Do not submit invented or estimated sizes as measurements.
3. Run the frontend (`npm run dev --prefix frontend`), open DevTools → Network, select **Slow 3G**, clear the log, and load a non-agent route. Capture the network list; navigate to `/agent` and capture the `AgentPanel` chunk request appearing only then. Sign in with an agent account so the route is allowed.
4. Save screenshots in your report directory and label them clearly.

| Build | Main JS entry asset | Raw size | Gzip size | Evidence |
|---|---|---:|---:|---|
| Before lazy loading (eager baseline) | `index-C3VuTl7x.js` | 193.96 kB | 63.57 kB | Capture your local baseline output |
| After lazy loading | `index-BLaX-79r.js` | 194.71 kB | 63.99 kB | Capture your local lazy build output |

This minimal AgentPanel is only 0.67 kB raw (0.35 kB gzip), so Vite creates a separate deferred chunk but the lazy-loader overhead makes this particular entry bundle slightly larger. The purpose of the required Network evidence is to show that the AgentPanel chunk itself is not requested until `/agent` is opened; record your own build output because hashes and sizes vary by environment.

## Task 3: Richardson Maturity Model

**Level 2 (HTTP verbs and resources):** the API exposes resource-oriented URLs and uses GET, POST, and PATCH with meaningful status codes.  
It does not implement HATEOAS links, so it does not reach Level 3.

## Task 5: measured cache and background-work evidence

For cache timing, call `GET /api/v1/hubs` six times in Postman. Use the first request after startup or cache invalidation as a `MISS`, then record three `MISS` and three `HIT` request durations (clear/invalidate between MISS samples, e.g. by calling the agent hub toggle between samples). Record the `X-Cache` response header and Postman's exact duration for each request. Compute the arithmetic average for each group. Do not reuse the example placeholder values as measurements.

| Sample | X-Cache | Response time (ms) |
|---|---|---:|
| MISS 1 | MISS | Fill from Postman |
| MISS 2 | MISS | Fill from Postman |
| MISS 3 | MISS | Fill from Postman |
| **MISS average** |  | **(sum of three MISS values) / 3** |
| HIT 1 | HIT | Fill from Postman |
| HIT 2 | HIT | Fill from Postman |
| HIT 3 | HIT | Fill from Postman |
| **HIT average** |  | **(sum of three HIT values) / 3** |

**Interpretation:** Compare the two measured averages here; a cache hit should avoid a MongoDB query and is expected to have lower response time, though local measurements can vary.

For the asynchronous notification evidence, book a parcel while watching the backend terminal. Capture the `[POST] ... [201] [...]` requestLogger line and `[NOTIFY] start` / `[NOTIFY] done` lines. The simulated notification waits two seconds and the HTTP response is sent without awaiting that delay.

**Scaling analysis (3 instances):** `node-cache` is process-local, so each instance can return different cached hub state and invalidating one instance does not invalidate the other two. Replace it with a shared cache such as Redis and publish invalidations centrally. The in-process EventEmitter only reaches listeners in the process that handled the booking, so use a durable shared queue/broker (for example RabbitMQ, Redis Streams, or Kafka) and independent workers. Keep API instances stateless: shared state and work coordination belong in external services, not instance memory.

## Submission checklist

- [ ] Confirm the required repo name with the exam instructions: `itue301-exam-[roll-number]-[batch]` (example for this roll number, if applicable: `itue301-exam-24IT085-[batch]`).
- [ ] Check that `.env` and credentials are not staged. Commit `.env.example`, not real secrets.
- [ ] Verify `README.md` has your actual size and response-time measurements, averages, and analysis.
- [ ] Capture all required screenshots: MyParcels cards/status/filter, successful `POST /parcels` (201), Task 4 `400` or `409`, build chunk output, Slow 3G lazy chunk request, cache `X-Cache: MISS` and `HIT`, request log before notification done, and MongoDB Compass showing a saved Parcel.
- [ ] Make the repository public and push your final code. Record the public GitHub URL and final commit SHA.
- [ ] Compile the evidence screenshots and brief observations into `[YourRollNo]_SetA_Report.pdf`.
- [ ] Submit both repository URL + commit SHA and the PDF using the faculty Google Form before the exam window closes.
- [ ] Practise explaining auth flow, schema validation, price calculation, role authorization, cache invalidation, lazy loading, and asynchronous notification behavior.
