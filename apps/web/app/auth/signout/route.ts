import { createClient } from '../../../lib/supabase/server';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  const supabase = await createClient();

  await supabase.auth.signOut();

  // Clear cache and redirect
  revalidatePath('/', 'layout');

  const requestUrl = new URL(request.url);
  return NextResponse.redirect(`${requestUrl.origin}/`, { status: 302 });
}
