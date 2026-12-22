// Emails the studio whenever a contact enquiry, newsletter sign-up or job application is saved.
// Called by a Supabase Database Webhook. Setup steps are in the README.

const env = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Missing secret ${name}`)
  return value
}

const escape = (value: unknown) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

// Header values must stay on one line
const oneLine = (value: unknown) => String(value ?? '').replace(/[\r\n]+/g, ' ').slice(0, 150)

const FIELDS: Record<string, [string, string][]> = {
  contact_inquiries: [['Name', 'name'], ['Email', 'email'], ['Phone', 'phone'], ['Service', 'service'], ['Budget', 'budget'], ['Message', 'message']],
  job_applications: [['Role', 'role_title'], ['Name', 'name'], ['Email', 'email'], ['Phone', 'phone'], ['Region', 'region'], ['Experience', 'experience'], ['LinkedIn', 'linkedin_url'], ['Notes', 'notes'], ['CV', 'resume_name']],
}

Deno.serve(async (request) => {
  try {
    if (request.headers.get('x-webhook-secret') !== env('WEBHOOK_SECRET')) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { type, table, record } = await request.json()
    const fields = FIELDS[table]
    if (type !== 'INSERT' || !fields || !record) return new Response('Ignored')

    const kind = table === 'job_applications' ? 'job application' : record.service === 'Newsletter' ? 'newsletter sign-up' : 'enquiry'
    const rows = fields
      .filter(([, key]) => record[key])
      .map(([label, key]) => `<p><strong>${label}</strong><br>${escape(record[key]).replace(/\n/g, '<br>')}</p>`)
      .join('')

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env('NOTIFY_FROM'),
        to: env('NOTIFY_TO').split(',').map((address) => address.trim()),
        reply_to: oneLine(record.email),
        subject: oneLine(`New ${kind} from ${record.name}`),
        html: `${rows}<p><a href="https://www.flostudio.co/admin">Open the admin page</a></p>`,
      }),
    })
    if (!response.ok) throw new Error(`Resend replied ${response.status}: ${await response.text()}`)
    return new Response('Sent')
  } catch (error) {
    console.error('Enquiry email failed:', error)
    return new Response('Failed', { status: 500 })
  }
})
