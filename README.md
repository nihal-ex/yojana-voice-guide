# Yojana Voice Guide

Build a Working MVP — YojanaVaani

Build a mobile-first, responsive web application named YojanaVaani — Sarkari Yojana, Ab Aapki Bhasha Mein.

Problem

Millions of Indian citizens struggle to discover and apply for government welfare schemes because government websites are complicated, text-heavy, and difficult to understand for people with limited digital literacy or English proficiency.

Solution

YojanaVaani is an AI-powered, voice-first government scheme assistant. Users can speak naturally in Hindi or their preferred language, explain their situation, and receive relevant government scheme recommendations, eligibility information, document checklists, and guided application assistance.

Target Users

- Farmers
- Daily-wage workers
- Women
- Senior citizens
- Rural and semi-urban families
- Students
- Citizens with low digital literacy

Design

Create a clean, trustworthy, accessible Indian public-service application.

Design requirements:

- Mobile-first responsive UI
- Simple navigation
- Large buttons and readable text
- Green, saffron and white accent colors, with a restrained modern design
- Hindi-first interface
- Minimal technical jargon
- Voice interaction prominently visible
- Accessible to elderly users

Main Screens

1. Welcome Screen

Show:

- YojanaVaani logo
- Tagline: "Aapki Awaaz, Aapka Adhikar"
- Language selector
- Start button
- "Speak to YojanaVaani" voice button
- Text input alternative

2. Voice Assistant

Create an interactive assistant screen with:

- Large microphone button
- Listening animation
- Voice transcription displayed as text
- Editable transcription
- Hindi conversation
- AI assistant responses
- Text-to-speech playback
- Continue conversation functionality

Use browser speech recognition where supported. If speech recognition is unavailable, provide a text input fallback and a demo mode.

3. User Profile

Collect only the minimum demo information:

- State
- District
- Age range
- Occupation
- Family income range
- Farmer status
- Landholding range if relevant
- Student status
- Family category where relevant and voluntarily provided

Do not ask for Aadhaar number, bank account number, passwords, OTPs or sensitive identity details.

4. Scheme Recommendation Engine

Create a working scheme-matching system using sample scheme data.

Include sample schemes such as:

- PM-KISAN
- Ayushman Bharat PM-JAY
- National Scholarship Portal schemes
- PMAY
- MGNREGA
- Madhya Pradesh state welfare schemes

Show scheme cards with:

- Scheme name
- Scheme benefits
- Eligibility criteria
- Required documents
- Application process
- Official website link
- Eligibility status

Eligibility statuses:

- Likely eligible
- Possibly eligible
- More information required
- Not matching current criteria

Never guarantee eligibility. Explain that eligibility must be confirmed using the official scheme guidelines.

5. Document Scanner

Allow the user to upload a sample document image.

Demonstrate OCR by extracting visible text from sample documents.

Show:

- Extracted information
- Editable fields
- Document type identification
- Missing information warnings

Use sample documents only. Do not store uploaded documents permanently.

6. Application Assistance

Create a guided application demo.

Show a sample form that can be filled using the user's previously entered profile details.

Features:

- Editable form fields
- Missing information detection
- Progress indicator
- Review information screen
- Downloadable sample application summary

Do not submit applications to real government portals. This is a prototype simulation.

7. Dashboard

Show:

- Recommended schemes
- Saved schemes
- Application checklist
- Documents required
- User progress
- Recently viewed schemes

AI Behavior

The assistant should:

- Speak in simple Hindi by default
- Understand conversational Hindi and Hinglish
- Ask one question at a time
- Avoid complicated bureaucratic language
- Explain scheme benefits clearly
- Ask follow-up questions when information is missing
- Recommend schemes based on the user's answers
- Clearly distinguish verified information from demo/sample information
- Never invent government scheme eligibility rules

Technical Requirements

- Use a modern frontend framework
- Use a simple backend if needed
- Create sample scheme data in JSON
- Build functional navigation and buttons
- Implement the scheme matching logic
- Implement editable profile information
- Implement a voice input interface
- Implement text-to-speech
- Add loading, success and error states
- Use sample/demo data
- Add a privacy notice
- Do not expose API keys in frontend code
- If an AI API is unavailable, provide a working demo mode with predefined conversations

Demo Scenario

Create a ready-to-test demo for a Madhya Pradesh farmer.

Example conversation:

User: "Main Madhya Pradesh mein rehta hoon aur ek kisan hoon. Mere paas 2 acre zameen hai."

Assistant: "Samajh gaya. Main aapke liye kisanon ki yojanaen check karta hoon. Aapki family ki approximate annual income kitni hai?"

After the user answers, show matching schemes, their benefits, eligibility conditions, required documents and application steps.

Final Goal

The application must be a working interactive prototype, not just a static homepage.

Make every important button functional. Include a complete user journey from welcome screen → voice conversation → user profile → scheme recommendations → document checklist → application assistance.

Name the application YojanaVaani throughout the UI.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://yojana-voice-guide.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ead1998e-8df2-4c3f-afd1-928d22e228b6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
