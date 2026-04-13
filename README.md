# ECO/ECR Change Management Tracker

Real-time dashboard for tracking Engineering Change Orders (ECO) and Engineering Change Requests (ECR) in Teamcenter PLM environments.

## Problem Solved
Program managers had no real-time visibility into ECO workflow status — relying on manually compiled weekly reports that were always outdated. This tool provides live change order status, bottleneck detection, and SLA tracking.

## Features
- ✅ Real-time ECO/ECR workflow status dashboard
- ✅ SLA tracking and overdue alerts
- ✅ Filter by status, priority, and program
- ✅ Cycle time analytics
- ✅ Critical change highlighting
- ✅ Connects to Teamcenter SOA endpoints

## Tech Stack
| Layer | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | React.js |
| Database | MSSQL / Azure SQL |
| PLM Integration | Teamcenter SOA REST API |
| Deployment | Docker, Azure |

## Project Structure
```
eco-tracker/
├── backend/
│   ├── main.py          # FastAPI application
│   └── requirements.txt
├── frontend/
│   └── src/
│       └── App.jsx      # React dashboard
├── docs/
└── README.md
```

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
# API runs at http://localhost:8002
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5174
```

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/ecos | Get all ECOs with filters |
| GET | /api/ecos/{id} | Get single ECO |
| POST | /api/ecos | Create new ECO |
| PATCH | /api/ecos/{id}/status | Update ECO status |
| GET | /api/dashboard | Get dashboard summary |

## Impact
- Eliminated weekly manual status reporting for NPI Program Managers
- Real-time visibility into 200+ concurrent change orders
- Reduced change processing cycle time by identifying bottlenecks early

## Author
Venu Garlapati | PLM Engineer | linkedin.com/in/venugarlapati
