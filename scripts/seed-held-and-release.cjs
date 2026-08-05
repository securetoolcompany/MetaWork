// scripts/hard-reset-password.cjs

const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const bcrypt = require('bcryptjs');
const { connectToDatabase } = require('../lib/mongodb.js');

async function run() {
  const email = 'apsmolak@smolakindsutries.com';
  const newPassword = 'MetaWork123!';

  const { db } = await connectToDatabase();

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  const result = await db.collection('users').updateOne(
    { email },
    {
      $set: {
        password: hashedPassword,
        updatedAt: new Date(),
      },
      $unset: {
        passwordResetToken: '',
        passwordResetExpires: '',
      },
    }
  );

  if (result.matchedCount === 0) {
    console.log('No user found for that email');
  } else {
    console.log('Password hard-reset for', email);
  }

  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});