# 📊 Student Analytics Portal

A full-stack academic management system for tracking student performance, analyzing academic records, and managing student eligibility.

![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.1.5-green)
![React](https://img.shields.io/badge/React-18-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green)
![Java](https://img.shields.io/badge/Java-17-red)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

### 👨‍🎓 Student Features
- **Personal Dashboard**: View GPA, rank, and academic statistics
- **Academic Records**: Track subject-wise performance
- **GPA Analytics**: Visualize GPA trends across semesters
- **Subject Analytics**: Detailed subject performance analysis
- **Attendance Tracking**: Monitor attendance percentages
- **Eligibility Status**: Check academic eligibility based on marks and attendance

### 👩‍🏫 Teacher Features
- **Class Management**: View all student records
- **Record Management**: Add, edit, and delete academic records
- **Bulk Upload**: Upload records via CSV files
- **Student Ranking**: View class rankings based on GPA
- **Eligibility Monitoring**: Identify students needing academic attention
- **Subject Analytics**: Analyze subject-wise class performance

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control (Student/Teacher)
- Secure password encryption
- Session management

## 🏗️ Architecture

```
Student Analytics Portal
├── Backend (Spring Boot)
│   ├── Controllers: REST API endpoints
│   ├── Services: Business logic
│   ├── Repositories: MongoDB data access
│   ├── Models: Data entities
│   └── Security: JWT authentication
│
└── Frontend (React)
    ├── Components: UI components
    ├── Pages: Application pages
    ├── API: Service layer
    ├── Charts: Data visualization
    └── Auth: Authentication utilities
```

## 🚀 Quick Start

### Prerequisites

- Java 17 or higher
- Node.js 16+ and npm
- MongoDB 4.4+
- Maven 3.8+

### Backend Setup

1. **Clone and navigate to backend**
   ```bash
   git clone <repository-url>
   cd studentanalytics/backend
   ```

2. **Configure MongoDB**
   ```bash
   # Start MongoDB (if not running)
   mongod
   
   # Or use Docker
   docker run -d -p 27017:27017 --name student-mongo mongo:latest
   ```

3. **Configure application properties**
   ```yaml
   # Edit src/main/resources/application.yaml
   spring:
     data:
       mongodb:
         uri: mongodb://localhost:27017/student_analytics_db
   ```

4. **Build and run backend**
   ```bash
   mvn clean compile
   mvn spring-boot:run
   ```
   
   Backend will start at: http://localhost:8080

### Frontend Setup

1. **Navigate to frontend**
   ```bash
   cd studentanalytics/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API endpoint**
   ```javascript
   // Edit axiosInstance.js if needed
   baseURL: 'http://localhost:8080/api'
   ```

4. **Start frontend**
   ```bash
   npm start
   ```
   
   Frontend will start at: http://localhost:3000

## 📡 API Documentation

Once the backend is running, access API documentation:

- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **OpenAPI Spec**: http://localhost:8080/v3/api-docs
- **Actuator Health**: http://localhost:8080/actuator/health

## 🔧 API Endpoints

### Authentication
```
POST   /api/auth/register     Register new user
POST   /api/auth/authenticate Login (get JWT token)
GET    /api/auth/test         Test auth endpoint
```

### Student Endpoints
```
GET    /api/students/dashboard          Student dashboard
GET    /api/students/records            Student academic records
GET    /api/students/summary            Student summary
GET    /api/students/subject-analytics  Subject analytics
GET    /api/students/ranking            Student ranking
GET    /api/students/gpa-chart          GPA history
GET    /api/students/attendance-summary Attendance summary
GET    /api/students/profile            Student profile
PUT    /api/students/profile            Update profile
```

### Teacher Endpoints
```
GET    /api/teachers/dashboard          Teacher dashboard
GET    /api/teachers/students           Get all students
GET    /api/teachers/records            Get all records
GET    /api/teachers/summary            Summary statistics
POST   /api/teachers/records            Create record
PUT    /api/teachers/records/{id}       Update record
DELETE /api/teachers/records/{id}       Delete record
GET    /api/teachers/students/not-eligible  Not eligible students
GET    /api/teachers/students/ranking   Student ranking
GET    /api/teachers/records/subject-wise  Subject-wise analytics
POST   /api/teachers/records/csv        Bulk upload records
POST   /api/teachers/upload/csv         Upload CSV file
```

### Records Management
```
GET    /api/records                     Get all records (paginated)
GET    /api/records/{id}                Get record by ID
POST   /api/records                     Create record
PUT    /api/records/{id}                Update record
DELETE /api/records/{id}                Delete record
GET    /api/records/student/{studentId} Get records by student
GET    /api/records/subject/{subject}   Get records by subject
GET    /api/records/semester/{semester} Get records by semester
GET    /api/records/search              Search records with filters
GET    /api/records/statistics          Get statistics
POST   /api/records/bulk                Bulk create records
GET    /api/records/eligibility/{studentId} Check eligibility
GET    /api/records/gpa/{studentId}     Calculate student GPA
```

## 🗄️ Database Schema

### Collections

1. **users**
   ```json
   {
     "username": "string (unique)",
     "email": "string (unique)",
     "password": "string (encrypted)",
     "role": "STUDENT/TEACHER",
     "studentId": "string (for students)",
     "enabled": true
   }
   ```

2. **students**
   ```json
   {
     "studentId": "string (unique)",
     "name": "string",
     "email": "string",
     "currentGpa": "number",
     "avgAttendance": "number",
     "avgMarks": "number",
     "isEligible": "boolean"
   }
   ```

3. **academic_records**
   ```json
   {
     "studentId": "string",
     "subjectName": "string",
     "semester": "number",
     "marks": "number (0-100)",
     "attendance": "number (0-100)",
     "grade": "string (S,A,B,C,D,E,F)",
     "gpaPoints": "number",
     "isEligible": "boolean"
   }
   ```

## 📊 GPA Calculation System

### Grading Scale
| Marks | Grade | GPA Points |
|-------|-------|------------|
| 90-100| S     | 10.0       |
| 80-89 | A     | 9.0        |
| 70-79 | B     | 8.0        |
| 60-69 | C     | 7.0        |
| 50-59 | D     | 6.0        |
| 40-49 | E     | 5.0        |
| 0-39  | F     | 0.0        |

### Eligibility Criteria
- Minimum attendance: 75%
- Minimum passing marks: 40%
- Grade must not be 'F'

## 📁 Project Structure

```
studentanalytics/
├── backend/
│   ├── src/main/java/com/example/studentanalytics/
│   │   ├── config/           # Configuration classes
│   │   ├── controller/       # REST controllers
│   │   ├── service/          # Business logic
│   │   ├── repository/       # MongoDB repositories
│   │   ├── model/            # Data models
│   │   ├── security/         # JWT authentication
│   │   └── exception/        # Exception handling
│   ├── src/main/resources/
│   │   ├── application.yaml  # Configuration
│   │   └── templates/
│   └── pom.xml               # Maven dependencies
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/              # API services
│   │   ├── auth/             # Authentication
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Application pages
│   │   ├── charts/           # Chart components
│   │   ├── styles/           # CSS styles
│   │   └── utils/            # Utility functions
│   ├── package.json
│   └── README.md
│
├── docs/                     # Documentation
├── scripts/                  # Deployment scripts
└── docker/                   # Docker configuration
```

## 🐳 Docker Deployment

### Option 1: Using Docker Compose
```bash
# Clone repository
git clone <repository-url>
cd studentanalytics

# Start all services
docker-compose up -d

# Services will be available at:
# Backend: http://localhost:8080
# Frontend: http://localhost:3000
# MongoDB: localhost:27017
```

### Option 2: Individual Containers
```bash
# MongoDB
docker run -d -p 27017:27017 --name mongo-db mongo:latest

# Backend
docker build -t student-backend ./backend
docker run -d -p 8080:8080 --name backend --link mongo-db student-backend

# Frontend
docker build -t student-frontend ./frontend
docker run -d -p 3000:3000 --name frontend student-frontend
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
mvn test

# Run specific tests
mvn test -Dtest=StudentServiceTest
```

### Frontend Tests
```bash
cd frontend
npm test

# Run with coverage
npm test -- --coverage
```

### API Testing with Postman
Import the Postman collection from `/docs/postman-collection.json`

## 📈 Performance Monitoring

- **Health Check**: http://localhost:8080/actuator/health
- **Metrics**: http://localhost:8080/actuator/metrics
- **Info**: http://localhost:8080/actuator/info

## 🔒 Security Features

- JWT token-based authentication
- BCrypt password encryption
- CORS configuration
- Input validation
- Role-based authorization
- HTTPS ready
- CSRF protection (disabled for API)
- Secure headers configuration

## 🛠️ Development

### Code Style
- Backend: Follow Google Java Style Guide
- Frontend: ESLint with Airbnb style guide
- Commit messages: Conventional Commits

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/your-feature

# Commit changes
git commit -m "feat: add new dashboard feature"

# Push to remote
git push origin feature/your-feature
```

### Environment Variables
```bash
# Backend (.env)
JWT_SECRET=your-secret-key
MONGODB_URI=mongodb://localhost:27017/student_analytics_db
SERVER_PORT=8080

# Frontend (.env)
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_ENV=development
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request


## 🎯 Demo Credentials

### Student Account
- **Username**: student123
- **Password**: password123
- **Role**: STUDENT
- **Student ID**: STU001

### Teacher Account
- **Username**: teacher123
- **Password**: password123
- **Role**: TEACHER


## 📊 Sample CSV Format for Bulk Upload

```csv
studentId,subjectName,marks,attendance,semester
STU001,Mathematics,85,90,1
STU002,Physics,78,85,2
STU003,Chemistry,92,95,1
```

## 🔄 Update Log

### v1.0.0 (Current)
- Initial release with core features
- Student and teacher dashboards
- Academic record management
- GPA calculation system
- Bulk CSV upload
- JWT authentication

