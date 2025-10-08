import { db } from './index';
import { specializations } from './schema';

async function seed() {
  console.log('🌱 Seeding database...');

  // Seed specializations
  const specializationsData = [
    {
      name: 'Kitchens',
      slug: 'kitchens',
      description: 'Custom kitchen cabinets and installations',
      iconName: '🔪',
    },
    {
      name: 'Furniture',
      slug: 'furniture',
      description: 'Custom furniture design and building',
      iconName: '🪑',
    },
    {
      name: 'Stairs',
      slug: 'stairs',
      description: 'Stair construction and railing installation',
      iconName: '🪜',
    },
    {
      name: 'Custom Work',
      slug: 'custom-work',
      description: 'Custom carpentry projects',
      iconName: '🛠️',
    },
    {
      name: 'Outdoor',
      slug: 'outdoor',
      description: 'Outdoor decks, pergolas, and structures',
      iconName: '🏡',
    },
    {
      name: 'Repairs',
      slug: 'repairs',
      description: 'Carpentry repairs and maintenance',
      iconName: '🔧',
    },
    {
      name: 'Cabinets',
      slug: 'cabinets',
      description: 'Built-in cabinets and storage solutions',
      iconName: '🗄️',
    },
    {
      name: 'Finishing',
      slug: 'finishing',
      description: 'Trim work, molding, and finishing touches',
      iconName: '✨',
    },
  ];

  console.log('Seeding specializations...');
  await db.insert(specializations).values(specializationsData).onConflictDoNothing();
  console.log('✅ Specializations seeded');

  console.log('🎉 Seeding complete!');
  process.exit(0);
}

seed().catch(error => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});
