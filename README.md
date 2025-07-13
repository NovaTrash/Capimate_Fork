# Capimate 💰

Eine moderne, webbasierte Anwendung für persönliches Finanzmanagement, die Ihnen hilft, Ihre Finanzen zu überwachen, Budgets zu verwalten und Sparziele zu erreichen.

## 🎯 Projektübersicht

Capimate ist eine Full-Stack-Webanwendung, die entwickelt wurde, um Ihnen eine umfassende Kontrolle über Ihre persönlichen Finanzen zu geben. Mit intuitiven Dashboards, detaillierten Analysen und intelligenten Empfehlungen macht Capimate die Finanzverwaltung einfach und effektiv.

### Hauptfunktionen

- **📊 Dashboard & Analysen**: Übersichtliche Visualisierung Ihrer Finanzlage mit interaktiven Charts
- **💳 Transaktionsverwaltung**: Einfache Eingabe und Kategorisierung von Einnahmen und Ausgaben
- **📁 CSV-Import**: Massenimport von Transaktionen über CSV-Dateien
- **💡 Budget-Tracking**: Erstellen und verfolgen Sie Budgets für verschiedene Kategorien
- **🎯 Sparziele**: Definieren und überwachen Sie Ihre Sparziele
- **🔍 Intelligente Empfehlungen**: Erhalten Sie personalisierte Finanzempfehlungen
- **👤 Benutzerverwaltung**: Sichere Registrierung und Anmeldung
- **🌐 Mehrsprachigkeit**: Unterstützung für mehrere Sprachen

## 🚀 Quickstart-Anleitung

### Voraussetzungen

Stellen Sie sicher, dass die folgenden Tools auf Ihrem System installiert sind:

