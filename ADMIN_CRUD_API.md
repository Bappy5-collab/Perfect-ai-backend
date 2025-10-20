# Admin CRUD API Documentation

This document describes the Admin CRUD (Create, Read, Update, Delete) operations available in the Perfect AI Admin API.

## Base URL
All admin endpoints are prefixed with `/api/management/admins`

## Authentication
All admin endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### 1. Create Admin
**POST** `/api/management/admins/create`

Creates a new admin user.

#### Request Body
```json
{
  "email": "admin@example.com",
  "password": "password123",
  "name": "Admin Name",
  "role": "admin", // optional: "admin", "super_admin", "moderator"
  "isEnabled": true // optional: defaults to true
}
```

#### Response
```json
{
  "success": true,
  "message": "Admin created successfully",
  "admin": {
    "id": "uuid-here",
    "email": "admin@example.com",
    "name": "Admin Name",
    "role": "admin",
    "isEnabled": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Get Admin by ID
**GET** `/api/management/admins/:id`

Retrieves a specific admin by their ID.

#### Parameters
- `id` (string, required): The admin's unique identifier

#### Response
```json
{
  "success": true,
  "admin": {
    "id": "uuid-here",
    "email": "admin@example.com",
    "name": "Admin Name",
    "role": "admin",
    "isEnabled": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 3. Get All Admins
**GET** `/api/management/admins/list`

Retrieves a paginated list of all admins with optional filtering.

#### Query Parameters
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 10)
- `role` (string, optional): Filter by role ("admin", "super_admin", "moderator")
- `isEnabled` (boolean, optional): Filter by enabled status
- `search` (string, optional): Search in name and email fields

#### Example Request
```
GET /api/management/admins/list?page=1&limit=5&role=admin&isEnabled=true&search=john
```

#### Response
```json
{
  "success": true,
  "admins": [
    {
      "id": "uuid-here",
      "email": "admin@example.com",
      "name": "Admin Name",
      "role": "admin",
      "isEnabled": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalItems": 1,
    "itemsPerPage": 5,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

### 4. Update Admin
**PUT** `/api/management/admins/:id`

Updates an existing admin's information.

#### Parameters
- `id` (string, required): The admin's unique identifier

#### Request Body
```json
{
  "email": "newemail@example.com", // optional
  "password": "newpassword123", // optional
  "name": "Updated Name", // optional
  "role": "moderator", // optional
  "isEnabled": false // optional
}
```

#### Response
```json
{
  "success": true,
  "message": "Admin updated successfully",
  "admin": {
    "id": "uuid-here",
    "email": "newemail@example.com",
    "name": "Updated Name",
    "role": "moderator",
    "isEnabled": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 5. Delete Admin
**DELETE** `/api/management/admins/:id`

Deletes an admin user.

#### Parameters
- `id` (string, required): The admin's unique identifier

#### Response
```json
{
  "success": true,
  "message": "Admin deleted successfully"
}
```

### 6. Toggle Admin Status
**PATCH** `/api/management/admins/:id/toggle-status`

Enables or disables an admin account.

#### Parameters
- `id` (string, required): The admin's unique identifier

#### Request Body
```json
{
  "isEnabled": false
}
```

#### Response
```json
{
  "success": true,
  "message": "Admin disabled successfully",
  "admin": {
    "id": "uuid-here",
    "email": "admin@example.com",
    "name": "Admin Name",
    "role": "admin",
    "isEnabled": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 7. Get Current Admin Profile
**GET** `/api/management/admins/profile/me`

Retrieves the current logged-in admin's profile.

#### Response
```json
{
  "success": true,
  "admin": {
    "id": "uuid-here",
    "email": "admin@example.com",
    "name": "Admin Name",
    "role": "admin",
    "isEnabled": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 8. Update Current Admin Profile
**PUT** `/api/management/admins/profile/me`

Updates the current logged-in admin's profile.

#### Request Body
```json
{
  "email": "newemail@example.com", // optional
  "password": "newpassword123", // optional
  "name": "Updated Name" // optional
}
```

#### Response
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "admin": {
    "id": "uuid-here",
    "email": "newemail@example.com",
    "name": "Updated Name",
    "role": "admin",
    "isEnabled": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error message",
  "errors": ["Detailed validation errors"]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Admin not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Email is already taken by another admin"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

## Validation Rules

### Email
- Must be a valid email format
- Must be unique across all admins

### Password
- Minimum 6 characters
- Required for new admins
- Optional for updates

### Name
- Must be a string
- Length between 2 and 100 characters

### Role
- Must be one of: "admin", "super_admin", "moderator"
- Defaults to "admin"

### isEnabled
- Must be a boolean value
- Defaults to true

## Security Notes

1. **Password Security**: Passwords are automatically hashed using bcrypt before storage
2. **Super Admin Protection**: Super admins cannot be deleted or disabled
3. **Email Uniqueness**: Email addresses must be unique across all admins
4. **Authentication Required**: All endpoints require valid JWT authentication
5. **Password Exclusion**: Passwords are never returned in API responses

## Testing

Use the provided test script to verify all CRUD operations:

```bash
node test-admin-crud.js
```

This will test all admin operations and verify they work correctly with your DynamoDB setup.
