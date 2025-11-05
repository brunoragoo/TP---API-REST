(() => {
  const API = 'https://rickandmortyapi.com/api/character';
  const btnTodos = document.getElementById('btnTodos');
  const btnLimpiar = document.getElementById('btnLimpiar');
  const form = document.getElementById('formFiltros');
  const contenedor = document.getElementById('resultado');
  const estado = document.getElementById('estado');

  function setEstado(msg=''){ estado.textContent = msg; }
  function limpiar(){ contenedor.innerHTML = ''; setEstado(''); form.reset(); }

  function render(lista){
    contenedor.innerHTML = '';
    if(!lista || lista.length === 0){
      contenedor.innerHTML = '<p class="empty">No se encontraron resultados.</p>';
      return;
    }
    const frag = document.createDocumentFragment();
    lista.forEach(p => {
      const el = document.createElement('article');
      el.className = 'card';
      el.innerHTML = `
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <div class="c">
          <h3>${p.name}</h3>
          <div class="meta">Status: ${p.status} | Especie: ${p.species} | Género: ${p.gender}</div>
          <div class="meta">Origen: ${p.origin?.name ?? '-'}</div>
          <div class="meta">Ubicación: ${p.location?.name ?? '-'}</div>
        </div>`;
      frag.appendChild(el);
    });
    contenedor.appendChild(frag);
  }

  async function obtenerTodos(){
    setEstado('Cargando todos los personajes...');
    try{
      let url = API;
      const todos = [];
      while(url){
        const r = await fetch(url);
        if(!r.ok) throw new Error('Error HTTP ' + r.status);
        const data = await r.json();
        todos.push(...(data.results || []));
        url = data.info?.next;
      }
      render(todos);
      setEstado(`Listo: ${todos.length} personajes`);
    }catch(e){
      console.error(e);
      contenedor.innerHTML = '<p class="empty">Error al cargar todos los personajes.</p>';
      setEstado('Error: ' + e.message);
    }
  }

  function armarQuery(){
    const fd = new FormData(form);
    const params = new URLSearchParams();
    for(const [k,v] of fd.entries()){
      const val = String(v||'').trim();
      if(val) params.set(k, val);
    }
    return params;
  }

  async function buscarConFiltros(e){
    e?.preventDefault();
    const q = armarQuery();
    if([...q.keys()].length === 0){
      setEstado('Ingresá al menos un filtro.');
      return;
    }
    setEstado('Buscando...');
    try{
      let url = API + '?' + q.toString();
      const lista = [];
      while(url){
        const r = await fetch(url);
        if(r.status === 404){
          render([]);
          setEstado('Sin coincidencias para esos filtros.');
          return;
        }
        if(!r.ok) throw new Error('Error HTTP ' + r.status);
        const data = await r.json();
        lista.push(...(data.results || []));
        url = data.info?.next;
      }
      render(lista);
      setEstado('Listo: ' + lista.length + ' resultados');
    }catch(e){
      console.error(e);
      contenedor.innerHTML = '<p class="empty">Ocurrió un error en la búsqueda.</p>';
      setEstado('Error: ' + e.message);
    }
  }

  btnTodos.addEventListener('click', obtenerTodos);
  btnLimpiar.addEventListener('click', limpiar);
  form.addEventListener('submit', buscarConFiltros);
})();