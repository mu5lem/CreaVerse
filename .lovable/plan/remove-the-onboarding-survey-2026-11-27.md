# Remove the onboarding survey

-  remove the survey prompt, questions, and answer submission.
- Remove the survey results section from the admin dashboard and survey claims from the FAQ and privacy page; keep the separate feedback feature.
- Remove obsolete survey cleanup code and drop the unused `onboarding_responses` table (currently empty).
- Search for remaining survey references, then run the project’s automatic build/type checks and verify the first-run experience no longer asks survey questions.
- also remove the theme chooser , instead keep option in setting and for first , automatically set based on device settings