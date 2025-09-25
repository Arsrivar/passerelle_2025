window.addEventListener('DOMContentLoaded', () => {
  const list = document.getElementById('recordsList');
  const clearBtn = document.getElementById('clearRecords');

  function loadRecords(){
    let recs = [];
    try { recs = JSON.parse(localStorage.getItem('tg_records')||'[]'); } catch(_) {}
    if (!Array.isArray(recs)) recs = [];
    // Sort by time ascending
    recs.sort((a,b) => (a.time||0) - (b.time||0));
    return recs;
  }
    // Apply saved theme (from settings page)
    try {
        const savedTheme = localStorage.getItem('tg_theme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
            document.body.dataset.theme = savedTheme;
        }
    } catch (_) {}
    
  function render(){
    const recs = loadRecords();
    list.innerHTML = '';
    if (recs.length === 0){
      const li = document.createElement('li');
      li.textContent = 'No records yet';
      list.appendChild(li);
      return;
    }
    const username = (localStorage.getItem('tg_username')||'').trim();
    recs.forEach(r => {
      const li = document.createElement('li');
      const when = r.ts ? new Date(r.ts).toLocaleString() : '';
      const user = r.user || username || '—';
      li.textContent = `${(r.time||0).toFixed(2)}s - ${user} (${r.word||''}) ${when?'- '+when:''}`;
      list.appendChild(li);
    });
  }

  clearBtn.addEventListener('click', () => {
    if (confirm('Clear all saved records?')){
      localStorage.removeItem('tg_records');
      render();
    }
  });

  render();
});

