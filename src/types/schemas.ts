import { z } from 'zod'

export const userSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['admin', 'editor', 'viewer']),
  status: z.enum(['active', 'inactive', 'pending']),
  joinedAt: z.iso.date(),
  avatar: z.string().min(1),
})

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  price: z.number().finite().nonnegative(),
  stock: z.number().int().nonnegative(),
  status: z.enum(['in_stock', 'low_stock', 'out_of_stock']),
  image: z.string(),
})

export const paymentStatusSchema = z.enum(['paid', 'pending', 'refunded', 'unknown'])
export const fulfillmentStatusSchema = z.enum([
  'processing',
  'fulfilled',
  'shipped',
  'cancelled',
  'unknown',
])

export const orderSchema = z.object({
  id: z.string().min(1),
  customer: z.string().min(1),
  email: z.string().email(),
  total: z.number().finite().nonnegative(),
  status: z.enum(['completed', 'processing', 'cancelled', 'shipped']),
  date: z.iso.date(),
  payment: paymentStatusSchema,
  fulfillment: fulfillmentStatusSchema,
})

export const legacyOrderSchema = orderSchema.omit({ payment: true, fulfillment: true })

export const notificationSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  createdAt: z.iso.datetime(),
  category: z.enum(['orders', 'inventory', 'system']),
  read: z.boolean(),
})
