BEGIN;

-- Guests may browse the catalogue and active delivery areas. Customer and
-- administrative records retain the permissions set by the earlier migrations.
GRANT SELECT ON public.products, public.areas TO anon;
DROP POLICY IF EXISTS "Guest catalog" ON public.products;
CREATE POLICY "Guest catalog" ON public.products FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Guest delivery zones" ON public.areas;
CREATE POLICY "Guest delivery zones" ON public.areas FOR SELECT TO anon USING (is_active);

-- Enforce canonical names for new or renamed products while preserving existing
-- catalogue entries. Serialise writes by canonical name to cover concurrent saves.
CREATE OR REPLACE FUNCTION public.prevent_duplicate_product_names()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE canonical text := lower(btrim(NEW.name));
BEGIN
  IF TG_OP = 'UPDATE' AND canonical = lower(btrim(OLD.name)) THEN RETURN NEW; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('products:' || canonical, 0));
  IF EXISTS (
    SELECT 1 FROM public.products p
    WHERE lower(btrim(p.name)) = canonical AND p.id IS DISTINCT FROM NEW.id
  ) THEN
    RAISE EXCEPTION 'A product with this name already exists.' USING ERRCODE = '23505';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS product_name_unique ON public.products;
CREATE TRIGGER product_name_unique BEFORE INSERT OR UPDATE OF name ON public.products
FOR EACH ROW EXECUTE FUNCTION public.prevent_duplicate_product_names();

COMMIT;
