# Quiz App — Web + Mobile

A deploy-ready starter implementation for the requested MCQ quiz workflow.

## Features
- Student registration/login with JWT
- One-time quiz attempt enforcement on the server
- One question per screen with Previous/Next
- Mandatory completion before submission
- Immediate score/result
- Detailed result email via Nodemailer, sent to the admin on every submission
- Admin dashboard at `/admin` showing every registered student, their status, and score, with a per-student answer sheet
- Question import from a simple `.json` file
- Responsive web app
- React Native/Expo mobile app using the same API

## Admin dashboard
Visit `/admin` on the deployed web app (e.g. `https://yourapp.com/admin`) and log in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` set in the backend `.env`. This is separate from student logins - there is only one admin account, configured entirely through environment variables (no database record).

## Important
You still need to provide:
1. The client's actual MS Word question bank.
2. MongoDB connection string.
3. SMTP/email credentials for sending reports.
4. Production API URL.
5. App store credentials if publishing the Android/iOS app.

The source is functional, but deployment and real credentials cannot be completed without those external accounts/details.

## Run backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

## Run web
```bash
cd web
npm install
cp .env.example .env
npm run dev
```

## Run mobile
```bash
cd mobile
npm install
cp .env.example .env
npx expo start
```

Expo supports Android, iOS and web from the same project setup. See the official Expo documentation:
https://docs.expo.dev/

## Import questions
Edit `backend/data/questions.json`, then:
```bash
cd backend
npm run import:questions
```

Expected JSON:
```json
[
  {
    "question": "What is 2 + 2?",
    "options": {"A":"3","B":"4","C":"5","D":"6"},
    "correctAnswer": "B"
  }
]
```

## Production notes
- Set a strong JWT_SECRET.
- Set a strong ADMIN_PASSWORD - this is the only thing protecting the admin dashboard.
- Use HTTPS.
- Use a production MongoDB database.
- Configure SMTP credentials.
- Change `CLIENT_URL` to the deployed web URL.
- For mobile, set `EXPO_PUBLIC_API_URL` to the deployed API URL.
