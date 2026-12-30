const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const files = {"/":["index.html","text/html"],"/index.html":["index.html","text/html"],"/style.css":["style.css","text/css"],"/app.js":["app.js","text/javascript"]};
const port = Number(process.env.PORT || 8080);
http.createServer((req,res)=>{
  const item=files[req.url.split("?")[0]];
  if(!item){res.writeHead(404);res.end("Not found");return}
  fs.readFile(path.join(__dirname,item[0]),(err,data)=>{
    if(err){res.writeHead(500);res.end("File unavailable");return}
    res.writeHead(200,{"Content-Type":item[1]+"; charset=utf-8"});res.end(data);
  });
}).listen(port,"127.0.0.1",()=>console.log("DualSense Touchpad Guitar: http://localhost:"+port));
