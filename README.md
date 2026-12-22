# Panvee Naidu | Portfolio

A software engineering portfolio showcasing full-stack systems, applied cybersecurity, computer vision and product interfaces.

**[Visit the live portfolio](https://panveedev.vercel.app/)** · [View résumé](./Panvee_Naidu_Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/panvee-naidu-8a6430291/) · [GitHub](https://github.com/panvenaidu)

## About

Panvee Naidu is a Computer Science and Engineering undergraduate specialising in Cybersecurity at SRM University-AP, with expected graduation in May 2027. His experience includes an eight-week Salesforce Developer internship program with SmartBridge, working with Apex and Lightning Web Components.

## Selected projects

| Project | Focus | Technology |
| --- | --- | --- |
| [AeroChat](https://github.com/panvenaidu/aero-chat-realtime) | Local four-service Docker Compose orchestration for a real-time chat application. The repository publishes the infrastructure; application source is private. | Docker Compose, Node.js, Socket.IO, PostgreSQL, Redis |
| [Smart Home Automation](https://github.com/panvee/Home-Automation-Using-Voice-Command) | Voice and dashboard control with MQTT messaging, a REST bridge and energy monitoring. Devices are simulated. | Python, MQTT, REST |
| [PKCS#11 Authentication](https://github.com/panvenaidu/pkcs11-otp-authentication) | One-time-password authentication using a simulated SoftHSM cryptographic token. | C, PKCS#11, SoftHSM, MySQL |
| [Valorix](https://github.com/panvenaidu/valorix) | VALORANT analytics interface with custom charts and a typed data layer. The [live preview](https://playvalorix.vercel.app/) uses sample data pending Riot API approval. | Next.js, React, TypeScript, Tailwind CSS |
| [Crowd Detection](https://github.com/panvee/crowd-detect-ai) | Detects people, groups nearby detections and logs sustained crowd events to CSV. | YOLOv8, OpenCV |
| [Aurum](https://github.com/panvenaidu/aurum-hotel-management) | Multi-tenant hotel management with role-based portals and commission calculation. | FastAPI, React, JWT |
| [SoftSell](https://github.com/panvee/SoftSell-Software-License-Marketplace) | Responsive software-licence marketplace concept with a validated enquiry form and scripted chat. | React, Vite, Tailwind CSS |

The [portfolio](https://panveedev.vercel.app/) includes six case studies, a résumé and eight credential documents.

## Portfolio development

The site uses Vite, HTML, CSS and JavaScript. Workroom is the homepage, with a project gallery, a compact Desk view and accessible native links to case studies. The site supports reduced motion and reading without JavaScript.

### Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173/.

To build and preview the production site

```sh
npm run build
npm run check
npm run preview
```

Open http://127.0.0.1:4173/. On macOS, `Start Portfolio.command` also builds and starts the preview.

### Project structure

- `index.html` — Workroom homepage
- `projects/` — project case studies and shared styles
- `src/` — layout, interaction and motion code
- `assets/` — site artwork and favicon
- `Certs/` — credential documents
- `scripts/check.mjs` — production content and link checks
- `scrollcraft/builds/workroom/` — design brief, project facts and verification notes

Vercel builds with `npm run build` and serves `dist/` using the configuration in `vercel.json`.

## Contact

For software engineering opportunities, email [panveenaidu5@gmail.com](mailto:panveenaidu5@gmail.com).