- **Node.js** (Version 18.x oder höher) - [Download](https://nodejs.org/)
- **npm** (wird mit Node.js geliefert) oder **yarn**
- **Docker** und **Docker Compose** - [Download](https://www.docker.com/)
- **Git** - [Download](https://git-scm.com/)

### Installation und Setup

1. **Repository klonen**
   ```bash
   git clone https://github.com/dele1907/capimate.git
   cd capimate
   ```

2. **Dependencies installieren**
   ```bash
   npm install
   ```

3. **Backend-Services starten (PostgreSQL-Datenbank)**
   ```bash
   npm run backend:docker
   ```

4. **Backend-Server starten**
   ```bash
   npm run backend:dev
   ```

5. **Frontend-Entwicklungsserver starten** (in einem neuen Terminal)
   ```bash
   npm run frontend:dev
   ```

6. **Datenbank mit Testdaten befüllen** (optional)
   ```bash
   npm run backend:seed
   ```

### Zugriff auf die Anwendung

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Dokumentation**: http://localhost:3000/api

### Verfügbare Scripts

```bash
# Backend
npm run backend:dev          # Backend im Entwicklungsmodus starten
npm run backend:build        # Backend für Produktion bauen
npm run backend:test         # Backend-Tests ausführen
npm run backend:docker       # Docker-Services starten
npm run backend:docker:stop  # Docker-Services stoppen

# Frontend
npm run frontend:dev         # Frontend im Entwicklungsmodus starten
npm run frontend:build       # Frontend für Produktion bauen
npm run frontend:test        # Frontend-Tests ausführen

# Code-Qualität
npm run lint                 # Code linting
npm run format               # Code formatierung

# End-to-End Tests
npm run e2e                  # E2E-Tests mit Playwright ausführen
```

## 📁 Ordnerstruktur

```
capimate/
├── apps/                          # Hauptanwendungen
│   ├── backend/                   # NestJS API Server
│   │   ├── src/                   # Backend-Quellcode
│   │   │   ├── auth/              # Authentifizierung & Autorisierung
│   │   │   ├── transaction/       # Transaktionsverwaltung
│   │   │   ├── budget/            # Budget-Management
│   │   │   ├── savinggoal/        # Sparziele
│   │   │   ├── csvupload/         # CSV-Import-Funktionalität
│   │   │   ├── recommendation/    # Empfehlungsalgorithmen
│   │   │   └── users/             # Benutzerverwaltung
│   │   ├── test/                  # Backend-Tests
│   │   ├── docker-compose.yml     # Docker-Konfiguration
│   │   └── package.json           # Backend-Dependencies
│   │
│   └── frontend/                  # Vue.js Web-App
│       ├── src/                   # Frontend-Quellcode
│       │   ├── components/        # Vue-Komponenten
│       │   │   ├── Pages/         # Seiten-Komponenten
│       │   │   ├── Charts/        # Chart-Komponenten
│       │   │   └── Modals/        # Modal-Dialoge
│       │   ├── router/            # Vue Router-Konfiguration
│       │   ├── services/          # API-Services & i18n
│       │   ├── store/             # Pinia State Management
│       │   └── assets/            # Statische Assets
│       ├── tests/                 # Frontend-Tests
│       └── package.json           # Frontend-Dependencies
│
├── tests/                         # End-to-End Tests (Playwright)
├── .github/workflows/             # CI/CD GitHub Actions
├── playwright.config.ts           # E2E-Test-Konfiguration
└── package.json                   # Workspace-Konfiguration
```

## 🛠️ Verwendete Technologien

### Backend
- **[NestJS](https://nestjs.com/)** - Modernes Node.js Framework
- **[TypeScript](https://www.typescriptlang.org/)** - Typisierte JavaScript-Superset
- **[TypeORM](https://typeorm.io/)** - Object-Relational Mapping
- **[PostgreSQL](https://www.postgresql.org/)** - Relationale Datenbank
- **[JWT](https://jwt.io/)** - JSON Web Token für Authentifizierung
- **[Swagger](https://swagger.io/)** - API-Dokumentation
- **[Docker](https://www.docker.com/)** - Containerisierung

### Frontend
- **[Vue.js 3](https://vuejs.org/)** - Progressive JavaScript Framework
- **[Vite](https://vitejs.dev/)** - Build Tool und Dev Server
- **[Vue Router](https://router.vuejs.org/)** - Single Page Application Routing
- **[Pinia](https://pinia.vuejs.org/)** - State Management
- **[Chart.js](https://www.chartjs.org/)** - Datenvisualisierung
- **[Axios](https://axios-http.com/)** - HTTP Client
- **[Vue I18n](https://vue-i18n.intlify.dev/)** - Internationalisierung

### Entwicklungstools & Testing
- **[ESLint](https://eslint.org/)** - Code Linting
- **[Prettier](https://prettier.io/)** - Code Formatierung
- **[Jest](https://jestjs.io/)** - Unit Testing
- **[Vitest](https://vitest.dev/)** - Frontend Testing
- **[Playwright](https://playwright.dev/)** - End-to-End Testing
- **[GitHub Actions](https://github.com/features/actions)** - CI/CD Pipeline

## 📞 Kontakt & Support

Bei Fragen, Problemen oder Verbesserungsvorschlägen können Sie uns gerne kontaktieren:

### 🐛 Issues & Bug Reports
- Erstellen Sie ein [GitHub Issue](https://github.com/dele1907/capimate/issues) für Bug Reports oder Feature Requests
- Nutzen Sie die bereitgestellten Issue-Templates für bessere Nachverfolgung

### 💬 Diskussionen
- Für allgemeine Fragen nutzen Sie die [GitHub Discussions](https://github.com/dele1907/capimate/discussions)
- Teilen Sie Ihre Ideen und Feedback mit der Community

### 🔧 Entwicklung
- Forken Sie das Repository für eigene Entwicklungen
- Erstellen Sie Pull Requests für Beiträge
- Folgen Sie den Coding Standards und Konventionen

### 📧 Direkter Kontakt
- Repository Maintainer: [@dele1907](https://github.com/dele1907)
- Für geschäftliche Anfragen oder Kooperationen

---

**Vielen Dank, dass Sie Capimate verwenden! 🎉**

Wir freuen uns über Ihr Feedback und Ihre Beiträge zur Verbesserung der Anwendung.