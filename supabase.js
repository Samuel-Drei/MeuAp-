const SUPABASE_URL = 'COLE_SUA_URL_AQUI';
const SUPABASE_KEY = 'COLE_SUA_CHAVE_AQUI';

// Só inicializa o cliente se as credenciais já foram preenchidas
let db;
try {
  if (!SUPABASE_URL.includes('COLE_SUA') && !SUPABASE_KEY.includes('COLE_SUA')) {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
} catch (e) {
  console.warn('Supabase: credenciais inválidas —', e.message);
}
