/** Monta o menu lateral em todas as páginas (evita copiar HTML 11 vezes). */
(function () {
  const page = location.pathname.split("/").pop() || "index.html";
  const items = [
    { label: "Comece aqui", links: [
      ["index.html", "Capa & caminho"],
      ["como-estudar.html", "Como estudar"],
      ["pomodoros.html", "🍅 Plano Pomodoro"],
      ["historia.html", "História de um pedido"],
      ["00-glossario.html", "00 · Glossário"],
    ]},
    { label: "Conceitos", links: [
      ["01-fundamentos.html", "01 · O que são"],
      ["02-monolito.html", "02 · Monólito vs MS"],
      ["03-comunicacao.html", "03 · Comunicação"],
      ["04-padroes.html", "04 · Padrões"],
      ["05-dados.html", "05 · Dados"],
      ["06-resiliencia.html", "06 · Resiliência"],
      ["07-observabilidade.html", "07 · Observabilidade"],
      ["08-deploy.html", "08 · Deploy"],
    ]},
    { label: "Prática", links: [
      ["09-lab.html", "09 · Lab Orla Shop"],
      ["10-entrevista.html", "10 · Entrevista"],
    ]},
  ];

  const aside = document.querySelector(".sidebar");
  if (!aside) return;

  let html = `<p class="brand">Microserviços</p>
    <p class="brand-sub">Apostila visual · do zero ao lab</p>`;

  for (const group of items) {
    html += `<p class="nav-label">${group.label}</p>`;
    for (const [href, text] of group.links) {
      const active = href === page ? ' class="active"' : "";
      html += `<a href="${href}" data-page="${href}"${active}>${text}</a>`;
    }
  }
  aside.innerHTML = html;
})();
