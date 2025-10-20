# ManageFilter API Documentation

## Overview

The ManageFilter API provides a comprehensive system for managing filter configurations used throughout the application. It maintains a single configuration object that contains various filter sections and popup data.

## Features

- **Single Configuration**: Only one filter configuration object exists in the database
- **Default Values**: Automatically initializes with predefined filter configurations
- **Public Access**: Filter configurations can be accessed without authentication
- **Admin Management**: Full CRUD operations for authenticated administrators
- **Dynamic Updates**: Real-time updates to filter configurations

## Database Schema

### Table: `manage_filters`

- **Primary Key**: `id` (String)
- **Structure**: Single document containing all filter configurations
- **Default Data**: Automatically populated with predefined filter values

## API Endpoints

### Public Endpoints (No Authentication Required)

#### 1. Get Complete Filter Configuration
```
GET /public/filters
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "filter-uuid",
    "name": "Default Filter Configuration",
    "profileFilters": [...],
    "goalFilters": [...],
    "priorityFilters": [...],
    "popupData": {...}
  }
}
```

#### 2. Get Specific Filter Section
```
GET /public/filters/:sectionName
```

**Parameters:**
- `sectionName`: One of `profileFilters`, `goalFilters`, `priorityFilters`, or `popupData`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "label": "Social",
      "enabled": true
    },
    {
      "label": "Email",
      "enabled": true
    }
  ]
}
```

### Admin Endpoints (Authentication Required)

#### 3. Update Complete Filter Configuration
```
PUT /api/manage-filter/filters
```

**Request Body:**
```json
{
  "profileFilters": [...],
  "goalFilters": [...],
  "priorityFilters": [...],
  "popupData": {...}
}
```

#### 4. Update Specific Filter Section
```
PUT /api/manage-filter/filters/:sectionName
```

**Parameters:**
- `sectionName`: Section to update

**Request Body:** Array of filter items for the section

#### 5. Add New Filter Item
```
POST /api/manage-filter/filters/:sectionName/items
```

**Parameters:**
- `sectionName`: Section to add item to

**Request Body:**
```json
{
  "label": "New Filter",
  "enabled": true
}
```

#### 6. Remove Filter Item
```
DELETE /api/manage-filter/filters/:sectionName/items/:itemIndex
```

**Parameters:**
- `sectionName`: Section name
- `itemIndex`: Index of item to remove

#### 7. Toggle Filter Item Status
```
PATCH /api/manage-filter/filters/:sectionName/items/:itemIndex/toggle
```

**Parameters:**
- `sectionName`: Section name
- `itemIndex`: Index of item to toggle

#### 8. Reset to Default Configuration
```
POST /api/manage-filter/filters/reset
```

#### 9. Initialize Filter Configuration
```
POST /api/manage-filter/filters/initialize
```

## Default Configuration

The system automatically initializes with the following default configuration:

### Profile Filters
```json
[
  { "label": "Social", "enabled": true },
  { "label": "Email", "enabled": true },
  { "label": "Content", "enabled": true },
  { "label": "Lead", "enabled": true },
  { "label": "Brand", "enabled": true },
  { "label": "New Option", "enabled": false }
]
```

### Goal Filters
```json
[
  { "label": "Automat", "enabled": true },
  { "label": "Generate", "enabled": true },
  { "label": "Generate Co", "enabled": true },
  { "label": "Write Ar", "enabled": true }
]
```

### Priority Filters
```json
[
  { "label": "Saving T", "enabled": true },
  { "label": "Be Product", "enabled": true }
]
```

### Popup Data
```json
{
  "checkboxes": [false, false, false, false, false, false, false, false],
  "values": [0, 500],
  "selectedCircle": null,
  "dropdown": "lorem ipsum lorem ipsum"
}
```

## Usage Examples

### Frontend Integration

```javascript
// Get all filters
const response = await fetch('/public/filters');
const filters = await response.json();

// Get specific section
const profileFilters = await fetch('/public/filters/profileFilters');
const profileData = await profileFilters.json();

// Update filters (admin only)
const updateResponse = await fetch('/api/manage-filter/filters', {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(newFilterData)
});
```

### Adding New Filter Items

```javascript
// Add new profile filter
const newFilter = await fetch('/api/manage-filter/filters/profileFilters/items', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    label: "New Category",
    enabled: true
  })
});
```

## Setup and Installation

### 1. Run Setup Script
```bash
node scripts/setup-manage-filters.js
```

This script will:
- Create the `manage_filters` table in DynamoDB
- Initialize with default configuration
- Verify the setup

### 2. Verify Installation
```bash
# Test public endpoint
curl http://localhost:3000/public/filters

# Test admin endpoint (with auth token)
curl -X PUT http://localhost:3000/api/manage-filter/filters \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"profileFilters":[...]}'
```

## Error Handling

The API includes comprehensive error handling:

- **400 Bad Request**: Invalid input data
- **401 Unauthorized**: Missing or invalid authentication
- **404 Not Found**: Filter configuration or section not found
- **500 Internal Server Error**: Server-side errors

## Security Considerations

- **Public Endpoints**: Read-only access to filter configurations
- **Admin Endpoints**: Full CRUD operations require valid authentication
- **Input Validation**: All inputs are validated before processing
- **Single Configuration**: Prevents multiple filter configurations from being created

## Monitoring and Maintenance

- **Health Checks**: Monitor `/public/filters` endpoint for availability
- **Backup**: Regular backups of filter configurations
- **Audit Logs**: Track all admin operations for security
- **Performance**: Single document design ensures fast read operations

## Troubleshooting

### Common Issues

1. **Table Not Found**: Run the setup script to create the table
2. **Authentication Errors**: Verify admin token validity
3. **Configuration Not Loading**: Check if default configuration was initialized
4. **Update Failures**: Ensure request body contains valid JSON

### Debug Commands

```bash
# Check table status
aws dynamodb describe-table --table-name manage_filters

# View table contents
aws dynamodb scan --table-name manage_filters

# Run setup script
node scripts/setup-manage-filters.js
```

## Support

For technical support or questions about the ManageFilter API, please refer to the development team or create an issue in the project repository.
