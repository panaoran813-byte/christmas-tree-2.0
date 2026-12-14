(() => {
  const button=document.querySelector('#exportButton');
  if(!button) return;
  const originalLabel='⇩ 导出我的圣诞树';
  const dbRead=()=>new Promise((resolve,reject)=>{const req=indexedDB.open('christmas-tree',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains('gallery')){db.close();resolve([]);return}const q=db.transaction('gallery','readonly').objectStore('gallery').getAll();q.onsuccess=()=>{db.close();resolve(q.result||[])};q.onerror=()=>{db.close();reject(q.error)}}});
  const asDataURL=async blob=>{
    if(!(blob instanceof Blob) && blob && typeof blob.arrayBuffer==='function') blob=new Blob([await blob.arrayBuffer()],{type:blob.type||'image/jpeg'});
    if(!(blob instanceof Blob)) throw Error('图片数据不是可导出的文件格式。');
    const bytes=new Uint8Array(await blob.arrayBuffer()); let binary='';
    for(let i=0;i<bytes.length;i+=0x8000) binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+0x8000,bytes.length)));
    return 'data:'+(blob.type||'image/jpeg')+';base64,'+btoa(binary);
  };
  button.addEventListener('click',async()=>{
    button.disabled=true;button.textContent='正在读取照片…';
    try{
      const rows=await dbRead();
      if(!rows.length) throw Error('请先在相册里添加照片，再导出。');
      const visiblePhotos=[...document.querySelectorAll('#root img')].filter(img=>img.currentSrc?.startsWith('blob:')||img.src?.startsWith('blob:'));
      const photos=await Promise.all(rows.map(async(row,index)=>{
        let blob=row.blob;
        if(!(blob instanceof Blob)){
          if(blob&&typeof blob.arrayBuffer==='function') blob=new Blob([await blob.arrayBuffer()],{type:blob.type||'image/jpeg'});
          else if(blob instanceof ArrayBuffer||ArrayBuffer.isView(blob)) blob=new Blob([blob],{type:row.type||'image/jpeg'});
          else if(typeof blob==='string') blob=await fetch(blob).then(response=>response.blob());
          else {
            const image=visiblePhotos[index];
            if(image) blob=await fetch(image.currentSrc||image.src).then(response=>response.blob());
          }
        }
        if(!(blob instanceof Blob)) throw Error('照片“'+(row.name||'未命名')+'”无法读取，请重新上传后再试。');
        return{id:row.id,name:row.name||'photo.jpg',data:await asDataURL(blob)};
      }));
      button.textContent='正在打包 HTML…';
      const root=new URL('./',location.href).href;
      const [bundle,style,gesture]=await Promise.all([
        fetch('./assets/index-gestures-v2.js?v=20261214').then(r=>{if(!r.ok)throw Error('读取网页脚本失败');return r.text()}),
        fetch('./assets/index-BeE7YxDE.css').then(r=>{if(!r.ok)throw Error('读取网页样式失败');return r.text()}),
        fetch('./gesture-effects-v5.js?v=20261214').then(r=>{if(!r.ok)throw Error('读取手势效果失败');return r.text()})
      ]);
      let app=bundle;
      const begin=app.indexOf('tB().then(async fe=>{'),finish=app.indexOf('}),()=>{j=!1',begin);
      if(begin<0||finish<0)throw Error('页面版本不匹配，请刷新后重试。');
      const hydrate="Promise.resolve().then(async()=>{if(!j)return;const photos=await Promise.all((window.__EXPORTED_PHOTOS__||[]).map(async ae=>({id:ae.id,url:URL.createObjectURL(await fetch(ae.data).then(r=>r.blob()))})));j&&l(photos)}).catch(()=>{}";
      app=app.slice(0,begin)+hydrate+app.slice(finish+1);
      app=app.replace('audio/christmas-by-ikson.mp3',root+'audio/christmas-by-ikson.mp3').replaceAll('"mediapipe/','"'+root+'mediapipe/');
      const photoJson=JSON.stringify(photos).split('<').join('\\u003c');
      const close='</scr'+'ipt>';
      const safeInline=text=>text.split(close).join('<'+String.fromCharCode(92)+'/script>');
      const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>我的圣诞树</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500;1,700&family=Noto+Serif+SC:wght@400;600;700&family=Cormorant+Garamond:ital@1&display=swap" rel="stylesheet"><style>'+style+'</style></head><body><div id="root"></div><script>window.__EXPORTED_PHOTOS__='+photoJson+';'+close+'<script>'+safeInline(gesture)+close+'<script type="module">await Promise.resolve();'+safeInline(app)+close+'</body></html>';
      const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='我的圣诞树.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      button.textContent='✓ 导出完成';
    }catch(error){console.error('Christmas tree export failed:',error);alert('导出失败：'+(error.message||'请稍后重试'))}
    finally{button.disabled=false;setTimeout(()=>button.textContent=originalLabel,2200)}
  });
})();
