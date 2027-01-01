/**
 * 頁面打不開時的救援畫面：在其他程式之前開始聽錯誤，`#root` 一直是空的時候顯示說明與「重新整理」。
 * 不依賴任何其他檔案（它們可能就是載不到的那些），所以樣式直接寫在元素上。
 */
export const RESCUE_INIT = `(function(){
var why='',timer=0;
function text(tag,s,css){var e=document.createElement(tag);e.textContent=s;e.style.cssText=css||'';return e}
function show(){
var root=document.getElementById('root');
if(document.readyState==='loading'){timer=setTimeout(show,500);return}
if(!root||root.childNodes.length||document.getElementById('rescue'))return;
var box=document.createElement('main');box.id='rescue';box.setAttribute('role','alert');
box.style.cssText='max-width:34rem;margin:12vh auto;padding:0 1.25rem;font:16px/1.7 "Noto Sans TC",system-ui,sans-serif';
box.appendChild(text('h1','這一頁沒有打開','font-size:1.4rem;margin:0 0 .5rem'));
box.appendChild(text('p','可能是網路斷了、網站剛更新，或是存在瀏覽器裡的內容壞了。請先重新整理。','margin:0 0 .75rem'));
var row=text('p','','display:flex;flex-wrap:wrap;gap:.75rem;margin:0 0 1rem');
var css='font:inherit;padding:.35rem .9rem;border:1px solid currentColor;border-radius:.5rem;background:transparent;color:inherit;text-decoration:none;cursor:pointer';
var again=text('button','重新整理',css);again.type='button';again.onclick=function(){location.reload()};row.appendChild(again);
box.appendChild(row);
if(why)box.appendChild(text('p','錯誤訊息：'+why,'margin:0;font-size:.8rem;opacity:.75;overflow-wrap:anywhere'));
document.body.appendChild(box);
new MutationObserver(function(m,o){if(root.childNodes.length){box.remove();o.disconnect()}}).observe(root,{childList:true});
}
function on(e){
var t=e.target;
if(t&&t.tagName&&t.tagName!=='SCRIPT')return;
var r=e.error||e.reason;
if(!why)why=String((r&&r.message)||e.message||'程式沒有載入完成').slice(0,300);
clearTimeout(timer);timer=setTimeout(show,800);
}
addEventListener('error',on,true);addEventListener('unhandledrejection',on);
})()`;
