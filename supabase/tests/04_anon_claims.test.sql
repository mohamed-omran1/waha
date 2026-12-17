begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

-- Simulate the JWT claims Supabase Auth issues for an anonymous user.
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aud":"authenticated","is_anonymous":true}';
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
set local request.jwt.claim.role = 'authenticated';

select is(
  auth.role(),
  'authenticated',
  'anonymous JWTs use the authenticated role'
);
select is(
  auth.jwt() ->> 'is_anonymous',
  'true',
  'anonymous JWTs carry is_anonymous = true'
);
select is(
  auth.uid(),
  '11111111-1111-4111-8111-111111111111'::uuid,
  'anonymous JWTs resolve auth.uid() from the subject claim'
);

select * from finish();
rollback;
