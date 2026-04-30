# Cellar Concept AI Sales Assistant Demo

A responsive demo web application for a wine distribution sales assistant.

## Features

- WhatsApp-style chat interface
- Rule-based AI sales assistant flow
- Lead capture and storage in-memory
- Order summary simulation
- CRM-style dashboard for leads
- React + Tailwind frontend
- Node.js + Express backend

## Setup

### 1. Install backend dependencies

```powershell
cd "c:\Vibudh\Development\Demo Applications\wine-chatbot\backend"
npm install
```

### 2. Install frontend dependencies

```powershell
cd "c:\Vibudh\Development\Demo Applications\wine-chatbot\frontend"
npm install
```

### 3. Start both servers

Open two terminals.

Terminal 1:
```powershell
cd "c:\Vibudh\Development\Demo Applications\wine-chatbot\backend"
npm start
```

Terminal 2:
```powershell
cd "c:\Vibudh\Development\Demo Applications\wine-chatbot\frontend"
npm run dev
```

Then open the frontend URL shown by Vite, usually `http://localhost:5173`.

## API Endpoints

- `POST /chat` — returns bot response
- `POST /lead` — save lead
- `GET /lead` — fetch all leads
- `PUT /lead/:id` — update lead status

## Notes

- No real database is used. Data is stored in memory for the demo.
- The mock chat flow is rule-based and ideal for client presentation.
