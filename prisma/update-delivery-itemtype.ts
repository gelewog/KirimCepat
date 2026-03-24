import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Memulai update item_type untuk deliveries...\n');

  // Get all item types
  const itemTypes = await prisma.itemType.findMany({
    select: { id: true, name: true }
  });

  console.log(`📋 Total item types: ${itemTypes.length}`);

  // Get all deliveries
  const deliveries = await prisma.delivery.findMany({
    select: { id: true }
  });

  console.log(`📋 Total deliveries: ${deliveries.length}\n`);

  // Update each delivery with random itemTypeId
  let updated = 0;
  for (const delivery of deliveries) {
    // Randomly select an item type
    const randomIndex = Math.floor(Math.random() * itemTypes.length);
    const selectedItemType = itemTypes[randomIndex];

    await prisma.delivery.update({
      where: { id: delivery.id },
      data: {
        itemTypeId: selectedItemType.id,
        itemType: selectedItemType.name
      }
    });

    updated++;
  }

  console.log(`✅ Berhasil mengupdate ${updated} deliveries!`);

  // Show sample data
  const sampleDeliveries = await prisma.delivery.findMany({
    take: 5,
    select: {
      id: true,
      trackingCode: true,
      itemType: true,
      itemTypeId: true
    }
  });

  console.log('\n📊 Sample data (5 pertama):');
  for (const d of sampleDeliveries) {
    console.log(`   - ${d.trackingCode}`);
    console.log(`     📦 Item Type: ${d.itemType} (ID: ${d.itemTypeId})`);
  }

  console.log('\n👋 Selesai.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
