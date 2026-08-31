# Wallet Management

Wallet define user's money location and act as an identity to a transaction that represent user's financial decision's money location.

Decisions made:
1. About fields  
    - none

2. About update and delete  
    - Update and/or delete wallet are allowed because we want to give as much flexibility as we can while respecting user's decision.
    - Update and/or delete decision are all on user's hand. User must be aware of the consequences before committing to update and/or delete the wallet. Surely we will warn and explain all the consequences.
    - Update wallet may affect: Transaction (Will also change transaction money location)
    - Delete wallet may affect: Transaction (Will also delete transaction related)
    - There will be kind of hard confirmation on wallet deletion: "This wallet contains 2.708 transaction. Destroying this wallet will permanently remove all related data. Are you sure? Type DESTROY to confirm"
    - On the other hand, we will soon provide 'archive' action to hide and block wallet from being used again, while maintaining the transaction related.

## 1. Create wallet

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| userId | number | required | Wallet's ownership |
| type | enum | required | Wallet's type |
| name | string | required | Wallet's name |
| description | string | optional | Wallet's description |

### **Business Rule**  

- none

### **System Precondition**

- User must be active

### **System Process**

- Identificate user
- Validate data
- Create new wallet data

### **System Postcondition**

- Wallet created

## 2. Update wallet

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| walletId | number | required | Wallet's id |
| userId | number | required | Wallets's ownership |
| type | enum | optional | Wallet's type |
| name | string | optional | Wallet's name |
| description | string | optional | Wallet's description |

### **Business Rule**  

- Wallet update will affect related transactions
- If type was changed, type is required
- If name was changed, name is required

### **System Precondition**

- User must be active
- There must be at least one wallet

### **System Process**

- Identificate user
- Validate data
- Find old wallet data
- Update wallet data
- Send new wallet data

### **System Postcondition**

- Wallet updated

## 3. Delete wallet

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| walletId | number | required | Wallet's id |
| userId | number | required | Wallets's ownership |

### **Business Rule**  

- Wallet deletion will also delete the related transactions

### **System Precondition**

- User must be active
- There must be at least one wallet

### **System Process**

- Identificate user
- Validate data
- Find wallet data
- If the wallet have transaction, delete them first
- Delete wallet data

### **System Postcondition**

- Wallet deleted
- If the wallet have transaction, related transaction deleted

## 4. View wallet

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| walletId | number | required | Wallet's id |
| userId | number | required | Wallets's ownership |

### **Business Rule**  

- none

### **System Precondition**

- User must be active
- There must be at least one wallet

### **System Process**

- Identificate user
- Validate data
- Find wallet data
- Get data from one wallet
- Count wallet balance
- Send wallet data along with wallet balance

### **System Postcondition**

- Wallet data sent

## 5. View wallets

### **Input Spesification**

| Field | Type | Properties | Description |
|-------|------|------------|-------------|
| walletId | number | required | Wallet's id |
| userId | number | required | Wallets's ownership |

### **Business Rule**  

- none

### **System Precondition**

- User must be active
- There must be at least one wallet

### **System Process**

- Identificate user
- Get data from wallets
- Count wallets balance
- Send wallet datas along with their balances

### **System Postcondition**

- Wallet datas sent