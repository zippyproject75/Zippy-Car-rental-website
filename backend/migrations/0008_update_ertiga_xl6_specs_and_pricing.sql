-- Update Ertiga and XL6 vehicle specs and pricing to match local development data
-- This migration fixes the production database to have correct specs and approved pricing

-- Update Ertiga vehicle specs
UPDATE vehicles
SET fuel_type = 'petrol-cng',
    transmission = 'manual',
    seating_capacity = 7,
    unit_identifier = NULL
WHERE slug = 'ertiga-1';

-- Update XL6 vehicle specs
UPDATE vehicles
SET fuel_type = 'petrol-cng',
    transmission = 'manual',
    seating_capacity = 6,
    unit_identifier = NULL
WHERE slug = 'xl6';

-- Update Ertiga pricing to APPROVED with actual prices
UPDATE vehicle_pricing
SET pricing_status = 'APPROVED',
    amount_inr = 167,
    updated_at = now()
WHERE vehicle_id = (SELECT id FROM vehicles WHERE slug = 'ertiga-1')
  AND package_code = 'hourly';

UPDATE vehicle_pricing
SET pricing_status = 'APPROVED',
    amount_inr = 2000,
    included_km = 180,
    extra_km_charge_inr = 10,
    updated_at = now()
WHERE vehicle_id = (SELECT id FROM vehicles WHERE slug = 'ertiga-1')
  AND package_code = '12-hour';

UPDATE vehicle_pricing
SET pricing_status = 'PRICE_ON_REQUEST',
    amount_inr = NULL,
    updated_at = now()
WHERE vehicle_id = (SELECT id FROM vehicles WHERE slug = 'ertiga-1')
  AND package_code = '24-hour';

-- Update XL6 pricing to APPROVED with actual prices
UPDATE vehicle_pricing
SET pricing_status = 'APPROVED',
    amount_inr = 208,
    updated_at = now()
WHERE vehicle_id = (SELECT id FROM vehicles WHERE slug = 'xl6')
  AND package_code = 'hourly';

UPDATE vehicle_pricing
SET pricing_status = 'APPROVED',
    amount_inr = 2500,
    included_km = 180,
    extra_km_charge_inr = 10,
    updated_at = now()
WHERE vehicle_id = (SELECT id FROM vehicles WHERE slug = 'xl6')
  AND package_code = '12-hour';

UPDATE vehicle_pricing
SET pricing_status = 'PRICE_ON_REQUEST',
    amount_inr = NULL,
    updated_at = now()
WHERE vehicle_id = (SELECT id FROM vehicles WHERE slug = 'xl6')
  AND package_code = '24-hour';
