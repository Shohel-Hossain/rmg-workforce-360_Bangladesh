insert into roles (code, name) values
 ('super_admin','Super Administrator'),('government_admin','Government Administrator'),
 ('bgmea_admin','BGMEA Administrator'),('bkmea_admin','BKMEA Administrator'),
 ('dife_officer','DIFE Authorized Officer'),('factory_owner','Factory Owner'),
 ('factory_hr_manager','Factory HR Manager'),('factory_hr_executive','Factory HR Executive'),
 ('worker','Worker'),('auditor','Auditor'),('researcher','Researcher / Read-only Analyst')
on conflict (code) do nothing;
insert into system_settings (key, value) values
 ('retention_policy', '{"audit_logs_years":7,"closed_grievances_years":5,"inactive_worker_years":10}'),
 ('demo_mode_allowed', 'false')
on conflict (key) do nothing;
