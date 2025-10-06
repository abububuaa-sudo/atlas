import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    console.log('Starting digest generation for active subscriptions')

    // Get all active subscriptions
    const { data: subscriptions, error: subsError } = await supabase
      .from('subscriptions')
      .select('id, user_id')
      .eq('active', true)

    if (subsError) {
      console.error('Error fetching subscriptions:', subsError)
      throw subsError
    }

    console.log(`Found ${subscriptions?.length || 0} active subscriptions`)

    // Process each subscription
    const results = []
    for (const sub of subscriptions || []) {
      try {
        // Get user profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', sub.user_id)
          .maybeSingle()

        // Get user's top internships (simplified for stub)
        const { data: internships } = await supabase
          .from('internships')
          .select('company, role, location')
          .eq('target_year', 2026)
          .limit(5)

        // Create digest content
        const digestContent = {
          user_id: sub.user_id,
          full_name: profile?.full_name || 'User',
          top_internships: internships || [],
          generated_at: new Date().toISOString(),
        }

        // Insert digest
        const { error: digestError } = await supabase
          .from('digests')
          .insert({
            user_id: sub.user_id,
            content: digestContent,
          })

        if (digestError) {
          console.error(`Error creating digest for user ${sub.user_id}:`, digestError)
          results.push({ user_id: sub.user_id, success: false, error: digestError.message })
        } else {
          console.log(`Digest created for user ${sub.user_id}`)
          results.push({ user_id: sub.user_id, success: true })
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error'
        console.error(`Error processing subscription ${sub.id}:`, err)
        results.push({ user_id: sub.user_id, success: false, error: errorMessage })
      }
    }

    return new Response(
      JSON.stringify({
        message: 'Digest generation complete',
        processed: results.length,
        results,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error in score function:', error)
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
