# Cubez Capital Backend

A production-ready Node.js + Express + MongoDB backend with modular architecture.

## Features

- **ES Modules** syntax
- **Modular Architecture** - Each feature has its own controller, service, and route
- **MongoDB** with Mongoose ODM
- **JWT Authentication** for admin users
- **Multer** for file uploads
- **Nodemailer** for email notifications
- **Express Validator** for input validation
- **Centralized Error Handling**
- **Standardized API Responses**

## Project Structure

```
src/
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   ├── auth.js              # JWT authentication middleware
│   ├── errorHandler.js      # Global error handler
│   └── upload.js            # Multer file upload config
├── models/
│   ├── Admin.js
│   ├── Lead.js
│   ├── ContactMessage.js
│   ├── FAQ.js
│   ├── Opportunity.js
│   └── Document.js
├── modules/
│   ├── admin/
│   │   ├── admin.controller.js
│   │   ├── admin.service.js
│   │   └── admin.routes.js
│   ├── lead/
│   │   ├── lead.controller.js
│   │   ├── lead.service.js
│   │   └── lead.routes.js
│   ├── contact/
│   │   ├── contact.controller.js
│   │   ├── contact.service.js
│   │   └── contact.routes.js
│   ├── faq/
│   │   ├── faq.controller.js
│   │   ├── faq.service.js
│   │   └── faq.routes.js
│   ├── opportunity/
│   │   ├── opportunity.controller.js
│   │   ├── opportunity.service.js
│   │   └── opportunity.routes.js
│   └── document/
│       ├── document.controller.js
│       ├── document.service.js
│       └── document.routes.js
├── routes/
│   └── index.js             # API routes aggregator
├── utils/
│   ├── response.js          # Standardized API responses
│   ├── token.js             # JWT token utilities
│   └── email.js             # Email utilities
└── server.js                # Entry point
```

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and configure your environment variables
4. Start MongoDB
5. Create initial admin user:
   ```bash
   npm run seed
   ```
6. Run the server:
   ```bash
   npm run dev
   ```

## Seed Script

The seed script creates an initial superadmin user for the application. Before running the seed script, make sure to configure the following environment variables in your `.env` file:

| Variable | Description | Default |
|----------|-------------|---------|
| ADMIN_EMAIL | Admin email address | admin@cubezcapital.com |
| ADMIN_PASSWORD | Admin password | admin123 |

To run the seed script:
```bash
npm run seed
```

If an admin with the specified email already exists, the script will display the existing admin's information and exit without creating a duplicate.

## Environment Variables

| Variable | Description |
|----------|-------------|
| PORT | Server port (default: 5000) |
| NODE_ENV | Environment (development/production) |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Secret key for JWT tokens |
| JWT_EXPIRES_IN | JWT token expiration time |
| EMAIL_HOST | SMTP host |
| EMAIL_PORT | SMTP port |
| EMAIL_USER | SMTP username |
| EMAIL_PASS | SMTP password |
| EMAIL_FROM | Sender email address |

## API Endpoints

### Admin

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/admin/login` | Admin login | Public |
| POST | `/api/admin` | Create admin | Superadmin |
| GET | `/api/admin/profile` | Get profile | Private |
| PUT | `/api/admin/profile` | Update profile | Private |
| PUT | `/api/admin/password` | Update password | Private |
| GET | `/api/admin` | Get all admins | Superadmin |
| GET | `/api/admin/:id` | Get admin by ID | Superadmin |
| PUT | `/api/admin/:id` | Update admin | Superadmin |
| DELETE | `/api/admin/:id` | Delete admin | Superadmin |

### Leads

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/leads` | Create lead | Public |
| GET | `/api/leads` | Get all leads | Private |
| GET | `/api/leads/stats` | Get lead statistics | Private |
| GET | `/api/leads/:id` | Get lead by ID | Private |
| PUT | `/api/leads/:id` | Update lead | Private |
| DELETE | `/api/leads/:id` | Delete lead | Private |
| PATCH | `/api/leads/:id/status` | Update status | Private |
| PATCH | `/api/leads/:id/assign` | Assign lead | Private |

### Contact Messages

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/contact` | Submit contact form | Public |
| GET | `/api/contact` | Get all messages | Private |
| GET | `/api/contact/stats` | Get statistics | Private |
| GET | `/api/contact/:id` | Get message by ID | Private |
| PUT | `/api/contact/:id` | Update message | Private |
| DELETE | `/api/contact/:id` | Delete message | Private |
| POST | `/api/contact/:id/reply` | Reply to message | Private |
| PATCH | `/api/contact/:id/read` | Mark as read | Private |
| PATCH | `/api/contact/:id/resolve` | Resolve message | Private |

### FAQs

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/faqs/public` | Get public FAQs | Public |
| GET | `/api/faqs/categories` | Get FAQ categories | Public |
| POST | `/api/faqs` | Create FAQ | Private |
| GET | `/api/faqs` | Get all FAQs | Private |
| GET | `/api/faqs/:id` | Get FAQ by ID | Private |
| PUT | `/api/faqs/:id` | Update FAQ | Private |
| DELETE | `/api/faqs/:id` | Delete FAQ | Private |
| PATCH | `/api/faqs/:id/toggle` | Toggle active status | Private |
| PATCH | `/api/faqs/:id/order` | Update order | Private |

### Opportunities

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/opportunities/public` | Get public opportunities | Public |
| GET | `/api/opportunities/public/:id` | Get public opportunity | Public |
| POST | `/api/opportunities` | Create opportunity | Private |
| GET | `/api/opportunities` | Get all opportunities | Private |
| GET | `/api/opportunities/stats` | Get statistics | Private |
| GET | `/api/opportunities/:id` | Get opportunity by ID | Private |
| PUT | `/api/opportunities/:id` | Update opportunity | Private |
| DELETE | `/api/opportunities/:id` | Delete opportunity | Private |
| PATCH | `/api/opportunities/:id/status` | Update status | Private |
| PATCH | `/api/opportunities/:id/featured` | Toggle featured | Private |
| POST | `/api/opportunities/:id/applicants` | Add applicant | Private |
| DELETE | `/api/opportunities/:id/applicants/:leadId` | Remove applicant | Private |

### Documents

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/documents/public` | Get public documents | Public |
| GET | `/api/documents/:id/download` | Download document | Public/Private |
| POST | `/api/documents` | Upload document | Private |
| GET | `/api/documents` | Get all documents | Private |
| GET | `/api/documents/stats` | Get statistics | Private |
| GET | `/api/documents/:id` | Get document by ID | Private |
| PUT | `/api/documents/:id` | Update document | Private |
| DELETE | `/api/documents/:id` | Delete document | Private |
| PATCH | `/api/documents/:id/public` | Toggle public status | Private |

## Authentication

This API uses JWT (JSON Web Token) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Error Handling

All errors are handled centrally and return a consistent format:

```json
{
  "success": false,
  "message": "Error message",
  "errors": []
}
```

## Response Format

All successful responses follow this format:

```json
{
  "success": true,
  "message": "Success message",
  "data": {}
}
```

## License

MIT