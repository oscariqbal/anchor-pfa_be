import userSeed from "./seeds/user.seed"
import walletSeed from "./seeds/wallet.seed"
import transactionSeed from "./seeds/transaction.seed"

async function main() {
  //await userSeed(3)
  // await walletSeed(12)
  await transactionSeed(180)
}

main()