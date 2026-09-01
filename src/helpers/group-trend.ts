import { Prisma } from "@prisma/client";
import { GranularityType } from "../features/transaction/transaction.schema";
import { parseISO, startOfWeek, format } from "date-fns";

type TrendItem = {
  amount: Prisma.Decimal
  time: string
};

type GroupedTrendItem = {
  time: string
  amount: number
};

function getGroupKey(time: string, granularity: GranularityType) {
  if (granularity === "week") {
    const date = parseISO(time)
    const weekStart = startOfWeek(date, {weekStartsOn: 1})

    return format(weekStart, "yyyy-MM-dd")

  } else if (granularity === "month") {
    return time.slice(0, 7)
  }

  return time.slice(0, 10)
}

export function groupTrend(transactions: TrendItem[], granularity: GranularityType): GroupedTrendItem[] {
  const grouped = new Map<string, number>()

  for (const transaction of transactions) {
    const key = getGroupKey(transaction.time, granularity)
    const amount = Number(transaction.amount)

    grouped.set(key, (grouped.get(key) ?? 0) + amount)
  }

  return Array.from(
    grouped,
    ([time, amount]) => ({ time, amount })
  )
}