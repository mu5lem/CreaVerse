-- Starter questions for the Discussion Hub, posted by a non-login "CreaVerse Team" account.
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at, banned_until)
values ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-00000000c0de', 'authenticated',
        'authenticated', 'team@creaverse.invalid', '', now(),
        '{"provider":"system","providers":[]}', '{"full_name":"CreaVerse Team"}', now(), now(), '2999-01-01')
on conflict (id) do nothing;

select set_config('creaverse.bypass_profile_guard', 'on', true);
update public.profiles set role = 'teacher', username = 'creaverse_team', full_name = 'CreaVerse Team'
 where id = '00000000-0000-4000-8000-00000000c0de';
select set_config('creaverse.bypass_profile_guard', 'off', true);

alter table public.discussion_threads disable trigger user;
insert into public.discussion_threads
  (author_id, author_name, author_role, kind, discipline, level, title, body, attached_topic_id, created_at)
select '00000000-0000-4000-8000-00000000c0de', 'CreaVerse Team', 'mentor', v.kind, v.disc, v.lvl, v.title, v.body, v.topic,
       now() - (v.n || ' hours')::interval
from (values
 (1,'question','Physics','Matric / High School','Why does a longer lever arm make lifting easier?','In the lever simulation I moved the pivot closer to the load and the effort needed dropped a lot. Is that only the law of the lever, or am I also doing more work? Where does the "saved" force go?','lever-mechanics'),
 (2,'debate','Physics','Middle School','Is average speed the same as the average of the speeds?','A car drives the first half of a trip at 40 km/h and the second half at 60 km/h. Is the average speed 50 km/h? Argue for or against, ideally with numbers.','speed-distance-time-graphs'),
 (3,'question','Chemistry','Middle School','Why does salty water make iron rust faster?','In the rusting experiment the salt water tube rusted fastest. What is the salt actually doing to the iron?','rusting-combustion'),
 (4,'question','Chemistry','FSc / ICS · A-Level / AP','In the NO₂ / N₂O₄ equilibrium, why does heating the tube make it darker brown?','Use Le Chatelier''s principle and the sign of ΔH to explain which direction the equilibrium shifts when the temperature goes up.','chem-hs-le-chatelier-no2-n2o4'),
 (5,'question','Biology','FSc / ICS · A-Level / AP','What actually sets the carrying capacity of a population?','The logistic growth curve levels off at K. But what real factors decide K for a species, and can K change over time?','bio-ap-logistic-carrying-capacity'),
 (6,'question','Biology','Matric / High School','In gel electrophoresis, why do smaller DNA fragments travel further?','The gel acts like a sieve, but why does the DNA move toward the positive electrode at all?','gel-electrophoresis-pcr'),
 (7,'question','Mathematics','University / Open','Why does a Taylor polynomial fit well near the centre but badly far away?','In the simulation the polynomial matches sin(x) near 0 and drifts away further out. What controls how far the good fit extends, and what does the remainder term tell us?','math-ap-taylor-maclaurin-poly'),
 (8,'debate','Mathematics','Matric / High School','Is 0.999… really equal to 1?','Some people say it is just very close to 1, others say it is exactly 1. Make your case with a proof or a counterargument.',null),
 (9,'question','Astronomy','FSc / ICS · A-Level / AP','Does escape velocity depend on the mass of the object being launched?','A bullet and a rocket leave the same planet. Do they need the same escape speed? What changes about the energy needed?','astro-hs-escape-velocity-planet'),
 (10,'question','Astronomy','Matric / High School','Why is solar noon not always exactly 12:00 on a clock?','Even when the sun is highest in the sky, the clock time changes through the year. What causes that?','sundial-solar-noon-shadow'),
 (11,'question','Computer Science','Matric / High School','Why does 0.1 + 0.2 not equal 0.3 in most programming languages?','I tried it in Python and JavaScript and both print 0.30000000000000004. Is it a bug? How do computers store decimal numbers?','cs-ieee754-float-precision'),
 (12,'debate','Computer Science','University / Open','Quicksort or merge sort: which is the better default?','Quicksort is usually faster in practice, merge sort has guaranteed O(n log n) time and is stable. Which would you choose as a default and why?','cs-quicksort-pivot-partition'),
 (13,'question','General','Matric / High School','How do you study science without only memorising formulas?','What habits helped you really understand a topic, such as running a simulation first, explaining it to a friend, or solving unfamiliar problems? Share what worked for you.',null)
) as v(n, kind, disc, lvl, title, body, topic);
alter table public.discussion_threads enable trigger user;
