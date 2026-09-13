import userSeed from "./seeds/user.seed"
import walletSeed from "./seeds/wallet.seed"
import transactionSeed from "./seeds/transaction.seed"

async function main() {
  await userSeed(2)
  await walletSeed(5)
  await transactionSeed(2000)
}

main()