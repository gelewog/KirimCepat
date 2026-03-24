import { prisma } from '@/lib/prisma'

async function checkBankData() {
  const bankConfigs = await prisma.systemConfig.findMany({
    where: {
      key: { startsWith: 'courier_bank_' }
    }
  })
  
  console.log('=== Bank Data in SystemConfig ===')
  console.log('Total:', bankConfigs.length)
  
  if (bankConfigs.length > 0) {
    console.log('\nSample:')
    bankConfigs.slice(0, 3).forEach(c => {
      console.log('Key:', c.key)
      console.log('Value:', c.value)
      console.log('---')
    })
  }
  
  await prisma.$disconnect()
}

checkBankData()
