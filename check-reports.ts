import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

config({ path: '.env' });

const supabase = createClient(
  process.env.SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string
);

(async () => {
  const { data: reports, error } = await supabase
    .from('reports')
    .select('id, document_id, deal_score, created_at, documents(file_name)')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Recent reports:');
    console.log(JSON.stringify(reports, null, 2));

    // Check flags for the most recent report
    if (reports && reports.length > 0) {
      const { data: flags, error: flagsError } = await supabase
        .from('flags')
        .select('*')
        .eq('report_id', reports[0].id);

      console.log('\nFlags for most recent report:', reports[0].id);
      console.log('Flag count:', flags?.length || 0);
      if (flags && flags.length > 0) {
        console.log('Sample flag:', JSON.stringify(flags[0], null, 2));
      }
    }
  }
})();
