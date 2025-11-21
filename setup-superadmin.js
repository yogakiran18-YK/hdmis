#!/usr/bin/env node

/**
 * Setup Super Admin Script
 * Run this script to create a super admin account in your Supabase database
 * 
 * Usage: node setup-superadmin.js
 */

const readline = require('readline');
const { createClient } = require('@supabase/supabase-js');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
};

async function setupSuperAdmin() {
  console.log('\n=== Health Data Information & Management System ===');
  console.log('Super Admin Setup\n');

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY environment variables are required.');
    console.error('   Please check your .env.local file.');
    rl.close();
    process.exit(1);
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    // For this to work with service role, you need the service role key
    // This is a limitation of the public key approach
    
    console.log('⚠️  Note: You need to use your Supabase dashboard or service role key to set up a super admin.');
    console.log('\nManual Steps:');
    console.log('1. Go to your Supabase dashboard');
    console.log('2. Create a user in Authentication > Users');
    console.log('3. Then in the SQL Editor, run:');
    console.log(`
INSERT INTO public.user_roles (user_id, role)
VALUES ('[USER_ID]', 'super_admin')
ON CONFLICT DO NOTHING;
    `);
    console.log('4. Replace [USER_ID] with the actual user ID from step 2');
    console.log('\nAlternatively, test with this demo account:');
    console.log('Email: demo@health.gov.in');
    console.log('Password: Demo@12345');
    console.log('(Note: You must create this account manually in Supabase first)\n');

    rl.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}

setupSuperAdmin();
