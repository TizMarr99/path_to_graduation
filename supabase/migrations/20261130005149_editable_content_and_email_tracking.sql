alter table public.player_progress add column if not exists email_state jsonb not null default '{}'::jsonb;

create or replace function game_private.capture_progress_change() returns trigger
language plpgsql set search_path = '' as $$
declare v_id uuid := gen_random_uuid();
begin
  if tg_op = 'INSERT' then
    insert into public.player_credit_movements(id, access_code_id, root_id, is_effective, kind, label, delta, balance_after)
    values(v_id,new.access_code_id,v_id,false,'opening','Saldo iniziale',new.credits,new.credits);
  else
    -- Email tracking is independent from gameplay and admin revisions.
    if new.email_state is distinct from old.email_state
      and (to_jsonb(new) - 'email_state' - 'updated_at') = (to_jsonb(old) - 'email_state' - 'updated_at')
    then return new; end if;
    new.state_revision := old.state_revision + 1;
    if new.credits <> old.credits and coalesce(current_setting('game.ledger_target',true),'') <> new.access_code_id::text then
      insert into public.player_credit_movements(id,access_code_id,root_id,kind,label,delta,balance_after)
      values(v_id,new.access_code_id,v_id,'external','Rettifica esterna / client precedente',new.credits-old.credits,new.credits);
    end if;
  end if;
  return new;
end $$;
create function public.record_prize_email(p_player_id uuid, p_key text, p_delivery jsonb)
returns jsonb language sql set search_path = '' as $$
  update public.player_progress
    set email_state = coalesce(email_state, '{}'::jsonb) || jsonb_build_object(p_key, p_delivery)
    where access_code_id = p_player_id
      and p_key in ('music_prize_1', 'music_prize_2', 'serie_film_artifact', 'serie_film_prize')
      and email_state #>> array[p_key, 'sent_at'] is null
    returning email_state -> p_key;
$$;
revoke all on function public.record_prize_email(uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.record_prize_email(uuid,text,jsonb) to service_role;

create table game_private.challenge_content_overrides (
  category_id text not null check (category_id in ('musica', 'serie-film', 'cura-corpo')),
  challenge_id text not null check (length(challenge_id) between 1 and 128),
  content jsonb not null check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 65536),
  primary key (category_id, challenge_id)
);
alter table game_private.challenge_content_overrides enable row level security;

create function public.app_get_challenge_content(p_category_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(challenge_id, content), '{}'::jsonb)
  from game_private.challenge_content_overrides
  where category_id = p_category_id;
$$;

create function public.admin_save_challenge_content(
  p_admin_code text, p_category_id text, p_challenge_id text, p_content jsonb
)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.resolve_access_code(p_admin_code, 'admin');
  if p_content is null then
    delete from game_private.challenge_content_overrides
    where category_id = p_category_id and challenge_id = p_challenge_id;
  else
    insert into game_private.challenge_content_overrides(category_id, challenge_id, content)
    values (p_category_id, p_challenge_id, p_content)
    on conflict (category_id, challenge_id) do update set content = excluded.content;
  end if;
end;
$$;

revoke all on function public.app_get_challenge_content(text), public.admin_save_challenge_content(text,text,text,jsonb)
  from public, anon, authenticated;
grant execute on function public.app_get_challenge_content(text), public.admin_save_challenge_content(text,text,text,jsonb)
  to anon, authenticated;

-- A persisted session proves the player already entered this room.
-- The admin panel requires stopping the session before locking the room.
update public.player_progress
set unlocked_category_ids = array_append(coalesce(nullif(unlocked_category_ids, '{}'::text[]), array['musica']::text[]), active_session ->> 'categoryId')
where active_session ->> 'categoryId' in ('serie-film', 'cura-corpo')
  and not coalesce((active_session ->> 'categoryId') = any(unlocked_category_ids), false);

-- The game reads assets by URL. Uploads require an admin-authorized signed URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('challenge-media', 'challenge-media', true, 20971520, array[
  'image/jpeg','image/png','image/webp','image/gif','image/avif',
  'audio/mpeg','audio/ogg','audio/wav','audio/mp4','video/mp4','video/webm'
])
on conflict (id) do nothing;
