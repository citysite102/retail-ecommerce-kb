const fs=require("fs");
const data=JSON.parse(fs.readFileSync("data.json","utf8"));
const seed=fs.readFileSync("seed.json","utf8").trim();JSON.parse(seed);
const safe=o=>JSON.stringify(o).replace(/</g,"\\u003c").replace(/\u2028|\u2029/g,"");
let js="var "+Object.keys(data).map(k=>k+"="+safe(data[k])).join(",\n")+";\n"+fs.readFileSync("app.js","utf8");
if(/<\/script/i.test(js)||js.includes("<!--"))throw "bad seq";
const html='<!DOCTYPE html>\n<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+data.TITLE+'</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600;700&display=swap"><style id="css">\n'+fs.readFileSync("style.css","utf8")+'</style></head><body><div id="root"></div><script id="state" type="application/json">'+seed.replace(/</g,"\\u003c")+'</script><script id="app">\n'+js+'</script></body></html>';
fs.writeFileSync(require("path").join(__dirname,"..","index.html"),html);console.log("built",html.length);
