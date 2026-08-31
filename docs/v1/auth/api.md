# Authentication API Design

---

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register |
| POST | `/auth/login` | Login |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | View account |

## 1. Expected Request

### Register

```text
{
  "name": "",
  "email": "",
  "password": ""
}
```

### Login

```text
{
  "email": "",
  "password": ""
}
```

### Logout

```text
{}
```

### View account

```text
{}
```

## 2. Response

### Success

```text
{
  "message": "xxx success",
  "data": {
    "id": ,
    "name": "",
    "email": ""
  },
  "errors": null,
}
```

### Validation error

```text
{
  "message": "Request validation failed",
  "data": null,
  "errors": {
    "field": {
      "": ["", "", ],
      "": ["", "", ],
    }
  }
}
```

### Business error

```text
{
  "message": "xxx failed",
  "data": null,
  "errors": {
    "field"?: {
      "": ["", "", ],
      "": ["", "", ],
    },
    "general"?: ["", "", ]
  }
}
```

### Exceptional error

```text
{
  "message": "Internal server error",
  "data": null,
  "errors": null
}
```