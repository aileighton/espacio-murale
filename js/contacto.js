// Envío del formulario de contacto. El programa que lo recibe está en docs/contacto-apps-script.js
// Aquí va la dirección que entrega Apps Script en Implementar > Aplicación web (termina en /exec).
const CONTACTO_URL='https://script.google.com/macros/s/AKfycbzcqlrMO_7WW6BjPpB9f_noH1Oyg-5NNi_2cFLJGqTzsksj92JEI3OA-LyoyAo_XqKo9g/exec';

const Contacto={
  // Revisa el correo o teléfono. Devuelve '' si está bien, o {texto, sugerencia} si hay algo que corregir.
  // Comprueba que el dominio del correo exista y reciba mensajes (solo se consulta el dominio, nunca el correo completo).
  // No puede saber si la casilla existe. Si la consulta falla, deja pasar: es peor perder una consulta real.
  async revisar(v){
    const malo=(texto,sugerencia)=>({texto,sugerencia});
    if(!v.includes('@')){
      const n=v.replace(/\D/g,'');
      if(!/^[+\d\s().-]+$/.test(v)||n.length<8||n.length>15)return malo('Escribe un correo o un teléfono completo, para poder responderte.');
      if(/^(\d)\1+$/.test(n.replace(/^56/,'').replace(/^9(?=\d{8}$)/,''))||/^(56)?9?12345678$/.test(n))return malo('Ese teléfono no parece real. Revísalo para poder responderte.');
      return ''}
    const [,u,d0]=v.toLowerCase().match(/^([^\s@,;:<>()"]+)@([^\s@,;:<>()"/]+\.[^\s@.,;:<>()"/]{2,})$/)||[];
    if(!u||/^\.|\.\.|\.$/.test(u)||/^[.-]|\.\.|-\./.test(d0))return malo('Ese correo está incompleto o mal escrito. Revísalo para poder responderte.');
    const tip={gmail:/^(gmial|gmai|gmal|gamil|gnail|gmil|gmaill|gmali|hmail|gmaul)\.(com|cl)$|^gmail\.(cl|co|con|cm|om|comm|es)$/,hotmail:/^(hotmial|hotmai|hotmal|hormail|hotmil|hotamil|hotmaill|homail)\.(com|cl)$|^hotmail\.(co|con|cm|comm)$/,outlook:/^(outlok|outook|oulook|outloo|outlock)\.(com|cl)$|^outlook\.(co|con|cm)$/,icloud:/^(iclod|icloud|iclud|icoud)\.(cl|co|con|cm)$|^(iclod|iclud|icoud)\.com$/,yahoo:/^(yaho|yahooo|yhaoo|yahho)\.(com|cl)$|^yahoo\.(co|con|cm)$/};
    for(const k in tip)if(tip[k].test(d0))return malo('Parece que hay un error en el correo.',v.slice(0,v.lastIndexOf('@')+1)+k+'.com');
    if(/^(test|tests|prueba|pruebas|asdf\w*|qwerty|falso|fake|correofalso|noreply|no-reply|a+|x+)\d*$/.test(u)||/^(test|prueba|falso|fake|correo|email|example|ejemplo|mailinator|yopmail|guerrillamail|10minutemail|tempmail|temp-mail|trashmail|sharklasers)\.[a-z.]+$/.test(d0))return malo('Ese correo no parece real. Escribe uno que revises, o tu teléfono.');
    try{
      const d=new URL('http://'+d0).hostname,r=await fetch('https://dns.google/resolve?type=MX&name='+encodeURIComponent(d),{signal:AbortSignal.timeout(5000),referrerPolicy:'no-referrer'}),j=await r.json(),mx=(j.Answer||[]).filter(a=>a.type===15&&!/^\d+ \.$/.test(a.data));
      if(j.Status===3||(j.Status===0&&!mx.length))return malo(`No encontramos ningún correo que termine en «${d0}». Revísalo, o deja tu teléfono.`)
    }catch{}
    return ''},
  // Achica la foto antes de enviarla, para que no demore con datos móviles
  async foto(f){
    const u=URL.createObjectURL(f);
    try{const i=new Image();i.src=u;await i.decode();
      const k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
      return c.toDataURL('image/jpeg',.8).split(',')[1]
    }finally{URL.revokeObjectURL(u)}},
  async enviar(datos){
    if(!CONTACTO_URL)throw new Error('Falta CONTACTO_URL');
    const r=await fetch(CONTACTO_URL,{method:'POST',body:JSON.stringify(datos),signal:AbortSignal.timeout(45000)});
    const j=await r.json();if(!j.ok)throw new Error(j.error||r.status)}
};
