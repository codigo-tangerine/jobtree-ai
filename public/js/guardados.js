// Los pasos son opciones editoriales. La descarga incluye solo los roles elegidos.
function collection() {
  const storage = persistent
    ? tr("Tus elecciones se guardan en este navegador. Si cambiás de equipo o de carpeta, llevate una copia.")
    : tr("Tus elecciones duran hasta que cierres o recargues esta pestaña. Descargá una copia para conservarlas.");
  const head = pageHead(tr("Guardados"), storage, false);
  if (!state.saved.length) {
    return `<div class="page shell">${head}
      <section class="savedEmpty" aria-labelledby="savedIntro">
        ${icon('bookmark', 32)}
        <h2 id="savedIntro">${tr("Todavía no guardaste ningún rol")}</h2>
        <p class="muted">${tr("Usá el marcador de un rol o elegí qué estudiar o practicar en su ficha.")}</p>
        <button class="primary" data-do="explore">${tr("Explorar roles")} ${icon('right', 18)}</button>
      </section>
    </div>`;
  }
  const next = state.saved.filter(id => state.paths[id]).length;
  const count = state.saved.length;
  const rows = state.saved.map(id => {
    const r = role(id);
    const step = state.paths[id];
    const name = step === 'study' ? tr("Qué estudiar") : tr("Qué practicar");
    return `<article class="savedRow" aria-label="${html(r.title)}">
      ${roleCard(r, true)}
      <div class="savedStep">
        <h3>${step ? name : tr("Tu próximo paso")}</h3>
        <p class="muted">${step ? html(r[step]) : tr("Abrí la ficha y elegí un tema de estudio o un ejercicio.")}</p>
        ${step==='practice'?resourceLink(r):''}
        <button class="secondary" id="savedStep-${id}" data-do="role" data-id="${id}"
          aria-label="${step ? tr("Cambiar") : tr("Elegir")} ${tr("el paso para")} ${html(r.title)}">
          ${step ? tr("Cambiar paso") : tr("Elegir paso")} ${icon('next', 15)}
        </button>
      </div>
    </article>`;
  }).join('');
  return `<div class="page shell">${head}
    <div class="savedBar">
      <p>${count} ${count === 1 ? tr("rol guardado") : tr("roles guardados")} · ${next} ${next === 1 ? tr("paso elegido") : tr("pasos elegidos")}</p>
      <button class="primary" data-do="plan">${icon('download', 18)} ${tr("Descargar plan (.txt)")}</button>
    </div>
    <div class="savedList">${rows}</div>
  </div>`;
}

function downloadPlan() {
  if (!state.saved.length) return;
  const lines = [tr("JobTree AI · Mi plan"), tr("Guía orientativa. Consultá cada aviso para verificar los requisitos.")];
  state.saved.forEach((id, index) => {
    const r = role(id);
    const step = state.paths[id];
    lines.push('', `${index + 1}. ${r.title} ${language==='es'?'('+r.alias+')':''}`, r.does, `${tr("Resultado esperado —")} ` + r.output);
    if (step) lines.push((step === 'study' ? tr("Estudiar") : tr("Practicar")) + ' — ' + r[step]);
    else lines.push(tr("Paso pendiente de elección"), `${tr("Estudiar —")} ` + r.study, `${tr("Practicar —")} ` + r.practice);
    if (step!=='study') lines.push(tr("Datos ficticios en la carpeta del proyecto — practica/")+practiceFile(r)+'.csv');
    if (state.persona) lines.push(`${tr("Sugerencia —")} ` + r[state.persona]);
    lines.push(`${tr("Experiencia que puede servir —")} ` + r.business);
  });
  const text = '\uFEFF' + lines.join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = tr("JobTree-Mi-plan.txt");
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  say(tr("Se solicitó la descarga de tu plan."), true);
}
