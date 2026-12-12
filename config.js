/* Configuración de VINDEX.
   - Si dejas SUPABASE_URL y SUPABASE_ANON_KEY vacíos, la plataforma funciona en modo local:
     los datos se guardan solo en el navegador de quien la use.
   - Para trabajar con otras personas, pega aquí los datos de tu proyecto de Supabase
     (Project Settings → API). Usa la clave "anon" / "publishable". NUNCA pegues la "service_role". */
window.VINDEX_CONFIG = {
  SUPABASE_URL: 'https://dbdaipuniznppfsjclfl.supabase.co',        // por ejemplo: https://abcdxyz.supabase.co
  SUPABASE_ANON_KEY: 'sb_publishable_h2PG4Iak57A-w-oVjIgEMA_IR9Td5bA',   // clave pública (anon / publishable)
  BUCKET: 'vindex-media'   // nombre del bucket de archivos (lo crea supabase-setup.sql)
};
