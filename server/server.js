import express from "express";
import cors from "cors";
import "dotenv/config";
const app=express();
app.use(cors({origin:true}));
app.use(express.json({limit:"1mb"}));
app.get("/health",(_req,res)=>res.json({ok:true,service:"AI SONG STUDIO API"}));
app.post("/api/generate",async(req,res)=>{
  try{
    const {prompt,lyrics,style="Pop",title="My song",duration=30}=req.body||{};
    if(!prompt&&!lyrics) return res.status(400).json({error:"Describe your song or enter lyrics."});
    if(!process.env.REPLICATE_API_TOKEN) return res.status(503).json({error:"Music generation is not configured yet. Add REPLICATE_API_TOKEN to the server environment."});
    const input={model:"melody",prompt:[prompt,lyrics?("Lyrics: "+lyrics):"", "Style: "+style].filter(Boolean).join("\n"),duration:Math.min(60,Math.max(8,Number(duration)||30))};
    const response=await fetch("https://api.replicate.com/v1/models/meta/musicgen/predictions",{method:"POST",headers:{"Authorization":"Bearer "+process.env.REPLICATE_API_TOKEN,"Content-Type":"application/json","Prefer":"wait"},body:JSON.stringify({input})});
    const data=await response.json();
    if(!response.ok) return res.status(response.status).json({error:data.detail||data.title||"Music provider request failed."});
    res.status(202).json({id:data.id,status:data.status,output:data.output||null,poll_url:data.urls?.get||null});
  }catch(e){res.status(500).json({error:e.message||"Unexpected server error"});}
});
app.get("/api/jobs/:id",async(req,res)=>{
 try{
  if(!process.env.REPLICATE_API_TOKEN)return res.status(503).json({error:"Music provider is not configured."});
  const r=await fetch("https://api.replicate.com/v1/predictions/"+encodeURIComponent(req.params.id),{headers:{"Authorization":"Bearer "+process.env.REPLICATE_API_TOKEN}});
  const data=await r.json(); if(!r.ok)return res.status(r.status).json({error:data.detail||"Could not check generation."});
  res.json({id:data.id,status:data.status,output:data.output,error:data.error});
 }catch(e){res.status(500).json({error:e.message});}
});
const port=process.env.PORT||3000;
app.listen(port,"0.0.0.0",()=>console.log("AI SONG STUDIO API listening on "+port));