/**
 * Migration Script: Migrate Courier Settings from SystemConfig to CourierSettings
 * 
 * This script migrates courier settings stored in SystemConfig to the new 
 * CourierSettings table for better performance and type safety.
 * 
 * Run with: npx ts-node prisma/migrate-courier-settings.ts
 */

import { prisma } from '@/lib/prisma'

async function migrateCourierSettings() {
  console.log('Starting courier settings migration...')
  
  try {
    // Get all couriers
    const couriers = await prisma.courier.findMany({
      select: { id: true }
    })
    
    console.log(`Found ${couriers.length} couriers to check for settings.`)
    
    let migratedCount = 0
    let skippedCount = 0
    
    for (const courier of couriers) {
      // Check if settings exist in SystemConfig
      const existingSettings = await prisma.systemConfig.findMany({
        where: {
          key: {
            in: [
              `courier_notifications_${courier.id}`,
              `courier_language_${courier.id}`,
              `courier_darkMode_${courier.id}`
            ]
          }
        }
      })
      
      if (existingSettings.length === 0) {
        // No existing settings, create default entry in CourierSettings
        await prisma.courierSettings.create({
          data: {
            courierId: courier.id,
            notifications: true,
            language: 'id',
            darkMode: false
          }
        })
        console.log(`Created default settings for courier ${courier.id}`)
        migratedCount++
        continue
      }
      
      // Parse existing settings
      const settingsObj: Record<string, string> = {}
      existingSettings.forEach(s => {
        const key = s.key.replace(`courier_`, '').replace(`_${courier.id}`, '')
        settingsObj[key] = s.value
      })
      
      // Check if CourierSettings already exists
      const existingCourierSettings = await prisma.courierSettings.findUnique({
        where: { courierId: courier.id }
      })
      
      if (existingCourierSettings) {
        console.log(`Settings already exist for courier ${courier.id}, skipping...`)
        skippedCount++
        continue
      }
      
      // Create new CourierSettings from SystemConfig data
      await prisma.courierSettings.create({
        data: {
          courierId: courier.id,
          notifications: settingsObj.notifications !== 'false',
          language: settingsObj.language || 'id',
          darkMode: settingsObj.darkMode === 'true'
        }
      })
      
      console.log(`Migrated settings for courier ${courier.id}`)
      migratedCount++
    }
    
    console.log(`\nMigration complete!`)
    console.log(`- Migrated: ${migratedCount}`)
    console.log(`- Skipped: ${skippedCount}`)
    console.log(`- Total: ${couriers.length}`)
    
  } catch (error) {
    console.error('Migration failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Run migration
migrateCourierSettings()
  .then(() => {
    console.log('Migration script completed successfully.')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Migration script failed:', error)
    process.exit(1)
  })
