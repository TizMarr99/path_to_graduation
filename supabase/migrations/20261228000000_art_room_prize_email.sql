create or replace function public.record_prize_email(p_player_id uuid, p_key text, p_delivery jsonb)
returns jsonb language sql set search_path = '' as $$
  update public.player_progress
    set email_state = coalesce(email_state, '{}'::jsonb) || jsonb_build_object(p_key, p_delivery)
    where access_code_id = p_player_id
      and p_key in ('music_prize_1', 'music_prize_2', 'serie_film_artifact', 'serie_film_prize', 'arte_mito_premi')
      and email_state #>> array[p_key, 'sent_at'] is null
    returning email_state -> p_key;
$$;

revoke all on function public.record_prize_email(uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.record_prize_email(uuid,text,jsonb) to service_role;
