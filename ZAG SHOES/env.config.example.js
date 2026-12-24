// ==========================================================================
//  SOLD OUT — Runtime Environment Config Template
//  Copy this file to `env.config.js` (gitignored) and fill in your values.
//  IMPORTANT: Use ONLY your Supabase Publishable / Anon key here.
//  NEVER place a `service_role` key or database password in client code.
// ==========================================================================
window.SOLDOUT_ENV = {
    SUPABASE_URL: 'https://your-project-ref.supabase.co',
    SUPABASE_ANON_KEY: 'your-supabase-publishable-or-anon-key',
    STORAGE_BUCKET: 'shoe-images',
    // Store WhatsApp order number (country code + digits, e.g. '919876543210')
    WHATSAPP_NUMBER: '',
};
