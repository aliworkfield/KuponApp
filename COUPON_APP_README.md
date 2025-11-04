# Coupon Management App

A full-stack web application for managing coupons with Windows Authentication support, built on the FastAPI full-stack template.

## Features

- **Windows Authentication**: Supports Windows Authentication (Kerberos/NTLM) for enterprise environments
- **Coupon Management**: Create, read, update, and delete coupons with various discount types
- **User Management**: Built-in user authentication and authorization
- **Responsive UI**: Modern React frontend with Chakra UI components
- **Database**: PostgreSQL with SQLModel ORM
- **API**: Auto-generated OpenAPI documentation

## Prerequisites

- Python 3.10+
- Node.js 16+
- PostgreSQL
- Docker (optional, for containerized deployment)

## Installation

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Set up environment variables by copying `.env.example` to `.env` and updating the values:
   ```bash
   cp .env.example .env
   ```

4. Run database migrations:
   ```bash
   alembic upgrade head
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

## Running the Application

### Development Mode

1. Start the backend:
   ```bash
   cd backend
   uvicorn app.main:app --reload
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Access the application at `http://localhost:5173`

### Using Docker

1. Build and start the services:
   ```bash
   docker-compose up -d
   ```

2. Access the application at `http://localhost:5173`

## Windows Authentication Setup

To use Windows Authentication:

1. Ensure the application is running on a Windows server with IIS or another web server that supports Windows Authentication
2. Configure the web server to enable Windows Authentication and disable Anonymous Authentication
3. The application will automatically detect Windows-authenticated users and create accounts for them

For development/testing, you can simulate Windows Authentication by setting the `X-Windows-User` header in requests.

## Coupon Management

The coupon management system supports:

- Fixed amount discounts (e.g., $10 off)
- Percentage discounts (e.g., 15% off)
- Validity date ranges
- Usage limits
- Active/inactive status

## API Documentation

Once the backend is running, you can access the API documentation at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Testing

### Backend Tests

Run backend tests with pytest:
```bash
cd backend
pytest
```

### Frontend Tests

Run frontend tests with Playwright:
```bash
cd frontend
npx playwright test
```

## Deployment

### Production Deployment

1. Update environment variables in `.env` files for production values
2. Run database migrations:
   ```bash
   alembic upgrade head
   ```
3. Build and start the services:
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.traefik.yml up -d
   ```

### Windows Authentication in Production

For production Windows Authentication:

1. Deploy the application on a Windows server
2. Configure IIS or another web server to handle Windows Authentication
3. Ensure the web server sets the `REMOTE_USER` header with the authenticated username
4. The application will automatically handle user provisioning and authentication

## Customization

### Adding New Features

1. Create new models in `backend/app/models.py`
2. Add CRUD operations in `backend/app/crud.py`
3. Create API endpoints in `backend/app/api/routes/`
4. Generate new frontend components in `frontend/src/components/`
5. Add new routes in `frontend/src/routes/`

### Styling

The application uses Chakra UI for styling. You can customize the theme in `frontend/src/theme.tsx`.

## Troubleshooting

### Common Issues

1. **Database Connection Errors**: Verify PostgreSQL is running and connection settings in `.env`
2. **Windows Authentication Not Working**: Ensure the web server is properly configured for Windows Authentication
3. **Frontend Not Loading**: Check that all environment variables are set correctly

### Logs

Check Docker logs for containerized deployments:
```bash
docker-compose logs
```

## License

This project is based on the FastAPI full-stack template and is licensed under the MIT License.