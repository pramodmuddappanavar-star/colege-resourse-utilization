-- ==============================================================================
-- RE:SOURCE DEMO SEED DATA (Northstar Institute of Technology)
-- Fictional, realistic campus demo environment for Hackathon evaluation
-- ==============================================================================

-- 1. Training Modules
INSERT INTO training_courses (id, title, category, institution, duration_minutes, description, safety_level, modules)
VALUES 
(
  'train_sla_resin',
  'SLA Resin Handling & Laser Safety (Level 2)',
  '3d_printer',
  'Northstar Institute of Technology',
  45,
  'Mandatory certification for stereolithography resin operations, automated isopropanol washing, and hazardous waste handling.',
  'Elevated',
  '[{"title": "Chemical Hazards & Nitrile Glove Selection", "summary": "Protection against photopolymer resin exposure."}, {"title": "Form Wash IPA Bath Protocols", "summary": "Safe operation of 99% isopropanol cleaning stations."}]'::JSONB
),
(
  'train_fdm_3d',
  'FDM 3D Printing Fundamentals (Level 1)',
  '3d_printer',
  'Northstar Institute of Technology',
  30,
  'Thermal safety, Cura slicer optimization, heated bed clearance, and nozzle cleaning.',
  'Standard',
  '[{"title": "Heated Bed & Hotend Thermal Safety", "summary": "Preventing burns and thermal runaway."}]'::JSONB
),
(
  'train_laser_level2',
  'Laser Safety Officer Clearance & Extraction (Level 2)',
  'laser_cutter',
  'Northstar Institute of Technology',
  60,
  'Required clearance for 80W+ CO2 lasers, ventilation airflow verification, and banned toxic synthetic materials.',
  'High Hazard',
  '[{"title": "Banned Toxic Materials Manifest", "summary": "Strict prohibition of PVC and chlorine plastics."}, {"title": "Air Extraction Interlocks", "summary": "CFM air sensor calibration."}]'::JSONB
)
ON CONFLICT (id) DO NOTHING;

