// Dibujos al modo de los salterios: inicial iluminada, roleos y versales de dos tintas.
const Salterio = (() => {
  // Roleo: tallo en espiral que termina en una hoja de tres lóbulos.
  const roleo = (cx, cy, r, vueltas, giro, desde) => {
    let d = '', x, y;
    for (let i = 0; i <= 40; i++) {
      const a = desde + giro * vueltas * 2 * Math.PI * i / 40, q = r * (1 - .82 * i / 40);
      x = cx + q * Math.cos(a); y = cy + q * Math.sin(a);
      d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    const hojas = [0, 9, 18].map(i => {
      const a = desde + giro * vueltas * 2 * Math.PI * i / 40, q = r * (1 - .82 * i / 40) + 3.4;
      return `<circle cx="${(cx + q * Math.cos(a)).toFixed(1)}" cy="${(cy + q * Math.sin(a)).toFixed(1)}" r="2.1"/>`;
    }).join('');
    const flor = [0, 1, 2].map(k => `<circle cx="${(x + 2.6 * Math.cos(k * 2.09)).toFixed(1)}" cy="${(y + 2.6 * Math.sin(k * 2.09)).toFixed(1)}" r="2.3"/>`).join('');
    return `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><g fill="currentColor" stroke="none">${hojas}${flor}</g>`;
  };
  const P = Math.PI;
  const RINCONES = roleo(27, 27, 15, 1.4, 1, P / 4) + roleo(73, 27, 15, 1.4, -1, 3 * P / 4) + roleo(27, 73, 15, 1.4, -1, -P / 4) + roleo(73, 73, 15, 1.4, 1, -3 * P / 4);
  // letra: una letra o un número romano ya limpio; el número se achica hasta caber en el marco. El color lo ponen las clases .ini y .c-*.
  const inicial = letra => {
    const ancho = [...letra].reduce((n, l) => n + (l === 'I' ? .42 : .8), 0), t = letra.length > 1 ? Math.min(74, 82 / ancho) : 74;
    return `<svg class="ini" viewBox="0 0 100 100" aria-hidden="true"><rect class="oro" width="100" height="100"/><rect class="filo" x="3.5" y="3.5" width="93" height="93"/><rect class="campo" x="6" y="6" width="88" height="88"/><g class="roleo">${RINCONES}</g><text x="50" y="${(50 + t * .352).toFixed(1)}" text-anchor="middle" style="font-size:${t.toFixed(1)}px">${letra}</text></svg>`;
  };
  // Separa la inicial: el número romano completo si el título empieza con uno («II Domingo…»), si no la primera letra.
  const parte = s => { const m = s.match(/^[IVXLC]+(?= )/) || s.match(/^\P{L}*\p{L}/u); return m ? [/^[IVXLC]+$/.test(m[0]) ? m[0] : m[0].slice(-1), s.slice(m[0].length)] : ['', s]; };
  const base = l => l.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
  // Cita ya escapada: que no se corte un tramo de versículos como 27-33.
  const cita = h => h.split(' ').map(t => t.includes('-') ? `<span class="nc">${t}</span>` : t).join(' ');
  // Logo «App by Michel Montégu» como marca de agua: un solo tono translúcido, con la M calada.
  const FIRMA = `<span class="firma"><svg viewBox="0 0 64 64" aria-hidden="true"><mask id="calado"><rect width="64" height="64" rx="16" fill="#fff"/><path d="M17 46V20l15 17 15-17v26" fill="none" stroke="#000" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="52" cy="12" r="5"/></mask><rect width="64" height="64" fill="currentColor" mask="url(#calado)"/></svg><span>App by <b>Michel Montégu</b></span></span>`;
  return { inicial, parte, base, cita, FIRMA };
})();
