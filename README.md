# ChemUp — Chemistry Upbound

Chemistry without the boundaries.

ChemUp is a free, student-run platform of chemistry courses, mini lectures and worked problem sets in English and Turkish.

Live site: https://chemistryupbound.org

## Features
- Animated 3D image spiral on the home page
- Courses with downloadable PDF problem sets
- Mini lectures and a resources library
- Sign up / log in (Supabase) with a personal account page
- Sign-up notifications sent to a private Discord channel

## Tech
Vite, vanilla JavaScript, Three.js, Lenis, GSAP, Supabase

## Run locally
    npm install
    npm run dev

## Build
    npm run build

## Structure
- `index.html`, `courses.html`, `course.html`, `resources.html`, `mini-lectures.html`, `auth.html`, `account.html`: pages
- `src/data.js`: courses, lessons and FAQs
- `src/config.js`: Supabase URL and public key
- `public/pdfs/`: lesson PDFs
- `public/images/`: spiral images

## Contact
chemistryupbound@gmail.com
