Overview

Himeneo is a Progressive Web App (PWA) designed for a single wedding event.

Each wedding has its own independent web app, accessible via URL and installable on mobile devices as a PWA.

All users are single wedding guests, pre-registered before the event.
There are no admin users inside the app.

Users

Single wedding guests only

One single user type

Credentials are created before the event

No role management inside the app

Core Features

Splash screen

Login

Informational welcome screen

Swipe-based match system

Match confirmation (Himeneo flame)

Matches list

1-to-1 real-time chat

Full catalog of attendees

User detail view

User Journey (in order)

Splash

Login

Informational welcome screen

Match (swipe)

Match confirmation

Connections (matches)

Chat

Catalog

User detail

Navigation

Bottom navigation with three main sections:

Match

Connections

Catalog

Platform Requirements

Progressive Web App (PWA)

Mobile-first

Installable on iOS and Android

Optimized for live event usage

Fast load and smooth interactions

Compatible with Netlify / Vercel deployments

Backend

Backend-as-a-Service (BaaS), preferably Firebase or equivalent:

Authentication (email/password)

Real-time database

Media storage

Real-time updates for matches and chats

Data Model
users

uid

email

displayName

surname

age

gender

desiredGender

insta

photoUrl

description

table

liked[] (user ids)

matched[] (user ids)

rejected[] (user ids)

createdAt

chats

id

userIds[] (always 2)

lastMessage

updatedAt

messages

senderId

text

createdAt

Design Guidelines

Brand primary color: #88304e

Secondary colors:

#f2f2eb

#977f75

#c18c86

#282b3c

Clean, elegant, emotional style

Simple and intuitive UI

Designed for short, frequent usage during the event

Development Principles

Technology-agnostic

PWA-first approach

Simplicity over abstraction

Readable and maintainable code

Easy to replicate: one wedding = one app

No overengineering

Fast iteration with Cursor

Goal

Build a reliable, elegant and joyful experience that helps wedding guests connect naturally during the event.

---

## Setup y Desarrollo

### Prerrequisitos

- Node.js 18+ y npm/pnpm/yarn

### Instalación

```bash
npm install
```

### Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### Build para Producción

```bash
npm run build
```

### Preview del Build

```bash
npm run preview
```

### Linting y Formato

```bash
npm run lint
npm run format
```

## Stack Técnico

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Routing**: React Router
- **Estilos**: Tailwind CSS
- **PWA**: Vite Plugin PWA (Service Workers automáticos)
- **Backend**: Firebase (pendiente de implementación)

## Estructura del Proyecto

Ver la estructura completa en la propuesta inicial del proyecto.

## Notas

- Los iconos PWA deben agregarse en `public/icons/` (icon-192x192.png, icon-512x512.png, apple-touch-icon.png)
- Las variables de entorno de Firebase se configurarán en `.env` (ver `.env.example`)