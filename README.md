<p align="center"><img src="docs/banner.svg" alt="AzraqOps" width="100%"></p>

<p align="center">
<a href="https://mohammadalali-ci.github.io/azraq-ict-mis-2026/"><img src="https://img.shields.io/badge/Live_demo-open-e2a33b?style=for-the-badge" alt="Live demo"></a>
<img src="https://img.shields.io/badge/JavaScript-vanilla-103559?style=for-the-badge" alt="JavaScript">
<img src="https://img.shields.io/badge/Python-SQLite-1d7488?style=for-the-badge" alt="Python and SQLite">
<img src="https://img.shields.io/badge/Arabic_%7C_English-RTL-103559?style=for-the-badge" alt="Bilingual">
</p>

## Why
Camp services run on devices, networks, courses and requests that need follow-up. AzraqOps is a prototype that puts them in one place for ICT, data and training teams.

## Screens
| Camp overview | الواجهة العربية |
|---|---|
| ![Overview](docs/overview.png) | ![Arabic](docs/arabic.png) |
| **Help desk** | **التدريب** |
| ![Help desk](docs/helpdesk.png) | ![Training](docs/training.png) |

## Modules
| Module | What you can answer with it |
|---|---|
| Help desk | Which faults are open or overdue? |
| ICT assets | Which devices are offline? |
| Training | How many seats are still free? |
| Community needs | Which sector has urgent open issues? |

## Example: a ticket's life
```mermaid
flowchart LR
 A([Fault reported]) --> B[Open] --> C{Past SLA?}
 C -- yes --> D[Flagged overdue] --> E[In progress]
 C -- no --> E --> F([Resolved])
```
| Priority | Critical | High | Medium | Low |
|---|---|---|---|---|
| Days before flagged | 1 | 2 | 4 | 7 |

## Architecture
```mermaid
flowchart TB
 U([User]) --> UI[Web interface]
 UI -->|demo mode| L[(Browser storage)]
 UI -->|server mode| API[Python API<br>login and validation] --> DB[(SQLite + audit log)]
```

## Run it
**Demo:** open `index.html`.

**With the database:**
```bash
ADMIN_PASSWORD="choose-a-long-password" python3 server/app.py
# open http://localhost:8000 and use "Server sign in"
```
**API example**
```bash
curl -X POST localhost:8000/api/login -d '{"password":"choose-a-long-password"}'
curl localhost:8000/api/data -H "Authorization: YOUR_TOKEN"
```

## Security
Parameterized SQL, server-side validation, escaped output, login rate limiting, Content Security Policy and CSV formula-injection protection. The server listens on localhost only; add HTTPS and per-user roles before any real deployment.

## Data and scope
A personal portfolio project, not affiliated with or used by UNHCR. Camp figures are dated public aggregates (sources are listed inside the app). Tickets, equipment, courses and needs are sample records.

## نبذة
نظام معلومات إداري ثنائي اللغة يجمع الدعم الفني والأجهزة والتدريب واحتياجات المجتمع في مكان واحد، بسياق مخيم الأزرق.

## Author
**Mohammad Al-Ali** · [GitHub](https://github.com/mohammadalali-ci) · [LinkedIn](https://www.linkedin.com/in/5mqvc/)
