-- NET-LAB Phase 3.3: Complete tenant isolation for project-owned tables.
-- Source-only migration. Do not apply to production before staging verification.

-- Topologies may be attached to a project. Enforce ownership of both the row
-- and its parent project to prevent cross-tenant references.
DROP POLICY IF EXISTS "Users can manage own topologies" ON public.topologies;
CREATE POLICY "Users manage own topologies and project links" ON public.topologies
  FOR ALL
  USING (
    user_id = (SELECT auth.uid())
    AND (
      project_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.projects AS p
        WHERE p.id = topologies.project_id
          AND p.user_id = (SELECT auth.uid())
      )
    )
  )
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
      project_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.projects AS p
        WHERE p.id = topologies.project_id
          AND p.user_id = (SELECT auth.uid())
      )
    )
  );

-- Project-owned child tables inherit access from the owning project.
DROP POLICY IF EXISTS "Project owners manage device inventory" ON public.device_inventory;
CREATE POLICY "Project owners manage device inventory" ON public.device_inventory
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects AS p
      WHERE p.id = device_inventory.project_id
        AND p.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects AS p
      WHERE p.id = device_inventory.project_id
        AND p.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Project owners manage IPAM networks" ON public.ipam_networks;
CREATE POLICY "Project owners manage IPAM networks" ON public.ipam_networks
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects AS p
      WHERE p.id = ipam_networks.project_id
        AND p.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects AS p
      WHERE p.id = ipam_networks.project_id
        AND p.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Project owners manage VLANs" ON public.vlans;
CREATE POLICY "Project owners manage VLANs" ON public.vlans
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects AS p
      WHERE p.id = vlans.project_id
        AND p.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects AS p
      WHERE p.id = vlans.project_id
        AND p.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Project owners manage project versions" ON public.project_versions;
CREATE POLICY "Project owners manage project versions" ON public.project_versions
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects AS p
      WHERE p.id = project_versions.project_id
        AND p.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects AS p
      WHERE p.id = project_versions.project_id
        AND p.user_id = (SELECT auth.uid())
    )
  );

-- IP allocations belong to a network, which belongs to a project. If a device
-- is linked, it must belong to the same project as that network.
DROP POLICY IF EXISTS "Project owners manage IP allocations" ON public.ip_allocations;
CREATE POLICY "Project owners manage IP allocations" ON public.ip_allocations
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM public.ipam_networks AS n
      JOIN public.projects AS p ON p.id = n.project_id
      WHERE n.id = ip_allocations.network_id
        AND p.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.ipam_networks AS n
      JOIN public.projects AS p ON p.id = n.project_id
      WHERE n.id = ip_allocations.network_id
        AND p.user_id = (SELECT auth.uid())
        AND (
          ip_allocations.device_id IS NULL
          OR EXISTS (
            SELECT 1
            FROM public.device_inventory AS d
            WHERE d.id = ip_allocations.device_id
              AND d.project_id = n.project_id
          )
        )
    )
  );

-- Client-submitted lab scores and achievements are not trustworthy. Keep them
-- private to their owner and reserve writes for a future trusted server path.
DROP POLICY IF EXISTS "Users can view own lab attempts" ON public.lab_attempts;
CREATE POLICY "Users can read own lab attempts" ON public.lab_attempts
  FOR SELECT
  USING (user_id = (SELECT auth.uid()));
REVOKE INSERT, UPDATE, DELETE ON TABLE public.lab_attempts FROM authenticated;
GRANT SELECT ON TABLE public.lab_attempts TO authenticated;

DROP POLICY IF EXISTS "Users can manage own progress" ON public.user_progress;
CREATE POLICY "Users can read own progress" ON public.user_progress
  FOR SELECT
  USING (user_id = (SELECT auth.uid()));
REVOKE INSERT, UPDATE, DELETE ON TABLE public.user_progress FROM authenticated;
GRANT SELECT ON TABLE public.user_progress TO authenticated;
