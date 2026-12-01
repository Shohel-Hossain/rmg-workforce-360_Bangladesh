#!/usr/bin/env bash
# Smoke test: requests every page as each role and prints the HTTP status. Usage: scripts/smoke.sh http://localhost:3000
B=${1:-http://localhost:3000}
PAGES="/map /incidents /factories/F-200/3d /dashboard /analytics /workers /workers/new /workers/WR-10021 /workers/WR-10021/card /factories /factories/F-200 /factory-dashboard /employment /separations /portal /grievances /verification /reports /stakeholders /admin/users /admin/roles /audit /notifications /settings"
for role in super_admin government_admin bgmea_admin dife_officer factory_hr_manager factory_hr_executive worker auditor researcher; do
  echo "== $role"
  for p in $PAGES; do
    code=$(curl -s -o /dev/null -w "%{http_code} %{redirect_url}" -b "rmg_demo_role=$role" "$B$p")
    echo "$p $code"
  done
done
