// supabase.js — credenciais do projeto
// Preencha depois de criar o projeto em supabase.com
// Project Settings → API → Project URL + anon public key

const SUPABASE_URL = 'COLE_SUA_URL_AQUI';       // ex: https://abcxyz.supabase.co
const SUPABASE_KEY = 'COLE_SUA_CHAVE_AQUI';     // começa com "eyJ..."

// Cria o cliente — é seguro expor a anon key no frontend:
// ela só permite o que as políticas RLS do banco autorizam
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
