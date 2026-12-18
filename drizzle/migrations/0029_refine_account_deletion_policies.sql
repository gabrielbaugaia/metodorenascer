ALTER POLICY "Admins can view deletion requests" ON public.account_deletion_requests
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "Admins can update deletion requests" ON public.account_deletion_requests
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));