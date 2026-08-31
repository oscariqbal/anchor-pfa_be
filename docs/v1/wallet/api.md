# Wallet

## API Design

---

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST |  `/wallets` | Create a wallet |
| PATCH | `/wallets/:id` | Edit a wallet |
| DELETE | `wallets/:id` | Delete a wallet |
| GET | `/wallets/:id` | View a wallet
| GET | `/wallets` | View all wallets |

## 1. Expected Request

### Create

```text
{
  "type": "",
  "name": "",
  "description": ""
}
```

### Edit

```text
{
  "": ""
}
```

### Delete

```text
{}
```

### View a wallet

```text
{}
```

### View all wallets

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
    "type": "",
    "name": "",
    "description": "",
    "balance": ""
  },
  "errors": null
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