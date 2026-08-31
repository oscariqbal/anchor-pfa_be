# Wallet

## Calculation

---

## 1. Wallet Balance

Wallet Balance = (Wallet Total Income) + (Wallet Total Transfer Income) - (Wallet Total Expense) - (Wallet Total Transfer Expense)

Wallet Total Income = (SUM on TRANSACTIONS where destinationWalletId = {wallet id} and where type = "INCOME")

Wallet Total Transfer Income = (SUM on TRANSACTIONS where destinationWalletId = {wallet id} and where type = "TRANSFER")

Wallet Total Expense = (SUM on TRANSACTIONS where sourceWalletId = {wallet id} and where type = "EXPENSE")

Wallet Total Transfer Expense = (SUM on TRANSACTIONS where sourceWalletId = {wallet id} and where type = "TRANSFER")