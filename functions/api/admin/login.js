2026-12-23T15:10:46.87178Z	Cloning repository...
2026-12-23T15:10:47.552015Z	From https://github.com/clickspace-production/clickspaceproduction
2026-12-23T15:10:47.552411Z	 * branch            f01f3bb20ca815c97a1806a5bf69899de07489a8 -> FETCH_HEAD
2026-12-23T15:10:47.552688Z	
2026-12-23T15:10:47.576281Z	HEAD is now at f01f3bb Create login.js
2026-12-23T15:10:47.576874Z	
2026-12-23T15:10:47.65685Z	
2026-12-23T15:10:47.657463Z	Using v2 root directory strategy
2026-12-23T15:10:47.678243Z	Success: Finished cloning repository files
2026-12-23T15:10:49.387971Z	Checking for configuration in a Wrangler configuration file (BETA)
2026-12-23T15:10:49.388385Z	
2026-12-23T15:10:49.604441Z	No Wrangler configuration file found. Continuing.
2026-12-23T15:10:49.604883Z	No build command specified. Skipping build step.
2026-12-23T15:10:49.605412Z	Found Functions directory at /functions. Uploading.
2026-12-23T15:10:49.609835Z	 ⛅️ wrangler 3.114.17
2026-12-23T15:10:49.610064Z	-------------------
2026-12-23T15:10:50.477781Z	✘ [ERROR] Expected ";" but found "{"
2026-12-23T15:10:50.478298Z	
2026-12-23T15:10:50.478475Z	    ../../../buildhome/repo/functions/api/admin/login.js:73:21:
2026-12-23T15:10:50.478631Z	      73 │     const payload = ${crypto.randomUUID()}.${expires};
2026-12-23T15:10:50.478773Z	         │                      ^
2026-12-23T15:10:50.478905Z	         ╵                      ;
2026-12-23T15:10:50.47902Z	
2026-12-23T15:10:50.479725Z	
2026-12-23T15:10:50.560928Z	[31m✘ [41;31m[[41;97mERROR[41;31m][0m [1mBuild failed with 1 error:[0m
2026-12-23T15:10:50.561459Z	
2026-12-23T15:10:50.56174Z	  ../../../buildhome/repo/functions/api/admin/login.js:73:21: ERROR: Expected ";" but found "{"
2026-12-23T15:10:50.561967Z	
2026-12-23T15:10:50.562159Z	
2026-12-23T15:10:50.5976Z	🪵  Logs were written to "/root/.config/.wrangler/logs/wrangler-2026-12-23_15-10-50_210.log"
2026-12-23T15:10:50.701791Z	Failed building Pages Functions.
2026-12-23T15:10:51.45196Z	Failed: generating Pages Functions failed. Check the logs above for more information. If this continues for an unknown reason, contact support: https://cfl.re/3WgEyrH
