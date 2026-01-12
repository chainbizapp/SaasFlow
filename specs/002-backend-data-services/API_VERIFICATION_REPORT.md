# API Verification Report - T024

**Date**: 2026-01-12  
**API Base URL**: http://localhost:5229  
**Swagger UI**: http://localhost:5229/swagger

## Test Results Summary ✅

All endpoints tested and working correctly!

### 1. GET /api/leave-balances

**Status**: ✅ PASS

**Response**:
```json
[
  {
    "id": 1,
    "type": "Sick",
    "totalDays": 12,
    "usedDays": 4,
    "remainingDays": 8
  },
  {
    "id": 2,
    "type": "Vacation",
    "totalDays": 20,
    "usedDays": 8,
    "remainingDays": 12
  },
  {
    "id": 3,
    "type": "Personal",
    "totalDays": 5,
    "usedDays": 2,
    "remainingDays": 3
  }
]
```

### 2. GET /api/leave-requests

**Status**: ✅ PASS

- Returns 4 leave requests (2 seeded + 2 created during testing)
- Properly orders by CreatedAt descending
- Correctly returns both full-day and half-day requests
- Half-day session field (AM/PM) properly populated

### 3. POST /api/leave-requests - Full Day Request

**Status**: ✅ PASS

**Request**:
```json
{
  "startDate": "2026-01-20",
  "endDate": "2026-01-22",
  "type": "Vacation",
  "reason": "Family vacation",
  "isHalfDay": false
}
```

**Response**:
```json
{
  "id": 3,
  "startDate": "2026-01-20T00:00:00Z",
  "endDate": "2026-01-22T00:00:00Z",
  "type": "Vacation",
  "reason": "Family vacation",
  "status": "Pending",
  "isHalfDay": false,
  "halfDaySession": null,
  "createdAt": "2026-01-12T02:49:51.984628Z"
}
```

### 4. POST /api/leave-requests - Half Day Request

**Status**: ✅ PASS

**Request**:
```json
{
  "startDate": "2026-01-25",
  "endDate": "2026-01-25",
  "type": "Personal",
  "reason": "Doctor appointment",
  "isHalfDay": true,
  "halfDaySession": "PM"
}
```

**Response**:
```json
{
  "id": 4,
  "startDate": "2026-01-25T00:00:00Z",
  "endDate": "2026-01-25T00:00:00Z",
  "type": "Personal",
  "reason": "Doctor appointment",
  "status": "Pending",
  "isHalfDay": true,
  "halfDaySession": "PM",
  "createdAt": "2026-01-12T02:49:57.704738Z"
}
```

### 5. Validation Tests

#### 5a. Invalid Date Range (End before Start)

**Status**: ✅ PASS

**Request**: StartDate: 2026-01-30, EndDate: 2026-01-25  
**Response**: `400 Bad Request - "Start date must be before or equal to end date"`

#### 5b. Half Day Missing Session

**Status**: ✅ PASS

**Request**: isHalfDay: true, halfDaySession: null  
**Response**: `400 Bad Request - "Half day session (AM/PM) is required for half-day requests"`

### 6. Swagger UI

**Status**: ✅ PASS

- Accessible at http://localhost:5229/swagger
- Shows all 3 controllers (Auth, LeaveBalances, LeaveRequests)
- Interactive API documentation working

## Issues Fixed During Testing

1. **DateTime UTC Handling**: Fixed PostgreSQL timestamp with time zone issue by explicitly specifying DateTimeKind.Utc for incoming DateTime values.

## Conclusion

All API endpoints are functioning correctly with proper:
- ✅ Data retrieval
- ✅ Data creation
- ✅ Validation logic
- ✅ Half-day support (AM/PM sessions)
- ✅ Error handling
- ✅ Swagger documentation

**Task T024 Status**: COMPLETE ✅
