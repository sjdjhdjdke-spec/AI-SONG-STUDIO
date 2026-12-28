const $=id=>document.getElementById(id);
const saved=localStorage.getItem("ais-api");if(saved)$("api").value=saved;
$("api").addEventListener("change",()=>localStorage.setItem("ais-api",$("api").value.trim().replace(/\/$/,"")));
function showStatus(s){$("status").textContent=s}
$("generate").addEventListener("click",async()=>{
 const base=$("api").value.trim().replace(/\/$/,"");
 if(!base){showStatus("Add your deployed API server URL first. See README for setup.");$("api").focus();return}
 const prompt=$("prompt").value.trim(),lyrics=$("lyrics").value.trim();
 if(!prompt&&!lyrics){showStatus("Please describe the song or add your lyrics.");return}
 const btn=$("generate");btn.disabled=true;$("result").hidden=true;showStatus("Sending your song idea to the music engine…");
 try{
  const r=await fetch(base+"/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:$("title").value.trim()||"My song",prompt:[prompt,$("voice").value].filter(Boolean).join(", "),lyrics,style:$("style").value,duration:$("duration").value})});
  const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not start generation.");
  let job=d;
  for(let i=0;i<40&&job.status!=="succeeded"&&job.status!=="failed"&&job.status!=="canceled";i++){
   showStatus("Composing your track… "+(i+1)+" / 40");await new Promise(x=>setTimeout(x,5000));
   const p=await fetch(base+"/api/jobs/"+encodeURIComponent(d.id));job=await p.json();if(!p.ok)throw new Error(job.error||"Could not check generation.");
  }
  if(job.status!=="succeeded")throw new Error(job.error||"Generation did not finish. Try again.");
  let output=job.output;const url=Array.isArray(output)?output[0]:output;
  if(!url||typeof url!=="string")throw new Error("The music service returned no audio URL.");
  $("result").hidden=false;$("result").innerHTML="<b>✦ Your track is ready</b><audio controls src=\""+url+"\"></audio><p><a href=\""+url+"\" download=\"ai-song-studio.mp3\">Download audio</a></p>";
  showStatus("Done — enjoy your new track!");
 }catch(e){showStatus(e.message||"Something went wrong.");}
 finally{btn.disabled=false}
});