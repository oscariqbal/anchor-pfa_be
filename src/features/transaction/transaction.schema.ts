import { z } from "zod";
import { TransactionType } from "@prisma/client";

// === Params ===

export const paramsSchema = z.object({
  id: z
    .coerce
    .number("Transaction id must be a number")
    .int("Transaction id must be an integer")
    .positive("Transaction id must be positive")
})

// === Query ===

const GranularityEnum = ["day", "week", "month"]

export const querySchema = z.object({
  page: z
    .coerce
    .number("Transaction page must be a number")
    .optional(),
  limit: z
    .coerce
    .number("Transaction limit must be a number")
    .optional(),
  search: z
    .string("Transaction search must be a string")
    .optional(),
  sortBy: z
    .string("Transaction sort by must be a string")
    .optional(),
  granularity: z
    .enum(GranularityEnum, ("Invalid transaction granularity"))
    .optional(),
  type: z
    .enum(TransactionType, "Invalid transaction type")
    .optional(),
  from: z
    .iso
    .datetime({local: true})
    .optional(),
  to: z
    .iso
    .datetime({local: true})
    .optional(),
  walletId: z
    .coerce
    .number("Transaction wallet id must be a number")
    .int("Transaction wallet id must be an integer")
    .positive("Transaction wallet id must be positive")
    .optional(),
});

// === Body ===

export const createSchema = z.object({
  type: z
    .enum(TransactionType, "Invalid transaction type"),
  amount: z
    .coerce
    .number("Transaction amount must be a number")
    .positive("Transaction amount must be a positive number"),
  note: z
    .string("Transaction note must be a string")
    .trim()
    .min(1, "Transaction note is required")
    .max(255, "Transaction note must be at most 255 characters"),
  time: z
    .iso.datetime({local: true}),
  sourceWalletId: z
    .coerce
    .number("Source Wallet Id amount must be a number")
    .int("Source Wallet Id amount must be an integer")
    .positive("Source Wallet Id must be a positive number")
    .optional(),
  destinationWalletId: z
    .coerce
    .number("Destination Wallet Id amount must be a number")
    .int("Destination Wallet Id amount must be an integer")
    .positive("Destination Wallet Id must be a positive number")
    .optional(),
});

export const updateSchema = createSchema.partial().strict()

// === Types ===

export type CreateType = z.infer<typeof createSchema>;
export type UpdateType = z.infer<typeof updateSchema>;
export type QueryType = z.infer<typeof querySchema>;
export type ParamsType = z.infer<typeof paramsSchema>
export type GranularityType = z.infer<typeof GranularityEnum>;