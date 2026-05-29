
# Firebase Setup Guide

## 1. Create Firebase Project

Open:
https://console.firebase.google.com

Create Project:
- Smart Grocery Family

---

## 2. Enable Authentication

Go To:
Authentication -> Sign In Method

Enable:
- Email/Password

---

## 3. Create Firestore Database

Go To:
Firestore Database

Click:
Create Database

Select:
- Start in test mode

---

## 4. Get Firebase Config

Project Settings -> General -> Web App

Copy:

const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};

Paste into:
firebase.js

---

## 5. Firestore Rules

Paste:

rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    match /families/{familyId}/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}

---

## 6. Run Project

Install VS Code Extension:
- Live Server

OR

Python:

python -m http.server 8000

Open:
http://localhost:8000

---

## 7. Features Included

- Family Admin Login
- Family PIN Join
- Firebase Authentication
- Firestore Realtime Sync
- Shared Items
- Shared Trips
- Quick Mark Button
- Submit Selected Items
- Multi User Sync

---

## 8. Recommended Next Upgrades

- Android APK using Capacitor
- Push Notifications
- Offline Cache
- Barcode Scanner
- Voice Add Item
- Expense Analytics
- OCR Bill Scan
