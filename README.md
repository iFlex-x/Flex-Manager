# Flex Manager

Flex Manager is a browser-based prototype for organizing AI developer tools, workspace profiles, estimated usage and configuration backups in one place.

## Features
- Dashboard with workspace summary and sample usage charts
- Tool Manager: add, connect/disconnect, search, filter and remove tools
- Account Manager: create, edit and delete profile metadata
- Usage Monitor with illustrative quota indicators and charts
- Activity Log
- JSON backup export and restore
- Local browser persistence using LocalStorage

## Run locally
No build step is required.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. For best results, use VS Code Live Server or another local static server.

The dashboard uses Chart.js and Lucide icons from public CDNs, and Google Fonts for typography. An internet connection is needed for those external assets; the core application logic and LocalStorage features run in the browser.

## Important demo limitations
- Tool connection states are simulated. No external developer tools are actually connected.
- Usage and quota numbers are illustrative sample data, not live API metrics.
- Profile records contain labels and metadata only. Do not enter passwords, API keys or access tokens.
- Data is stored locally in the current browser and is not synchronized between devices.

## Project structure
```text
Flex-Manager/
├── index.html
├── css/style.css
├── js/app.js
├── assets/icons/
├── docs/
└── README.md
```

## Technology
HTML5, CSS3, Vanilla JavaScript, LocalStorage, Chart.js, Lucide Icons.
