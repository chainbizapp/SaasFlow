# Data Model: Employee CV

**Feature**: Employee CV & PDF Generation (`014-employee-cv-pdf`)

## Entities

### EmployeeCV
Main container for the employee's CV profile. One per employee.

| Field      | Type   | Required | Description                                      |
| ---------- | ------ | -------- | ------------------------------------------------ |
| Id         | int    | Yes      | Primary Key                                      |
| EmployeeId | int    | Yes      | Foreign Key to `Employee` (Unique)               |
| Title      | string | No       | Professional Headline (e.g., "Senior Developer") |
| Summary    | string | No       | Professional summary text                        |

### CVExperience
Professional work history.

| Field        | Type     | Required | Description                          |
| ------------ | -------- | -------- | ------------------------------------ |
| Id           | int      | Yes      | Primary Key                          |
| EmployeeCVId | int      | Yes      | Foreign Key to `EmployeeCV`          |
| Company      | string   | Yes      | Company Name                         |
| Position     | string   | Yes      | Job Title                            |
| StartDate    | DateTime | Yes      | Start of employment                  |
| EndDate      | DateTime | No       | End of employment (Null = Present)   |
| Location     | string   | No       | City/Country                         |
| Description  | string   | No       | Description of roles/projects (Text) |

### CVSkill
Employee skills and tech stack.

| Field        | Type   | Required | Description                             |
| ------------ | ------ | -------- | --------------------------------------- |
| Id           | int    | Yes      | Primary Key                             |
| EmployeeCVId | int    | Yes      | Foreign Key to `EmployeeCV`             |
| Category     | string | Yes      | Grouping (e.g., "Frontend", "Database") |
| Name         | string | Yes      | Skill Name (e.g., "Angular", "SQL")     |

### CVEducation
Academic background.

| Field        | Type   | Required | Description                 |
| ------------ | ------ | -------- | --------------------------- |
| Id           | int    | Yes      | Primary Key                 |
| EmployeeCVId | int    | Yes      | Foreign Key to `EmployeeCV` |
| Institution  | string | Yes      | University/School name      |
| Degree       | string | Yes      | Degree/Certificate name     |
| Year         | string | No       | Graduation Year/Period      |

### CVLanguage
Language proficiency.

| Field        | Type   | Required | Description                            |
| ------------ | ------ | -------- | -------------------------------------- |
| Id           | int    | Yes      | Primary Key                            |
| EmployeeCVId | int    | Yes      | Foreign Key to `EmployeeCV`            |
| Name         | string | Yes      | Language Name                          |
| Level        | string | Yes      | Proficiency (e.g., "Native", "Fluent") |

## Relationships

- `Employee` 1:1 `EmployeeCV`
- `EmployeeCV` 1:Many `CVExperience`
- `EmployeeCV` 1:Many `CVSkill`
- `EmployeeCV` 1:Many `CVEducation`
- `EmployeeCV` 1:Many `CVLanguage`
