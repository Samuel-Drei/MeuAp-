-- ─────────────────────────────────────────────────────────────
--  Cole este script no SQL Editor do Supabase e clique em Run
-- ─────────────────────────────────────────────────────────────

CREATE TABLE apartments (
  id                  TEXT        PRIMARY KEY,
  name                TEXT        NOT NULL,
  bairro              TEXT,
  address             TEXT,
  lat                 FLOAT8      NOT NULL,
  lng                 FLOAT8      NOT NULL,
  rent                INTEGER,
  condo               INTEGER,
  utilities_estimate  INTEGER,
  area                INTEGER,
  rooms               TEXT,
  parking             INTEGER,
  furnished           BOOLEAN     DEFAULT false,
  photos              TEXT[]      DEFAULT '{}',
  pros                TEXT[]      DEFAULT '{}',
  cons                TEXT[]      DEFAULT '{}',
  score               FLOAT4,
  priority            TEXT        DEFAULT 'mid',
  notes               TEXT        DEFAULT '',
  visits              JSONB       DEFAULT '[]',
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security: controla quem pode ler e escrever
ALTER TABLE apartments ENABLE ROW LEVEL SECURITY;

-- Qualquer pessoa pode LER os apartamentos (site público)
CREATE POLICY "Leitura pública"
  ON apartments FOR SELECT
  USING (true);

-- Qualquer pessoa pode INSERIR (para cadastro público)
-- Depois você pode trocar auth.role() = 'authenticated' para exigir login
CREATE POLICY "Inserção pública"
  ON apartments FOR INSERT
  WITH CHECK (true);

-- Só usuários autenticados podem EDITAR ou DELETAR
CREATE POLICY "Edição autenticada"
  ON apartments FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Deleção autenticada"
  ON apartments FOR DELETE
  USING (auth.role() = 'authenticated');
