# 🍽 Calorie Tracker — by Yuvraj

[Open NutriTrack Pro on Vercel](https://calorie-tracker-six-gold.vercel.app)

## Daily records and AI food lookup

Open **Account** for passwordless email sign-in when the account backend is configured. Account records are private to the signed-in user. For AI estimates, select **On this device** to run Qwen2.5-0.5B in a WebGPU browser without an API key. The first run requires a large model download. Check the serving and calorie estimate before adding it.

Use **Save or replace device record** and **Load device record** to keep daily history in this browser without an account. Choose **On this device** in meal photo logging to recognize Food-101 dishes without a cloud key. The first scan downloads the model. Check the suggested dish and portion, and enter nutrition from a label when a food is missing.

Use [email sign-in and daily records](calorie-pro/DAILY_RECORDS.md) to save and reload a dated record. Use **Estimate a food with AI** for foods and snacks missing from the catalog. Enter a portion and confirm the estimate before logging.

## Meal photo logging

In the existing tracker, open a meal card and select **Capture or upload a meal photo**. Review the detected foods and serving estimates before logging. Nutrition values come from the existing food catalog. See the [photo setup guide](calorie-pro/PHOTO_SETUP.md) for the `calorie-pro` deployment.

A full-stack calorie tracking web app built from C++ project.

## Tech Stack
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Food DB**: 100+ Indian foods (from your original C++ data)

## Features
- ✅ BMI Calculator with calorie limit recommendation
- ✅ 5 meal slots: Breakfast, Morning Snack, Lunch, Evening Snack, Dinner
- ✅ Live food search with autocomplete
- ✅ Quantity selection (1–5×)
- ✅ Healthier alternative suggestions
- ✅ Real-time calorie progress bar
- ✅ Daily summary with meal breakdown

## How to Run

### 1. Install dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 2. Start the backend server
```bash
cd server
node index.js
# Runs on http://localhost:3001
```

### 3. Start the frontend (in a new terminal)
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

### 4. Open in browser
Go to **http://localhost:5173**

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/bmi | Calculate BMI and calorie limit |
| GET | /api/foods?q= | Search food database |
| GET | /api/foods/:name | Get single food item |
| POST | /api/suggest | Get healthier alternative |
| POST | /api/analyze | Analyze full day's meals |

## Project Structure
```
calorie-tracker/
├── server/
│   ├── index.js        # Express API server
│   └── package.json
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── components/
│   │       ├── BMIScreen.jsx
│   │       ├── TrackerScreen.jsx
│   │       └── SummaryScreen.jsx
│   ├── vite.config.js
│   └── package.json
└── README.md
```
