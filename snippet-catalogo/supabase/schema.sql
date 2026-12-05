begin;
create sequence if not exists public.turno_catalogo;
create table if not exists public.sessions (
 id uuid primary key, alias text not null check (alias ~ '^P[1-9][0-9]{0,5}$'),
 app_version text not null, orden_bloques text not null check (orden_bloques in ('AB','BA')),
 started_at timestamptz not null default clock_timestamp(), finished_at timestamptz,
 estado text not null default 'incompleta' check (estado in ('incompleta','completa')),
 user_agent text, token uuid not null, avance integer not null default -1
);
create table if not exists public.task_results (
 id bigint generated always as identity primary key, session_id uuid not null references public.sessions on delete cascade,
 task_id text not null, condicion text not null check (condicion in ('A','B')),
 prenda_elegida text, prenda_correcta text not null, es_correcta boolean not null,
 saltada boolean not null, tiempo_ms integer not null check(tiempo_ms>=0),
 interacciones integer not null check(interacciones>=0), criterio_fallado text,
 created_at timestamptz not null default clock_timestamp(), unique(session_id,task_id)
);
create table if not exists public.events (
 id bigint generated always as identity primary key, session_id uuid not null references public.sessions on delete cascade,
 task_id text, tipo text not null, payload jsonb not null, created_at timestamptz not null default clock_timestamp()
);
alter table public.sessions enable row level security;
alter table public.task_results enable row level security;
alter table public.events enable row level security;
revoke all on public.sessions, public.task_results, public.events from anon, authenticated;
create or replace function public.iniciar_catalogo(p_id uuid,p_token uuid,p_alias text,p_version text,p_agente text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.sessions;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_id::text));
 select * into s from public.sessions where id=p_id;
 if not found then
   insert into public.sessions(id,token,alias,app_version,user_agent,orden_bloques)
   values(p_id,p_token,p_alias,p_version,left(p_agente,300),
   case when nextval('public.turno_catalogo')%2=1 then 'AB' else 'BA' end)
   returning * into s;
 end if;
 if s.token<>p_token then raise exception 'Sesión inválida'; end if;
 return jsonb_build_object('id',s.id,'orden_bloques',s.orden_bloques,'started_at',s.started_at);
end $$;
create or replace function public.validar_catalogo(p_id uuid,p_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.sessions;
begin
 select * into strict s from public.sessions where id=p_id and token=p_token;
 return jsonb_build_object('orden_bloques',s.orden_bloques);
end $$;
create or replace function public.guardar_catalogo(p_id uuid,p_token uuid,p_indice integer,p_tarea text,
 p_condicion text,p_elegida text,p_correcta text,p_ms integer,p_fallado text,p_eventos jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.sessions; esperado text;
begin
 select * into strict s from public.sessions where id=p_id and token=p_token for update;
 if p_indice < s.avance then return jsonb_build_object('ok',true); end if;
 if p_indice<>s.avance or p_indice>11 or p_indice< -1 then raise exception 'Tarea fuera de orden'; end if;
 if jsonb_array_length(p_eventos)>2000 then raise exception 'Demasiadas interacciones'; end if;
 if p_indice=11 and clock_timestamp()<s.started_at+interval '10 minutes' then raise exception 'Espera el tiempo mínimo'; end if;
 if p_indice>=0 then
   esperado := substr(s.orden_bloques,1+p_indice/6,1);
   if p_condicion<>esperado or p_tarea<>esperado||(1+p_indice%6)::text then raise exception 'Condición inválida'; end if;
   insert into public.task_results(session_id,task_id,condicion,prenda_elegida,prenda_correcta,es_correcta,saltada,tiempo_ms,interacciones,criterio_fallado)
   values(p_id,p_tarea,p_condicion,p_elegida,p_correcta,coalesce(p_elegida=p_correcta,false),p_elegida is null,p_ms,jsonb_array_length(p_eventos),p_fallado);
   insert into public.events(session_id,task_id,tipo,payload)
   select p_id,p_tarea,e->>'tipo',coalesce(e->'payload','{}'::jsonb) from jsonb_array_elements(p_eventos) e;
 end if;
 update public.sessions set avance=p_indice+1,
 estado=case when p_indice=11 then 'completa' else 'incompleta' end,
 finished_at=case when p_indice=11 then clock_timestamp() end where id=p_id;
 return jsonb_build_object('ok',true);
end $$;
create or replace function public.reportes_catalogo(p_version text,p_id uuid default null)
returns jsonb language sql stable security definer set search_path='' as $$
 with s as (
   select id,alias,orden_bloques,started_at,finished_at,estado
   from public.sessions where app_version=p_version and (p_id is null or id=p_id)
 ), r as (
   select session_id,condicion,tiempo_ms,interacciones,es_correcta,saltada
   from public.task_results join s on s.id=session_id
 )
 select jsonb_build_object('sessions',coalesce((select jsonb_agg(s order by started_at desc) from s),'[]'::jsonb),
 'results',coalesce((select jsonb_agg(r) from r),'[]'::jsonb));
$$;
revoke execute on function public.iniciar_catalogo(uuid,uuid,text,text,text),public.validar_catalogo(uuid,uuid),
 public.guardar_catalogo(uuid,uuid,integer,text,text,text,text,integer,text,jsonb),public.reportes_catalogo(text,uuid) from public;
grant execute on function public.iniciar_catalogo(uuid,uuid,text,text,text),public.validar_catalogo(uuid,uuid),
 public.guardar_catalogo(uuid,uuid,integer,text,text,text,text,integer,text,jsonb),public.reportes_catalogo(text,uuid) to anon;
commit;
