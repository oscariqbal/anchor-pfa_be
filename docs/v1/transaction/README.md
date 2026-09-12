# Transaction

Transaction define user's financial decision that users want to track.

Decisions made:
1. About fields 
    - All transaction type be in one use case because there are not many different system process

2. About update and delete  
    - Update and/or delete are allowed because we want to give as much flexibility as we can while respecting user's decision.
    - Update and/or delete decision are all on user's hand. User must be aware of the consequences before committing to update and/or delete the transaction. Surely we will warn and explain all the consequences.

In the end, we want to ensure that transaction can represent user's financial decision as pure as possible, while maintaining the flexibility, simplicity and convenience which is align with the app main purposes.

## 1. Create transaction

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| userId | number | required | Transaction's ownership |
| type | enum | required | Transaction's type |
| amount | number | required | Amount of money |
| note | string | required | Transaction's note |
| datetime | datetime | required | Transaction's datetime |
| sourceWalletId | number | optional | Transaction's source wallet |
| destinationWalletId | number | optional | Transaction's destination wallet |

### **Business Rule**  

- amount is required and must be positive
- note is required
- datetime cannot be in the future
- datetime set to utc format

** If type is INCOME: **
- destinationWallet is required
- destinationWalletId must provided in wallet
- sourceWalletId set to null

** If type is EXPENSE: **
- sourceWallet is required
- sourceWalletId must provided in wallet
- sourceWallet balance must be more than amount
- destinationWallet set to null

** If type is TRANSFER: **
- sourceWalletId and destinationWalletid is required
- sourceWalletId and destinationWalletid must provided in wallet
- sourceWalletId and destinationWalletid cannot be the same
- sourceWallet balance must be more than amount

### **System Precondition**

- User must be active

### **System Process**

- Identificate user
- Validate data
- Create new transaction's data

### **System Postcondition**

- Transaction created

## 2. Update transaction

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| transactionId | number | required | Transaction's id |
| userId | number | required | Transaction's ownership |
| type | enum | optional | Transaction's type |
| amount | number | optional | Amount of money |
| note | string | optional | Transaction's note |
| datetime | datetime | optional | Transaction's datetime |
| sourceWalletId | number | optional | Transaction's source wallet |
| destinationWalletId | number | optional | Transaction's destination wallet |

### **Business Rule**

- If amount was changed, amount is required and must be positive
- If amount was changed and type is EXPENSE or TRANSFER, amount cannot exceed sourceWalletId available balance
- If note was changed, note is required
- If datetime was changed, datetime cannot be in the future
- If datetime was changed, datetime set to utc format
- If sourceWalletId was changed, sourceWalletId balance must be more than amount
- If sourceWalletId was changed, sourceWalletId must provided in wallet
- If destinationWalletId was changed, destinationWalletId must provided in wallet

** If type was changed to INCOME: **
- destinationWallet is required
- destinationWalletId must provided in wallet
- sourceWalletId set to null

** If type was changed to EXPENSE: **
- sourceWallet is required
- sourceWalletId must provided in wallet
- sourceWallet balance must be more than amount
- destinationWallet set to null

** If type was changed to TRANSFER: **
- sourceWalletId and destinationWalletid is required
- sourceWalletId and destinationWalletid must provided in wallet
- sourceWalletId and destinationWalletid cannot be the same
- sourceWallet balance must be more than amount

### **System Precondition**

- User must be active
- There must be at least one transaction

### **System Process**

- Identificate user
- Validate data
- Find old transaction data
- Update transaction data
- Send new transaction data

### **System Postcondition**

- Transaction updated

## 3. Delete transaction

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| transactionId | number | required | Transaction's id |
| userId | number | required | Transaction's ownership |

### **Business Rule**  

- none

### **System Precondition**

- User must be active
- There must be at least one transaction

### **System Process**

- Identificate user
- Validate data
- Find transaction data
- Delete transaction data

### **System Postcondition**

- Transaction deleted

## 4. Get transaction

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| transactionId | number | required | Transaction's id |
| userId | number | required | Transaction's ownership |

### **Business Rule**  

- none

### **System Precondition**

- User must be active
- There must be at least one transaction

### **System Process**

- Identificate user
- Validate data
- FInd transaction data
- Get all data from one transaction
- Send transaction data

### **System Postcondition**

- Transaction data sent

## 5. Get transactions

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| transactionId | number | required | Transaction's id |
| userId | number | required | Transaction's ownership |

### **Business Rule**  

- none

### **System Precondition**

- User must be active
- There must be at least one transaction

### **System Process**

- Identificate user
- Validate data
- Get data from transactions
- Send transaction datas

### **System Postcondition**

- Transaction datas sent

## 6. Get summary

### **Input Spesification**

| Query | Type | Properties | Description |
|-------|------|------------|-------------|
| type | enum | required | Transaction's type |
| from | datetime | required | Transaction's time |
| to | datetime | required | Transaction's time |

### **Business Rule**  

- none

### **System Precondition**

- User must be active
- There must be at least one transaction

### **System Process**

- Identificate user
- Validate data
- Get data from transactions
- Send transaction datas

### **System Postcondition**

- Transaction summary sent