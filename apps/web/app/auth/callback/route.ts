import { createClient } from '../../../lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const origin = requestUrl.origin;

  if (code) {
    const supabase = await createClient();
    const { data: sessionData, error: sessionError } = await supabase.auth.exchangeCodeForSession(code);

    if (sessionError) {
      console.error('Auth callback error:', sessionError);
      return NextResponse.redirect(`${origin}/auth/signin?error=auth_failed`);
    }

    // Ensure user exists in our users table
    if (sessionData.user) {
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('id', sessionData.user.id)
        .single();

      if (!existingUser) {
        // Create user record
        const { error: userError } = await supabase
          .from('users')
          .insert({
            id: sessionData.user.id,
            email: sessionData.user.email!,
            region: 'US-CA', // Default region
            persona_defaults: { persona: 'EMPLOYEE' },
          });

        if (userError) {
          console.error('Failed to create user record:', userError);
          // Don't fail the auth, just log - the user will be created later
        }
      }
    }
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(`${origin}/dashboard`);
}
