# VYBE Android Video Call App

VYBE is a full-stack, real-time 1-to-1 video calling application. It includes an Expo/React Native frontend and a Node.js/Express backend with MongoDB, JWT authentication, Socket.IO signaling, and WebRTC media streaming.

## Project Structure

```text
android video call app/
├── frontend/          Expo/React Native application
│   ├── src/app/       Expo Router screens and layouts
│   ├── src/components/ Reusable UI and VYBE components
│   ├── src/context/   Authentication and call state
│   ├── src/hooks/     WebRTC, theme, and ringtone hooks
│   ├── src/services/  REST API and Socket.IO clients
│   └── assets/        Images and application assets
└── backend/           Express and Socket.IO API
    └── src/
        ├── config/    MongoDB configuration
        ├── controllers/ Authentication and user operations
        ├── middleware/ Auth, validation, rate limiting, errors
        ├── models/    MongoDB/Mongoose models
        ├── routes/    REST API routes
        ├── services/  Socket.IO and call signaling
        └── utils/     Validation and logging
```

## Features

- Email/password registration and login
- JWT-based authentication with a seven-day session
- Persistent frontend login using AsyncStorage
- User search and online/offline presence
- Incoming, outgoing, accepted, declined, cancelled, and ended call states
- Socket.IO call signaling
- WebRTC camera and microphone streaming
- Remote and local video views
- Microphone mute and camera enable/disable controls
- Incoming and outgoing call sounds
- Recent call history
- Profile and account screens
- Responsive Expo UI with glass-style components
- Backend health check endpoint
- Helmet security headers and API rate limiting

## Technology Stack

### Frontend

- Expo SDK 58
- React 19
- React Native 0.88
- Expo Router
- TypeScript
- React Native WebRTC
- Socket.IO Client
- Expo Camera
- AsyncStorage
- Expo Linear Gradient and Vector Icons

### Backend

- Node.js with ES modules
- Express 5
- Socket.IO 4
- MongoDB and Mongoose
- JSON Web Tokens
- bcryptjs
- Zod
- Helmet
- CORS
- Morgan
- express-rate-limit

## Prerequisites

- Node.js and npm
- MongoDB Atlas or a local MongoDB server
- Android Studio and an Android emulator, or a physical Android device
- A development build or compatible Expo environment for native WebRTC

Expo Go may not provide all native WebRTC functionality; use an Expo development build or a native build for call testing.

## Backend Setup

1. Open the backend directory:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in `backend/`:

   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://127.0.0.1:27017/vybe
   JWT_SECRET=replace_with_a_long_random_secret
   FRONTEND_URL=http://localhost:8081
   ```

4. Start the backend:

   ```bash
   npm run dev
   ```

   The API is normally available at `http://localhost:5000`.

## Frontend Setup

1. Open the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the backend URL.

   The frontend reads `EXPO_PUBLIC_API_URL` first. If it is not set, it uses:

   - Android: `http://10.42.97.233:5000`
   - Other platforms: `http://localhost:5000`

   Create `frontend/.env` for a local or deployed backend:

   ```env
   EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:5000
   ```

   For a physical Android device, replace `YOUR_COMPUTER_IP` with your development computer's LAN IP. `localhost` normally points to the phone itself, not the computer.

4. Start Expo:

   ```bash
   npm start
   ```

   Or run a platform-specific command:

   ```bash
   npm run android
   npm run web
   ```

## Running on Android

1. Start MongoDB and the backend.
2. Ensure the backend is reachable from the Android device or emulator.
3. Set `EXPO_PUBLIC_API_URL` to the correct address.
4. Start Expo and open the app on Android.
5. Allow camera and microphone permissions.
6. Register two test accounts, sign in on two devices/emulators, and initiate a call.

For Android emulator use, the default LAN address may need replacement with the host address reachable by the emulator. A development build is recommended for WebRTC.

## REST API

