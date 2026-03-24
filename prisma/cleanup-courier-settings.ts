import { prisma } from '@/lib/prisma'

async function cleanupOldCourierSettings() {
  console.log('=== Cleaning up old courier settings from SystemConfig ===\n')
  
  // Delete old courier settings
  const result = await prisma.systemConfig.deleteMany({
    where: {
      key: {
        startsWith: 'courier_'
      }
    }
  })
  
  console.log(`✅ Deleted ${result.count} old courier settings from SystemConfig.`)
  
  // Verify old settings are gone
  const remainingOld = await prisma.systemConfig.findMany({
    where: {
      key: {
        startsWith: 'courier_'
      }
    }
  })
  console.log(`Remaining courier settings in SystemConfig: ${remainingOld.length}`)
  
  // Verify new table has data
  const newSettings = await prisma.courierSettings.findMany()
  console.log(`\n✅ New CourierSettings table: ${newSettings.length} records`)
  
  console.log('\n=== Cleanup complete! ===')
  await prisma.$disconnect()
}

cleanupOldCourierSettings()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
