// File: supabase.js
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://upwuakrzoiinfwpgeelyh.supabase.co';
const supabaseKey = 'sb_publishable_je89Iq2LMg1CVdpL2FD6Cw_23b81oEO';

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;