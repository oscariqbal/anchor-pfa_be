# Transaction

## API Design

---

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST |  `/transactions` | Create a transaction |
| PATCH | `/transactions/:id` | Update a transaction |
| DELETE | `transactions/:id` | Delete a transaction |
| GET | `/transactions/:id` | View a transaction
| GET | `/transactions` | View all transactions |

## 1. Expected Request

### Create

```text
{
  "type": "",
  "amount": ,
  "note": "",
  "datetime": 2026-08-26T20:07,
  "sourceWalletId": ,
  "destinationWalletId": 
}
```

### Edit

```text
{
  "": 
}
```

### Delete

```text
{}
```

### View a transaction

```text
{}
```

### View all transactions

```text
{}
```

## 2. Response

### Success

```text
{
  "message": "xxx success",
  "data": [
    {
      "id": ,
      "type": "EXPENSE",
      "amount": "",
      "note": "",
      "datetime": 2026-08-26T20:07,
      "sourceWallet": {
          "id": ,
          "name": ""
      },
      "destinationWallet": null
    },
    {
      "id": ,
      "type": "TRANSFER",
      "amount": "",
      "note": "",
      "datetime": 2026-08-26T20:07,
      "sourceWallet": {
          "id": ,
          "name": ""
      },
      "destinationWallet": {
          "id": ,
          "name": ""
      }
    },
    {
      "id": ,
      "type": "INCOME",
      "amount": "",
      "note": "",
      "datetime": 2026-08-26T20:07,
      "sourceWallet": null,
      "destinationWallet": {
          "id": ,
          "name": ""
      }
    },
  ],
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