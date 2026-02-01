const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// Direct configuration
cloudinary.config({
  cloud_name: 'dplnacuyy',
  api_key: '679561563472943',
  api_secret: 'ZttLpCXR6cRrRmsfF2LwY12VMJY'
});

async function deleteDuplicates() {
  if (!fs.existsSync('duplicates.json')) {
    console.error('duplicates.json not found. Run findDuplicates.js first.');
    return;
  }
  
  const report = JSON.parse(fs.readFileSync('duplicates.json'));
  const groups = report.groups;
  
  console.log(`Found ${groups.length} duplicate groups to process`);
  console.log('Keeping HIGHEST RESOLUTION (largest file) in each group...\n');
  
  let totalDeleted = 0;
  let totalKept = 0;
  
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    console.log(`\nGroup ${i + 1}/${groups.length}:`);
    
    // Sort by file size (bytes), largest first
    const sortedGroup = [...group].sort((a, b) => b.bytes - a.bytes);
    
    const toKeep = sortedGroup[0];
    const toDelete = sortedGroup.slice(1).map(asset => asset.public_id);
    
    console.log(`  ✓ Keeping (largest): ${toKeep.public_id}`);
    console.log(`    Size: ${Math.round(toKeep.bytes/1024)}KB, Format: ${toKeep.format}`);
    
    if (toDelete.length > 0) {
      console.log(`  ✗ Deleting ${toDelete.length} smaller versions:`);
      sortedGroup.slice(1).forEach(asset => {
        console.log(`    - ${asset.public_id} (${Math.round(asset.bytes/1024)}KB)`);
      });
      
      try {
        const result = await cloudinary.api.delete_resources(toDelete);
        totalDeleted += toDelete.length;
        totalKept += 1;
        console.log(`  ✓ Deleted successfully`);
      } catch (error) {
        console.error(`  ✗ Error deleting:`, error.message);
      }
      
      // Add small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`✓ Complete!`);
  console.log(`  Kept: ${totalKept} highest resolution assets`);
  console.log(`  Deleted: ${totalDeleted} duplicate/lower resolution assets`);
  console.log(`${'='.repeat(60)}`);
}

deleteDuplicates().catch(console.error);
