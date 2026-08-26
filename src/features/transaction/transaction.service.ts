import { prisma } from "../../lib/prisma";
import { AppError } from "../../errors/app-error"
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import { format } from "date-fns";
import { CreateInput, UpdateInput } from "./transaction.schema";
import { getWalletBalance } from "../../helpers/get-wallet-balance";

// Create
export async function create(data: CreateInput, userId: number) {
  const { type, amount, note, time, sourceWalletId, destinationWalletId } = data;

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }
    
  const utcTime = fromZonedTime(
    time,
    user.timezone
  );

  if (utcTime > new Date()) {
    throw new AppError(422, {
      field: {
        time: ["Transaction time cannot be in the future"]
      }
    })
  }

  if (type === "INCOME") {

    if (destinationWalletId == null) {
      throw new AppError(422, {
        field: {
          destinationWalletId: ["Destination wallet is required"]
        }
      })
    }

    const destinationWallet = await prisma.wallet.findFirst({
      where: {
        userId,
        id: destinationWalletId,
      },
      select: {
        id: true
      }
    })

    if (!destinationWallet) {
      throw new AppError(404, {
        field: {
          destinationWalletId: ["Destination wallet not found"]
        }
      })
    }

    const newTransaction = await prisma.transaction.create({
      data: {
        type,
        amount,
        note,
        time: utcTime,
        sourceWalletId: null,
        destinationWalletId
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }

  } else if (type === "EXPENSE") {

    if (sourceWalletId == null) {
      throw new AppError(422, {
        field: {
          sourceWalletId: ["Source wallet is required"]
        }
      })
    }

    const sourceWallet = await prisma.wallet.findFirst({
      where: {
        userId,
        id: sourceWalletId
      },
      select: {
        id: true
      }
    })

    if (!sourceWallet) {
      throw new AppError(404, {
        field: {
          sourceWalletId: ["Source wallet not found"]
        }
      })
    }

    const sourceWalletBalance = await getWalletBalance(sourceWalletId)

    if (sourceWalletBalance.lessThan(amount)) {
      throw new AppError(422, {
        general: ["Insufficient wallet balance"]
      })
    }

    const newTransaction = await prisma.transaction.create({
      data: {
        type,
        amount,
        note,
        time: utcTime,
        sourceWalletId,
        destinationWalletId: null
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }

  } else if (type === "TRANSFER") {

    if (sourceWalletId == null) {
      throw new AppError(422, {
        field: {
          sourceWalletId: ["Source wallet is required"]
        }
      })
    }

    if (destinationWalletId == null) {
      throw new AppError(422, {
        field: {
          destinationWalletId: ["Destination wallet is required"]
        }
      })
    }

    if (sourceWalletId === destinationWalletId) {
      throw new AppError(409, {
        field: {
          sourceWalletId: ["Source wallet and destination wallet cannot be the same"],
          destinationWalletId: ["Source wallet and destination wallet cannot be the same"]
        }
      })
    }

    const [sourceWallet, destinationWallet] = await Promise.all([
      prisma.wallet.findFirst({
        where: {
          userId,
          id: sourceWalletId
        },
        select: {
          id: true
        }
      }),
      prisma.wallet.findFirst({
        where: {
          userId,
          id: destinationWalletId
        },
        select: {
          id: true
        }
      })
    ])

    if (!sourceWallet) {
      throw new AppError(404, {
        field: {
          sourceWalletId: ["Source wallet not found"]
        }
      })
    }

    if (!destinationWallet) {
      throw new AppError(404, {
        field: {
          destinationWalletId: ["Destination wallet not found"]
        }
      })
    }

    const sourceWalletBalance = await getWalletBalance(sourceWalletId)
      
    if (sourceWalletBalance.lessThan(amount)) {
      throw new AppError(422, {
        general: ["Insufficient wallet balance"]
      })
    }

    const newTransaction = await prisma.transaction.create({
      data: {
        type,
        amount,
        note,
        time: utcTime,
        sourceWalletId,
        destinationWalletId
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }
  }
}

// Update
export async function update(data: UpdateInput, transactionId: number, userId: number) {
  if (Object.keys(data).length === 0) {
    throw new AppError(422, {
      general: ["At least one field is required"]
    })
  }

  const oldTransaction = await prisma.transaction.findFirst({
    where: {
      id: transactionId,
      OR: [
        {
          sourceWallet: {
            userId
          }
        },
        {
          destinationWallet: {
            userId
          }
        }
      ]
    },
    select: {
      id: true,
      type: true,
      amount: true,
      note: true,
      time: true,
      sourceWalletId: true,
      destinationWalletId: true,
    }
  })

  if (!oldTransaction) {
    throw new AppError(404, {
      general: ["Transaction not found"]
    })
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }
  
  let utcTime: Date | undefined

  if (data.time !== undefined) {
    utcTime = fromZonedTime(
      data.time,
      user.timezone
    );

    if (utcTime > new Date()) {
      throw new AppError(422, {
        field: {
          time: ["Transaction time cannot be in the future"]
        }
      })
    }
  }

  const effectiveData = {
    type: data.type ?? oldTransaction.type,
    amount: data.amount ?? oldTransaction.amount,
    sourceWalletId: data.sourceWalletId ?? oldTransaction.sourceWalletId,
    destinationWalletId: data.destinationWalletId ?? oldTransaction.destinationWalletId,
  }
  
  const { type, amount, sourceWalletId, destinationWalletId } = effectiveData
  
  if (type === "INCOME") {

    if (destinationWalletId == null) {
      throw new AppError(422, {
        field: {
          destinationWalletId: ["Destination wallet is required"]
        }
      })
    }

    const destinationWallet = await prisma.wallet.findFirst({
      where: {
        userId,
        id: destinationWalletId,
      },
      select: {
        id: true
      }
    })

    if (!destinationWallet) {
      throw new AppError(404, {
        field: {
          destinationWalletId: ["Destination wallet not found"]
        }
      })
    }

    const newTransaction = await prisma.transaction.update({
      where: {
        id: transactionId
      },
      data: {
        type,
        amount,
        note: data.note,
        time: utcTime,
        sourceWalletId: null,
        destinationWalletId
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }

  } else if (type === "EXPENSE") {

    if (sourceWalletId == null) {
      throw new AppError(422, {
        field: {
          sourceWalletId: ["Source wallet is required"]
        }
      })
    }

    const sourceWallet = await prisma.wallet.findFirst({
      where: {
        userId,
        id: sourceWalletId
      },
      select: {
        id: true
      }
    })

    if (!sourceWallet) {
      throw new AppError(404, {
        field: {
          sourceWalletId: ["Source wallet not found"]
        }
      })
    }

    const sourceWalletBalance = await getWalletBalance(sourceWalletId, transactionId)

    if (sourceWalletBalance.lessThan(amount)) {
      throw new AppError(422, {
        general: ["Insufficient wallet balance"]
      })
    }

    const newTransaction = await prisma.transaction.update({
      where: {
        id: transactionId
      },
      data: {
        type,
        amount,
        note: data.note,
        time: utcTime,
        sourceWalletId,
        destinationWalletId: null
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }

  } else if (type === "TRANSFER") {

    if (sourceWalletId == null) {
      throw new AppError(422, {
        field: {
          sourceWalletId: ["Source wallet is required"]
        }
      })
    }

    if (destinationWalletId == null) {
      throw new AppError(422, {
        field: {
          destinationWalletId: ["Destination wallet is required"]
        }
      })
    }

    if (sourceWalletId === destinationWalletId) {
      throw new AppError(409, {
        field: {
          sourceWalletId: ["Source wallet and destination wallet cannot be the same"],
          destinationWalletId: ["Source wallet and destination wallet cannot be the same"]
        }
      })
    }

    const [sourceWallet, destinationWallet] = await Promise.all([
      prisma.wallet.findFirst({
        where: {
          userId,
          id: sourceWalletId
        },
        select: {
          id: true
        }
      }),
      prisma.wallet.findFirst({
        where: {
          userId,
          id: destinationWalletId
        },
        select: {
          id: true
        }
      })
    ])

    if (!sourceWallet) {
      throw new AppError(404, {
        field: {
          sourceWallet: ["Source wallet not found"]
        }
      })
    }

    if (!destinationWallet) {
      throw new AppError(404, {
        field: {
          destinationWalletId: ["Destination wallet not found"]
        }
      })
    }

    const sourceWalletBalance = await getWalletBalance(sourceWalletId, transactionId)
      
    if (sourceWalletBalance.lessThan(amount)) {
      throw new AppError(422, {
        general: ["Insufficient wallet balance"]
      })
    }

    const newTransaction = await prisma.transaction.update({
      where: {
        id: transactionId
      },
      data: {
        type,
        amount,
        note: data.note,
        time: utcTime,
        sourceWalletId,
        destinationWalletId
      }
    })

    const localTime = toZonedTime(
      newTransaction.time,
      user.timezone
    );

    return {
      ...newTransaction,
      time: format(localTime, "yyyy-MM-dd'T'HH:mm")
    }
  }
}

// Delete
export async function remove(transactionId: number, userId: number) {
  const transaction = await prisma.transaction.findFirst({
    where: {
      id: transactionId,
      OR: [
        {
          sourceWallet: {
            userId
          }
        },
        {
          destinationWallet: {
            userId
          }
        }
      ]
    },
    select: {
      id: true
    }
  })

  if (!transaction) {
    throw new AppError(404, {
      general: ["Transaction not found"]
    })
  }

  await prisma.transaction.delete({
    where: {
      id: transactionId
    }
  })
}

// View a transaction
export async function getTransaction(transactionId: number, userId: number) {
  const transaction = await prisma.transaction.findUnique({
    where: {
      id: transactionId,
      OR: [
        {
          sourceWallet: {
            userId
          }
        },
        {
          destinationWallet: {
            userId
          }
        }
      ]
    },
    select: {
      id: true,
      type: true,
      amount: true,
      note: true,
      time: true,
      sourceWallet: {
        select: {
          id: true,
          name: true,
        }
      },
      destinationWallet: {
        select: {
          id: true,
          name: true,
        }
      }
    },
  });

  if (!transaction) {
    throw new AppError(404, {
      general: ["Transaction not found"]
    });
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }

  const localTime = toZonedTime(
    transaction.time,
    user.timezone
  );

  return {
    ...transaction,
    time: format(localTime, "yyyy-MM-dd'T'HH:mm")
  }
}

// View all transactions
export async function getAllTransactions(userId: number) {
  const transactions = await prisma.transaction.findMany({
    where: {
      OR: [
        {
          sourceWallet: {
            userId
          }
        },
        {
          destinationWallet: {
            userId
          }
        },
      ]
    },
    select: {
      id: true,
      type: true,
      amount: true,
      note: true,
      time: true,
      sourceWallet: {
        select: {
          id: true,
          name: true,
        }
      },
      destinationWallet: {
        select: {
          id: true,
          name: true,
        }
      }
    },
  })

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
    select: {
      timezone: true
    }
  })

  if (!user) {
    throw new AppError(404, {
      general: ["User not found"]
    })
  }

  const localTransactions = transactions.map((transaction) => ({
    ...transaction,
    time: format(toZonedTime(transaction.time, user.timezone), "yyyy-MM-dd'T'HH:mm")
  }))

  return localTransactions
}