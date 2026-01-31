# Data Model: Dual Language Support

## Client-Side Entities (JSON)

### Translation Asset Structure
The translation files (`en.json`, `th.json`) will follow a nested structure grouping keys by feature or page.

**File**: `frontend/src/assets/i18n/en.json` (Example)
```json
{
  "NAV": {
    "DASHBOARD": "Dashboard",
    "TASKS": "Tasks"
  },
  "COMMON": {
    "SAVE": "Save",
    "CANCEL": "Cancel",
    "LOADING": "Loading..."
  },
  "TASKS": {
    "STATUS": {
      "OPEN": "Open",
      "IN_PROGRESS": "In Progress",
      "DONE": "Done"
    },
    "DETAIL": {
      "OBJECTIVE": "Objective",
      "ASSIGNEE": "Assignee"
    }
  }
}
```

**File**: `frontend/src/assets/i18n/th.json` (Example)
```json
{
  "NAV": {
    "DASHBOARD": "ภาพรวม",
    "TASKS": "งานที่ต้องทำ"
  },
  "COMMON": {
    "SAVE": "บันทึก",
    "CANCEL": "ยกเลิก",
    "LOADING": "กำลังโหลด..."
  },
  "TASKS": {
    "STATUS": {
      "OPEN": "เปิด",
      "IN_PROGRESS": "กำลังดำเนินการ",
      "DONE": "เสร็จสิ้น"
    },
    "DETAIL": {
      "OBJECTIVE": "วัตถุประสงค์",
      "ASSIGNEE": "ผู้รับผิดชอบ"
    }
  }
}
```

## LocalStorage Schema

**Key**: `user_locale`
**Value**: String (ISO 639-1 code)
**Example**: `"en"` or `"th"`
**Constraint**: Must match one of the supported lang codes defined in `environment` config.
