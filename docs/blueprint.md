# **App Name**: PillPal

## Core Features:

- User Authentication: Secure user authentication using Firebase Authentication with password and optional biometric login.
- Profile Management: Create and manage user profiles with patient name, phone number, caretaker details, stored securely in Firebase Firestore.
- Medication Scheduling: Add and schedule medications with details like name, image, schedule (morning/afternoon/night), alarm time, dosage, and reminder type. The image is stored on Firebase Storage, other details in Firestore.
- Alarm & Notifications: Trigger alarms and display full-screen notifications at scheduled times, with 'Taken' action. Alarms stop when user marks medicine as taken. Missed alarms handled and stored.
- Dose Tracking: Track medication doses, automatically marking doses as 'Taken' or 'Missed'. Display missed doses in history. Everything stored in Firebase Firestore.
- Smart Scheduling Tool: A tool powered by AI to suggest the best alarm times based on patient's data to optimize adherence to the medication schedule.
- Medication Image Recognition: Use AI to identify medicines automatically from a photo. This simplifies the step of entering medicines manually

## Style Guidelines:

- Primary color: Medical green (#3CB371), providing a sense of health and safety.
- Background color: White (#FFFFFF), providing a clean and calming backdrop.
- Secondary color: Soft grey (#D3D3D3), providing a neutral contrast.
- Alert color: Red (#FF0000), highlighting missed doses and important notifications.
- Body and headline font: 'PT Sans' for a modern, readable and accessible style suitable for all text elements.
- Use large, clear, and intuitive icons for easy navigation and understanding, especially for elderly users.
- Employ rounded cards and smooth shadows to create a soft, touch-friendly UI, ensuring an elder-friendly experience.
- Incorporate subtle animations to provide feedback on user interactions, making the app more engaging.