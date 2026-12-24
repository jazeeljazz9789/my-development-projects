// ==========================================================================
//  SOLD OUT — Supabase Configuration & Shared Realtime Client
//  Reads configuration from `window.SOLDOUT_ENV` (loaded via `env.config.js`).
//  Do NOT hardcode API keys, tokens, or secrets in this tracked file.
// ==========================================================================
(function () {
    const env = (typeof window !== 'undefined' && window.SOLDOUT_ENV) || {};
    const SUPABASE_URL = String(env.SUPABASE_URL || '').trim();
    const SUPABASE_ANON_KEY = String(env.SUPABASE_ANON_KEY || '').trim();
    const STORAGE_BUCKET = String(env.STORAGE_BUCKET || 'shoe-images').trim();
    const WHATSAPP_NUMBER = String(env.WHATSAPP_NUMBER || '').replace(/\D/g, '');

    const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const ALLOWED_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp']);
    const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

    let cachedClient = null;

    function isPlaceholder(val) {
        return !val || val.includes('your-project-ref') || val.includes('your-supabase-');
    }

    function isConfigured() {
        return Boolean(
            !isPlaceholder(SUPABASE_URL) &&
            !isPlaceholder(SUPABASE_ANON_KEY) &&
            /^https:\/\/[a-z0-9.-]+/i.test(SUPABASE_URL) &&
            typeof window.supabase !== 'undefined' &&
            typeof window.supabase.createClient === 'function'
        );
    }

    function getClient() {
        if (!isConfigured()) return null;
        if (!cachedClient) {
            cachedClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        }
        return cachedClient;
    }

    function sanitizeImageUrl(rawUrl, fallback = 'SHOES/SNEAKERS.jpeg') {
        const val = String(rawUrl || '').trim();
        if (!val) return fallback;
        if (/^https?:\/\//i.test(val)) return val;
        if (/^data:image\/(png|jpeg|webp);base64,/i.test(val)) return val;
        if (/^[a-z0-9_./%() -]+$/i.test(val) && !val.includes('..') && !/^[a-z]+:/i.test(val)) {
            return val;
        }
        return fallback;
    }

    async function fetchCategories() {
        const client = getClient();
        if (client) {
            try {
                const { data, error } = await client
                    .from('categories')
                    .select('id, name, slug, "desc", img, status, created_at')
                    .order('id', { ascending: true });
                if (!error && Array.isArray(data)) {
                    return data;
                }
            } catch {
                // Fall through to cached read-only storefront snapshot
            }
        }
        try {
            const local = JSON.parse(localStorage.getItem('soldOutCategories') || 'null');
            return Array.isArray(local) ? local : null;
        } catch {
            return null;
        }
    }

    async function fetchProducts() {
        const client = getClient();
        if (client) {
            try {
                const { data, error } = await client
                    .from('products')
                    .select('id, name, sku, category, price, stock, status, "desc", img, created_at')
                    .order('id', { ascending: true });
                if (!error && Array.isArray(data)) {
                    return data;
                }
            } catch {
                // Fall through to cached read-only storefront snapshot
            }
        }
        try {
            const local = JSON.parse(localStorage.getItem('soldOutProducts') || 'null');
            return Array.isArray(local) ? local : null;
        } catch {
            return null;
        }
    }

    async function uploadImage(blob, folder = 'products', ext = 'webp') {
        const client = getClient();
        if (!client) return null;

        if (!(blob instanceof Blob)) {
            throw new Error('Invalid image file.');
        }
        if (blob.size > MAX_UPLOAD_BYTES) {
            throw new Error('Image exceeds the 5 MB upload limit.');
        }

        const safeExt = String(ext || 'webp').toLowerCase().replace(/[^a-z]/g, '');
        if (!ALLOWED_IMAGE_EXTS.has(safeExt)) {
            throw new Error('Only JPG, PNG, and WEBP images are allowed.');
        }

        const mime = String(blob.type || '').toLowerCase();
        if (mime && !ALLOWED_IMAGE_MIMES.has(mime)) {
            throw new Error('Unsupported image MIME type. Use JPG, PNG, or WEBP.');
        }

        const safeFolder = String(folder).replace(/[^a-z0-9_-]/gi, '') || 'uploads';
        const randomSuffix = (window.crypto && window.crypto.randomUUID)
            ? window.crypto.randomUUID().slice(0, 12)
            : Math.random().toString(36).slice(2, 14);
        const fileName = `${safeFolder}/${Date.now()}-${randomSuffix}.${safeExt}`;

        const { error } = await client.storage
            .from(STORAGE_BUCKET)
            .upload(fileName, blob, {
                cacheControl: '3600',
                upsert: false,
                contentType: mime || (safeExt === 'jpg' ? 'image/jpeg' : `image/${safeExt}`),
            });
        if (error) throw error;
        const { data } = client.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);
        return data?.publicUrl || null;
    }

    function subscribeStoreUpdates(onChange) {
        const client = getClient();
        if (!client || typeof onChange !== 'function') return null;
        return client
            .channel('soldout-storefront-sync')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, () => onChange('categories'))
            .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => onChange('products'))
            .subscribe();
    }

    window.SoldOutDB = {
        isConfigured,
        getClient,
        sanitizeImageUrl,
        fetchCategories,
        fetchProducts,
        uploadImage,
        subscribeStoreUpdates,
        whatsappNumber: WHATSAPP_NUMBER,
        maxUploadBytes: MAX_UPLOAD_BYTES,
    };
})();
