/**
 * Seed Script - Verify Missing Values
 * 
 * Purpose: Check for any remaining NULL values in fields that should have defaults
 * 
 * Features:
 * - Idempotent: Safe to run repeatedly
 * - Non-destructive: Only reads data
 * - Reports any remaining issues
 * 
 * Run with: npx tsx prisma/seed-missing-values.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🔍 Checking for missing values in database...\n')

  // ============================================
  // 1. Check Delivery fields
  // ============================================
  console.log('📦 Checking Deliveries...')
  
  // Check for any remaining null values in nullable fields
  const deliveryNullCounts = await Promise.all([
    prisma.delivery.count({ where: { senderEmail: null } }),
    prisma.delivery.count({ where: { senderAddress: null } }),
    prisma.delivery.count({ where: { destinationCity: null } }),
    prisma.delivery.count({ where: { destinationProvince: null } }),
    prisma.delivery.count({ where: { itemTypeId: null } }),
    prisma.delivery.count({ where: { courierId: null } }),
    prisma.delivery.count({ where: { customerId: null } }),
    prisma.delivery.count({ where: { estimatedDeliveryAt: null } }),
  ])
  
  console.log(`  - senderEmail null: ${deliveryNullCounts[0]}`)
  console.log(`  - senderAddress null: ${deliveryNullCounts[1]}`)
  console.log(`  - destinationCity null: ${deliveryNullCounts[2]}`)
  console.log(`  - destinationProvince null: ${deliveryNullCounts[3]}`)
  console.log(`  - itemTypeId null: ${deliveryNullCounts[4]}`)
  console.log(`  - courierId null: ${deliveryNullCounts[5]}`)
  console.log(`  - customerId null: ${deliveryNullCounts[6]}`)
  console.log(`  - estimatedDeliveryAt null: ${deliveryNullCounts[7]}`)

  // ============================================
  // 2. Check Customer fields
  // ============================================
  console.log('\n👥 Checking Customers...')
  
  const customerNullCounts = await Promise.all([
    prisma.customer.count({ where: { email: null } }),
    prisma.customer.count({ where: { address: null } }),
    prisma.customer.count({ where: { addressDetail: null } }),
    prisma.customer.count({ where: { city: null } }),
    prisma.customer.count({ where: { province: null } }),
    prisma.customer.count({ where: { postalCode: null } }),
    prisma.customer.count({ where: { notes: null } }),
    prisma.customer.count({ where: { tags: null } }),
    prisma.customer.count({ where: { alternativePhones: null } }),
    prisma.customer.count({ where: { isActive: null } }),
  ])
  
  console.log(`  - email null: ${customerNullCounts[0]}`)
  console.log(`  - address null: ${customerNullCounts[1]}`)
  console.log(`  - addressDetail null: ${customerNullCounts[2]}`)
  console.log(`  - city null: ${customerNullCounts[3]}`)
  console.log(`  - province null: ${customerNullCounts[4]}`)
  console.log(`  - postalCode null: ${customerNullCounts[5]}`)
  console.log(`  - notes null: ${customerNullCounts[6]}`)
  console.log(`  - tags null: ${customerNullCounts[7]}`)
  console.log(`  - alternativePhones null: ${customerNullCounts[8]}`)
  console.log(`  - isActive null: ${customerNullCounts[9]}`)

  // ============================================
  // 3. Check Courier fields
  // ============================================
  console.log('\n🚗 Checking Couriers...')
  
  const courierNullCounts = await Promise.all([
    prisma.courier.count({ where: { licensePlate: null } }),
    prisma.courier.count({ where: { brand: null } }),
    prisma.courier.count({ where: { year: null } }),
    prisma.courier.count({ where: { color: null } }),
    prisma.courier.count({ where: { simNumber: null } }),
  ])
  
  console.log(`  - licensePlate null: ${courierNullCounts[0]}`)
  console.log(`  - brand null: ${courierNullCounts[1]}`)
  console.log(`  - year null: ${courierNullCounts[2]}`)
  console.log(`  - color null: ${courierNullCounts[3]}`)
  console.log(`  - simNumber null: ${courierNullCounts[4]}`)

  // ============================================
  // Summary
  // ============================================
  const totalNulls = [...deliveryNullCounts, ...customerNullCounts, ...courierNullCounts].reduce((a, b) => a + b, 0)
  
  console.log('\n' + '='.repeat(50))
  if (totalNulls === 0) {
    console.log('✅ All fields have valid values!')
  } else {
    console.log(`⚠️  Found ${totalNulls} null values across all tables`)
    console.log('These are optional fields and can be left as null.')
  }
  console.log('='.repeat(50))
}

main()
  .catch((e) => {
    console.error('❌ Check failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
