const SUPABASE_URL = 'https://olkjlckjrobylnwxjxqd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_vc2KgKdLdcpzrP9mhgbZsw_ZO1cZgos';

const SUPABASE_SIN_CONFIGURAR = SUPABASE_URL.indexOf('PEGA_AQUI') === 0 || SUPABASE_ANON_KEY.indexOf('PEGA_AQUI') === 0;

const clienteSupabase = SUPABASE_SIN_CONFIGURAR
    ? null
    : window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
