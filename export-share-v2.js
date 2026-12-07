(() => {
  const button=document.querySelector('#exportButton')||document.createElement('button');
  button.type='button'; button.textContent='⇩ 导出我的圣诞树';
  Object.assign(button.style,{position:'fixed',left:'50%',top:'14px',transform:'translateX(-50%)',zIndex:99999,padding:'10px 17px',border:'1px solid rgba(255,217,138,.65)',borderRadius:'999px',background:'rgba(8,14,27,.86)',color:'#ffe5a5',font:'13px system-ui,sans-serif',letterSpacing:'.04em',cursor:'pointer',backdropFilter:'blur(10px)'});
  if(!button.isConnected) document.body.appendChild(button);
  const dbRead=()=>new Promise((resolve,reject)=>{const req=indexedDB.open('christmas-tree',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains('gallery')){db.close();resolve([]);return}const q=db.transaction('gallery','readonly').objectStore('gallery').getAll();q.onsuccess=()=>{db.close();resolve(q.result||[])};q.onerror=()=>{db.close();reject(q.error)}}});
  const asDataURL=blob=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)});
  button.addEventListener('click',async()=>{
    button.disabled=true;button.textContent='正在打包…';
    try{
      const rows=await dbRead();
      if(!rows.length){alert('先在相册里添加照片，再导出分享文件。');return}
      const photos=await Promise.all(rows.map(async row=>({id:row.id,name:row.name||'photo.jpg',data:await asDataURL(row.blob)})));
      const root=new URL('./',location.href).href;
      const [bundle,style,gesture]=await Promise.all([
        fetch('./assets/index-gestures-v2.js').then(r=>{if(!r.ok)throw Error('无法读取网页脚本');return r.text()}),
        fetch('./assets/index-BeE7YxDE.css').then(r=>{if(!r.ok)throw Error('无法读取网页样式');return r.text()}),
        fetch('./gesture-effects-v5.js').then(r=>{if(!r.ok)throw Error('无法读取手势效果');return r.text()})
      ]);
      let app=bundle;
      const begin=app.indexOf('tB().then(async fe=>{'),finish=app.indexOf('}),()=>{j=!1',begin);
      if(begin<0||finish<0)throw Error('无法准备照片数据，请刷新网页后重试');
      const hydrate="Promise.resolve().then(async()=>{if(!j)return;const photos=await Promise.all((window.__EXPORTED_PHOTOS__||[]).map(async ae=>({id:ae.id,url:URL.createObjectURL(await fetch(ae.data).then(r=>r.blob()))})));j&&l(photos)}).catch(()=>{}";
      app=app.slice(0,begin)+hydrate+app.slice(finish+1);
      app=app.replace('audio/christmas-by-ikson.mp3',root+'audio/christmas-by-ikson.mp3').replaceAll('"mediapipe/','"'+root+'mediapipe/');
      const photoJson=JSON.stringify(photos).replace(/</g,'\\u003c');
      const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>我的圣诞树</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500;1,700&family=Noto+Serif+SC:wght@400;600;700&family=Cormorant+Garamond:ital@1&display=swap" rel="stylesheet"><style>'+style+'</style></head><body><div id="root"></div><script>window.__EXPORTED_PHOTOS__='+photoJson+';<\\/script><script>'+gesture.replace(/<\\/script/gi,'<\\\\/script')+'<\\/script><script type="module">await Promise.resolve();'+app.replace(/<\\/script/gi,'<\\\\/script')+'<\\/script></body></html>';
      const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='我的圣诞树.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      button.textContent='✓ 已导出 HTML';
    }catch(error){console.error(error);alert('导出失败：'+(error.message||'请稍后重试'))}
    finally{button.disabled=false;setTimeout(()=>button.textContent='⇩ 导出我的圣诞树',1800)}
  });
})();