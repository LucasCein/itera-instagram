-- Todo queda en un esquema aparte, sin acceso desde la API pública ni relación con las tablas de Ítera.
create schema if not exists instagram;
revoke all on schema instagram from public, anon, authenticated;
create table if not exists instagram.respuestas (
  comentario text primary key,
  palabra text not null,
  estado text not null default 'reservado' check (estado in ('reservado', 'mandado', 'fallo')),
  intentos int not null default 1,
  error text,
  creado timestamptz not null default now(),
  intentado timestamptz not null default now()
);
alter table instagram.respuestas enable row level security;
revoke all on instagram.respuestas from public, anon, authenticated;

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

do $$ begin
  if not exists (select 1 from vault.secrets where name = 'responder_comentarios') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'responder_comentarios', 'Clave con la que pg_cron llama a la función responder-comentarios');
  end if;
end $$;

-- Cada minuto, y una limpieza diaria del registro de corridas.
select cron.schedule('responder-comentarios', '* * * * *', $$select net.http_post(url := 'https://uibhdplytosiqklclqhr.supabase.co/functions/v1/responder-comentarios', headers := jsonb_build_object('Content-Type','application/json','x-clave',(select decrypted_secret from vault.decrypted_secrets where name='responder_comentarios')), body := '{}'::jsonb, timeout_milliseconds := 50000)$$);
select cron.schedule('limpiar-registro-cron', '17 6 * * *', $$delete from cron.job_run_details where end_time < now() - interval '3 days'$$);
-- Para apagarlo: select cron.unschedule('responder-comentarios');
