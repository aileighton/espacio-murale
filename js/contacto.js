// Envío del formulario de contacto. El programa que lo recibe está en docs/contacto-apps-script.js
// Aquí va la dirección que entrega Apps Script en Implementar > Aplicación web (termina en /exec).
const CONTACTO_URL='https://script.google.com/macros/s/AKfycbzcqlrMO_7WW6BjPpB9f_noH1Oyg-5NNi_2cFLJGqTzsksj92JEI3OA-LyoyAo_XqKo9g/exec';

const Contacto={
  valido:v=>/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(v)||(/^[+\d\s().-]+$/.test(v)&&v.replace(/\D/g,'').length>=8),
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