All protected endpoints require a valid JWT bearer token.

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a user |
| POST | `/api/auth/login` | Public | Log in |
| POST | `/api/auth/logout` | Protected | Log out |
| GET | `/api/auth/me` | Protected | Get the current user |

### Users

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/users/me` | Protected | Get current user |
| PATCH | `/api/users/me` | Protected | Update profile fields |
| GET | `/api/users/search?q=` | Protected | Search users |
| GET | `/api/users/calls` | Protected | Get recent call history |

### System

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | API status |
| GET | `/health` | Server, database, uptime, and environment status |
| GET | `/api/welcome` | Connectivity check |

## Socket.IO Events

The socket connection is authenticated using the JWT.

### Client to server

- `call:initiate`
- `call:accept`
- `call:reject`
- `call:cancel`
- `call:end`
- `webrtc:offer`
- `webrtc:answer`
- `webrtc:ice-candidate`

### Server to client

- `presence:update`
- `user:online`
- `user:offline`
- `call:incoming`
- `call:ringing`
- `call:accepted`
- `call:rejected`
- `call:ended`
- `call:cancelled`
- `call:peer_disconnected`
- `call:error`

## Data Models

### User

The user model stores:

- Name
- Email
- Password hash
- Avatar
- Bio
- Online status
- Socket ID
- Last seen timestamp

### Call

The call model stores:

- Caller
- Receiver
- Call type
- Status
- Duration
- Started and ended timestamps

## Commands

### Frontend

```bash
npm start
npm run android
npm run ios
npm run web
npm run lint
```

### Backend

```bash
npm start
npm run dev
```

## Configuration Notes

- Camera and microphone permissions are declared in `frontend/app.json`.
- The frontend API address is defined in `frontend/src/services/api.ts`.
- Socket.IO uses the same API base URL as the REST client.
- WebRTC uses Google STUN servers:
  - `stun:stun.l.google.com:19302`
  - `stun:stun1.l.google.com:19302`
  - `stun:stun2.l.google.com:19302`
- A TURN server is not currently configured, so calls may fail across restrictive NAT/firewall networks.
- The backend currently allows permissive CORS fallback behavior and should be tightened before production deployment.

## Known Integration Considerations

- The backend login/register controller currently sets an HTTP-only cookie but does not return the JWT in the JSON response, while the frontend expects `res.token`. The frontend login flow therefore needs to be aligned with the backend (return the token or use a cookie-compatible session flow).
- The frontend development URL is currently hard-coded as a fallback and may need to match the machine/network used for testing.
- The frontend's native WebRTC implementation requires a development/native build rather than relying on Expo Go.
- The profile edit button and several profile settings are UI placeholders and are not yet backed by working update actions.
- Local Socket.IO presence is stored through MongoDB and is not intended for a multi-instance server deployment without a shared adapter.
- Production deployment should use HTTPS/WSS, a secure random JWT secret, MongoDB access controls, production CORS restrictions, and a TURN server.

## Troubleshooting

### Backend cannot connect

- Confirm MongoDB is running.
- Confirm `MONGODB_URI` is set correctly.
- Confirm `JWT_SECRET` is set.
- Inspect backend logs for startup errors.

### Frontend cannot reach backend

- Confirm the backend is running.
- Confirm `EXPO_PUBLIC_API_URL` is reachable.
- On a physical device, use the computer's LAN IP instead of `localhost`.
- Ensure Android/emulator firewall rules allow the backend port.

### Camera or microphone unavailable

- Confirm app permissions are granted.
- Rebuild or use a development build with native WebRTC support.
- Test on a physical Android device if the emulator has limited camera support.

### Calls do not connect

- Confirm both users are signed in and connected to Socket.IO.
- Confirm both devices can reach the backend.
- Confirm WebRTC/ICE signaling is not blocked.
- Add a TURN server for restrictive NAT or corporate networks.

## License

See the license files included in the project.
