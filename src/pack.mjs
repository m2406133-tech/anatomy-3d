import {readFileSync as r,writeFileSync as w} from 'fs';const o=process.argv[2];w(o,r('page.html','utf8').replace('/*APP*/',()=>r('app.js','utf8').replaceAll('</script','<\\/script')));
