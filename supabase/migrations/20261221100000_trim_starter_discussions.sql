-- Keep only the six most engaging starter questions from the CreaVerse Team.
delete from public.discussion_threads
 where author_id = '00000000-0000-4000-8000-00000000c0de'
   and id not in (
     'f7522bb6-4bfb-430c-86ef-6692cc49e6a0', -- Is 0.999... really equal to 1?
     'f9dbb5b1-1fd6-4c09-9adc-528dc29dbf07', -- 0.1 + 0.2 in programming
     '1843e85c-fc3c-4a57-a828-2033067544f1', -- studying science without memorising
     'c7d099b8-2f4c-4f04-874e-db7decdb0314', -- escape velocity
     'faeba3c4-aef9-4247-ad40-54a8e61fd9af', -- salty water and rust
     '7f7e7a2b-e030-48d5-9e20-04da2aa1b2a1'  -- solar noon
   );
