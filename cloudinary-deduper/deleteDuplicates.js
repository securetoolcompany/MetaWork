require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

async function deleteDuplicates() {
  if (!fs.existsSync('duplicates.json')) {
    console.error('duplicates.json not found. Run findDuplicates.js first.');
    return;
  }
  
  const report = JSON.parse(fs.readFileSync('duplicates.json'));
  const groups = report.groups;
  
  console.log(`Found ${groups.length} duplicate groups to process`);
  console.log('Keeping first asset in each group, deleting the rest...\n');
  
  let totalDeleted = 0;
  
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    console.log(`\nGroup ${i + 1}/${groups.length}:`);
    console.log(`  Keeping: ${group[0].public_id}`);
    
    // Delete all except first
    const toDelete = group.slice(1).map(asset => asset.public_id);
    
    if (toDelete.length > 0) {
      console.log(`  Deleting: ${toDelete.join(', ')}`);
      
      try {
        const result = await cloudinary.api.delete_resources(toDelete);
        totalDeleted += toDelete.length;
        console.log(`  ✓ Deleted ${toDelete.length} assets`);
      } catch (error) {
        console.error(`  ✗ Error deleting:`, error.message);
      }
    }
  }
  
  console.log(`\n✓ Complete! Deleted ${totalDeleted} duplicate assets`);
}

deleteDuplicates().catch(console.error);
