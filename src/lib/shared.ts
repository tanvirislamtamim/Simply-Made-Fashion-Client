import { z } from "zod";

export const UserRoleSchema = z.enum(["CUSTOMER", "STAFF", "ADMIN", "SUPER_ADMIN"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const OrderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const PaymentStatusSchema = z.enum([
  "PENDING",
  "AUTHORIZED",
  "PAID",
  "FAILED",
  "REFUNDED",
  "CANCELLED",
]);
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

export const PaymentMethodSchema = z.enum(["COD", "BKASH", "SSLCOMMERZ"]);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

/**
 * All monetary amounts in the database and API are stored as integer paisa.
 * 1 BDT (৳) = 100 paisa.
 */
export function bdtToPaisa(bdt: number): number {
  return Math.round(bdt * 100);
}

export function paisaToBdt(paisa: number): number {
  return paisa / 100;
}

export function formatBdtFromPaisa(paisa: number, options?: { showDecimals?: boolean }): string {
  const bdt = paisaToBdt(paisa);
  const showDecimals = options?.showDecimals ?? paisa % 100 !== 0;

  const formatted = new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(bdt);

  return `৳${formatted}`;
}
