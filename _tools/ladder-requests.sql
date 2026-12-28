-- Which states are people asking for on the Ladder of Law? Most requested first.
-- Supabase > SQL Editor > New query > paste > Run. Each request also arrives by email with the
-- subject "Ladder of Law request: <state>".
select answers->>'name' as state,
       count(*) as requests,
       max(created_at)::date as latest,
       string_agg(nullif(answers->>'why', ''), ' | ') as what_they_want_to_know
from public.site_feedback
where answers->>'kind' = 'ladder-state-request'
group by 1
order by requests desc, latest desc;
