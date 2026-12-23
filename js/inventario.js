// Conexión con la planilla "Inventario Espacio Muralé" (Google Sheets).
// La web lee solo la pestaña WEB: código, nombre, precio y estado.
// Pegar aquí el enlace de Archivo > Compartir > Publicar en la web > pestaña WEB > CSV.
// Si queda vacío o la planilla no responde, la web usa el catálogo y los precios de respaldo.
const INVENTARIO_URL='https://docs.google.com/spreadsheets/d/e/2PACX-1vSwWUP4rkuE3nJcJ5FIofunJe9Nd_2cNac-5YjF8c9vRNM9J5oJ4EackRWIkjiHJiWdcRRdWPHwzGmO/pub?gid=1307277414&single=true&output=csv';

const Inventario={
  datos:{},
  leerCSV(t){
    const filas=[[]];let c='',q=false;
    for(let i=0;i<t.length;i++){const x=t[i];
      if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}
      else if(x==='"')q=true;
      else if(x===','){filas.at(-1).push(c);c=''}
      else if(x==='\n'){filas.at(-1).push(c.replace(/\r$/,''));c='';filas.push([])}
      else c+=x}
    filas.at(-1).push(c.replace(/\r$/,''));
    const [cab,...resto]=filas;
    if(cab.slice(0,4).join()!=='codigo,nombre,precio,estado')throw new Error('La pestaña WEB cambió de columnas');
    const d={};
    for(const [cod,nombre,precio,estado] of resto)if(cod?.trim())d[cod.trim()]={nombre:(nombre||'').trim(),precio:+String(precio).replace(/\D/g,'')||0,estado:(estado||'').trim()};
    return d},
  recordado(){try{this.datos=JSON.parse(localStorage.getItem('em-inventario'))||{}}catch{}},
  async actualizar(){
    if(!INVENTARIO_URL)return false;
    try{const r=await fetch(INVENTARIO_URL,{cache:'no-store'});if(!r.ok)throw new Error(r.status);
      const d=this.leerCSV(await r.text());if(!Object.keys(d).length)throw new Error('Planilla vacía');
      if(JSON.stringify(d)===JSON.stringify(this.datos))return false;
      this.datos=d;try{localStorage.setItem('em-inventario',JSON.stringify(d))}catch{}return true
    }catch(e){console.warn('Inventario: se usan los datos guardados.',e);return false}}
};
if(INVENTARIO_URL)Inventario.recordado();
