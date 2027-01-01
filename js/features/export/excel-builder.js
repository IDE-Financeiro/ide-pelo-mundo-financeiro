// <excel-builder> Função pura: recebe os dados e devolve o workbook
export function buildFinanceWorkbook(ExcelJS, { transactions, caixaInicial, categories, auditLogs, month }) {
  const BRL = '"R$ "#,##0.00';
  const PCT = '0.0%';
  const C = {
    navy: 'FF0B3598', blue: 'FF1652C5', sky: 'FF7DD3FC', deep: 'FF072268', white: 'FFFFFFFF',
    ice: 'FFF0F6FF', light: 'FFE2EEFF', mid: 'FFD8E8FF', line: 'FFC7DCFA',
    ink: 'FF161C1B', gray: 'FF6F7877', green: 'FF16A24A', red: 'FFDB2525'
  };
  const font = (name, size, color, bold = false) => ({ name, size, bold, color: { argb: color } });
  const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
  const side = { style: 'thin', color: { argb: C.line } };
  const border = { top: side, left: side, bottom: side, right: side };
  const align = (horizontal, indent) => ({ horizontal, vertical: 'middle', ...(indent ? { indent } : {}) });
  const zebra = (i) => fill(i % 2 === 0 ? C.white : C.ice);

  const clean = (v, fallback) => String(v || '').trim() || fallback;
  const key = (v) => v.toLocaleLowerCase('pt-BR');
  // O SOMASES ignora maiúsculas/minúsculas: nomes repetidos somariam em dobro
  const uniqueNames = (names) => {
    const seen = new Map();
    names.forEach(n => { if (!seen.has(key(n))) seen.set(key(n), n); });
    return [...seen.values()];
  };

  const txs = transactions
    .map(t => ({
      data: String(t.data || ''),
      tipo: t.tipo === 'Entrada' ? 'Entrada' : 'Saída',
      objetivo: String(t.objetivo || ''),
      categoria: clean(t.categoria, 'Outros'),
      respSol: clean(t.respSolicitacao, 'Não se aplica'),
      respReg: clean(t.respRegistro, 'Não informado'),
      valor: Number(t.valor || 0),
      status: t.status || 'Pago'
    }))
    .map(t => ({ ...t, mes: t.data.length >= 7 ? `${t.data.slice(5, 7)}/${t.data.slice(0, 4)}` : '' }))
    .sort((a, b) => a.data.localeCompare(b.data));

  // Pendentes não entram nos totais, como no painel do app
  const hasPending = txs.some(t => t.status === 'Pendente');
  const ref = month === 'all' ? 'Todos' : `${month.slice(5, 7)}/${month.slice(0, 4)}`;
  const counted = txs.filter(t => t.status !== 'Pendente' && (ref === 'Todos' || t.mes === ref));
  const sum = (tipo, field, name) => counted
    .filter(t => t.tipo === tipo && (!field || key(t[field]) === key(name)))
    .reduce((acc, t) => acc + t.valor, 0);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'IDE PELO MUNDO - Financeiro';
  wb.calcProperties.fullCalcOnLoad = true;
  const ws = wb.addWorksheet('Painel Financeiro');
  const wl = wb.addWorksheet('Lançamentos', { views: [{ state: 'frozen', ySplit: 1 }] });
  const wa = wb.addWorksheet('Auditoria', { views: [{ state: 'frozen', ySplit: 1 }] });

  const put = (sheet, addr, value, style) => {
    const cell = sheet.getCell(addr);
    if (value !== undefined) cell.value = value;
    Object.assign(cell, style);
  };
  const f = (formula, result) => ({ formula, result });

  // ---------- Aba 1: Painel Financeiro ----------
  [3.5, 26, 16, 16, 17, 19, 12, 15, 15].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const rng = (col) => `'Lançamentos'!$${col}$2:$${col}$${txs.length + 1}`;
  const mesCrit = 'IF(OR($C$5="",$C$5="Todos"),"*",$C$5)';
  const paidCrit = hasPending ? `,${rng('I')},"<>Pendente"` : '';
  const sumifs = (tipo, extra = '') =>
    `SUMIFS(${rng('G')},${extra}${rng('B')},"${tipo}",${rng('H')},${mesCrit}${paidCrit})`;

  const block = (range, value, style) => {
    const [first] = range.split(':');
    ws.mergeCells(range);
    put(ws, first, value, style);
  };
  const inTotal = sum('Entrada');
  const outTotal = sum('Saída');
  const saldo = inTotal - outTotal;

  ws.getRow(2).height = 28;
  ws.getRow(3).height = 20;
  block('B2:I2', 'Painel de Controle Financeiro — IDE pelo mundo',
    { font: font('Roboto', 15, C.white, true), fill: fill(C.navy), alignment: align('left', 1) });
  block('B3:I3', 'Visão consolidada em planilha para acompanhamento em qualquer dispositivo',
    { font: font('Roboto', 10, C.sky), fill: fill(C.navy), alignment: align('left', 1) });

  put(ws, 'B5', 'Mês de Referência:', { font: font('Arial', 10, C.ink, true) });
  // Formato texto: impede o Excel de converter "12/2026" em data
  put(ws, 'C5', ref, { font: font('Arial', 10, C.navy, true), fill: fill(C.light), alignment: align('center'), numFmt: '@' });
  const months = uniqueNames(txs.map(t => t.mes).filter(Boolean)).reverse();
  // Lista embutida no Excel aceita até 255 caracteres (30 meses com folga)
  ws.getCell('C5').dataValidation = {
    type: 'list', allowBlank: true, showErrorMessage: false,
    formulae: [`"${['Todos', ...months.slice(0, 30)].join(',')}"`]
  };

  ws.getRow(7).height = 20;
  ws.getRow(8).height = 20;
  ws.getRow(9).height = 18;
  ws.getRow(10).height = 18;
  const cards = [
    { cols: 'B:C', title: 'SALDO ATUAL EM CAIXA', value: f('D8+H8', caixaInicial + saldo), note: 'Caixa Inicial + Saldo do Período',
      bg: C.navy, titleColor: C.sky, noteColor: C.sky, size: 16, color: C.white },
    { cols: 'D:D', title: 'CAIXA', value: caixaInicial, note: 'Base',
      bg: C.ice, titleColor: C.gray, noteColor: C.gray, size: 13, color: C.ink },
    { cols: 'E:E', title: 'TOTAL DE ENTRADAS', value: f(sumifs('Entrada'), inTotal), note: 'Receitas no período',
      bg: C.ice, titleColor: C.gray, noteColor: C.gray, size: 13, color: C.green },
    { cols: 'F:G', title: 'TOTAL DE SAÍDAS', value: f(sumifs('Saída'), outTotal), note: 'Despesas no período',
      bg: C.ice, titleColor: C.gray, noteColor: C.gray, size: 13, color: C.red },
    { cols: 'H:I', title: 'SALDO DO PERÍODO', value: f('E8-F8', saldo), note: 'Entradas - Saídas',
      bg: C.mid, titleColor: C.deep, noteColor: C.deep, size: 14, color: C.deep }
  ];
  cards.forEach(c => {
    const [a, b] = c.cols.split(':');
    const base = { fill: fill(c.bg), alignment: align('center') };
    const line = (r, value, style) => (a === b ? put(ws, a + r, value, style) : block(`${a}${r}:${b}${r}`, value, style));
    line(7, c.title, { ...base, font: font('Arial', 9, c.titleColor, true) });
    block(`${a}8:${b}9`, c.value, { ...base, font: font('Arial', c.size, c.color, true), numFmt: BRL });
    line(10, c.note, { ...base, font: font('Arial', 8, c.noteColor) });
  });

  const headRow = (r, labels, centered) => {
    ws.getRow(r).height = 24;
    labels.forEach((label, i) => put(ws, 'BCDEFG'[i] + r, label, {
      font: font('Arial', 10, C.white, true), fill: fill(C.navy),
      alignment: align(i === 0 ? 'left' : (label === centered ? 'center' : 'right'))
    }));
  };
  const totalStyle = { font: font('Arial', 10, C.ink, true), fill: fill(C.light), border };

  // Tabela por categoria
  const cats = uniqueNames([...categories.map(c => clean(c, 'Outros')), ...txs.map(t => t.categoria)]);
  const first = 13;
  const last = first + cats.length - 1;
  const tot = last + 1;
  headRow(12, ['Categoria', 'Entradas', 'Saídas', 'Saldo', 'Proporção', '% Fluxo'], 'Proporção');
  const flows = cats.map(c => ({ name: c, in: sum('Entrada', 'categoria', c), out: sum('Saída', 'categoria', c) }));
  const flowTotal = inTotal + outTotal;
  const maxFlow = Math.max(0, ...flows.map(x => x.in + x.out));
  flows.forEach((x, i) => {
    const r = first + i;
    const crit = `${rng('D')},$B${r},`;
    const net = x.in - x.out;
    const cell = (color, bold) => ({ font: font('Roboto', 10, color, bold), fill: zebra(i), border });
    ws.getRow(r).height = 20;
    put(ws, `B${r}`, x.name, cell(C.ink));
    put(ws, `C${r}`, f(sumifs('Entrada', crit), x.in), { ...cell(x.in > 0 ? C.green : C.gray), numFmt: BRL });
    put(ws, `D${r}`, f(sumifs('Saída', crit), x.out), { ...cell(x.out > 0 ? C.red : C.gray), numFmt: BRL });
    put(ws, `E${r}`, f(`C${r}-D${r}`, net), { ...cell(net < 0 ? C.red : C.ink, net !== 0), numFmt: BRL });
    put(ws, `F${r}`, f(`REPT("█",IFERROR(ROUND(G${r}/MAX($G$${first}:$G$${last})*12,0),0))`,
      '█'.repeat(maxFlow ? Math.round((x.in + x.out) / maxFlow * 12) : 0)),
      { ...cell(C.ink), font: font('Roboto', 9, net < 0 ? C.red : C.green) });
    put(ws, `G${r}`, f(`IFERROR((C${r}+D${r})/($C$${tot}+$D$${tot}),0)`, flowTotal ? (x.in + x.out) / flowTotal : 0),
      { ...cell(C.ink), numFmt: PCT });
  });
  // As cores acima valem para o mês exportado; estas regras as corrigem se C5 for trocado
  const colorRule = (col, formula, color, bold) => ws.addConditionalFormatting({
    ref: `${col}${first}:${col}${last}`,
    rules: [{ type: 'expression', priority: 1, formulae: [formula], style: { font: { color: { argb: color }, ...(bold ? { bold } : {}) } } }]
  });
  colorRule('C', `C${first}>0`, C.green);
  colorRule('C', `C${first}=0`, C.gray);
  colorRule('D', `D${first}>0`, C.red);
  colorRule('D', `D${first}=0`, C.gray);
  colorRule('E', `E${first}>0`, C.ink, true);
  colorRule('E', `E${first}<0`, C.red, true);
  colorRule('E', `E${first}=0`, C.ink);
  colorRule('F', `E${first}<0`, C.red);
  colorRule('F', `E${first}>=0`, C.green);

  const totalRow = (r, a, b, withPct) => {
    ws.getRow(r).height = 22;
    put(ws, `B${r}`, 'Total', totalStyle);
    [['C', inTotal], ['D', outTotal], ['E', saldo]].forEach(([col, v]) =>
      put(ws, col + r, f(`SUM(${col}${a}:${col}${b})`, v), { ...totalStyle, numFmt: BRL }));
    if (withPct) {
      put(ws, `F${r}`, undefined, totalStyle);
      put(ws, `G${r}`, f(`IFERROR(SUM(G${a}:G${b}),0)`, flowTotal ? 1 : 0), { ...totalStyle, numFmt: PCT });
    }
  };
  totalRow(tot, first, last, true);

  // Tabela por responsável
  const people = uniqueNames(txs.map(t => t.respReg)).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const pHead = tot + 2;
  headRow(pHead, ['Responsável', 'Entradas', 'Saídas', 'Saldo']);
  people.forEach((p, i) => {
    const r = pHead + 1 + i;
    const crit = `${rng('F')},$B${r},`;
    const cell = { font: font('Roboto', 10, C.ink), fill: zebra(i), border };
    const pin = sum('Entrada', 'respReg', p);
    const pout = sum('Saída', 'respReg', p);
    ws.getRow(r).height = 20;
    put(ws, `B${r}`, p, cell);
    put(ws, `C${r}`, f(sumifs('Entrada', crit), pin), { ...cell, numFmt: BRL });
    put(ws, `D${r}`, f(sumifs('Saída', crit), pout), { ...cell, numFmt: BRL });
    put(ws, `E${r}`, f(`C${r}-D${r}`, pin - pout), { ...cell, numFmt: BRL });
  });
  totalRow(pHead + 1 + people.length, pHead + 1, pHead + people.length, false);

  // ---------- Abas em formato de lista ----------
  const listSheet = (sheet, columns, rows) => {
    columns.forEach((col, i) => {
      sheet.getColumn(i + 1).width = col.width;
      put(sheet, sheet.getCell(1, i + 1).address, col.title,
        { font: font('Roboto', 10, C.white, true), fill: fill(C.blue), alignment: align('center') });
    });
    sheet.getRow(1).height = 27;
    rows.forEach((row, r) => {
      if (!columns.some(c => c.wrap)) sheet.getRow(r + 2).height = 21;
      columns.forEach((col, i) => put(sheet, sheet.getCell(r + 2, i + 1).address, row[i], {
        font: font('Roboto', 10, 'FF161C1F'), fill: zebra(r + 1), border,
        alignment: { ...align(col.align), ...(col.wrap ? { wrapText: true } : {}) },
        ...(col.numFmt ? { numFmt: col.numFmt } : {})
      }));
    });
    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: columns.length } };
  };

  // ---------- Aba 2: Lançamentos ----------
  const toDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return y && m && d ? new Date(Date.UTC(y, m - 1, d)) : iso;
  };
  listSheet(wl, [
    { title: 'Data', width: 13, align: 'center', numFmt: 'dd/mm/yyyy' },
    { title: 'Tipo', width: 14, align: 'center' },
    { title: 'Objetivo', width: 38, align: 'left' },
    { title: 'Categoria', width: 26, align: 'left' },
    { title: 'Resp. Solicitação', width: 20, align: 'left' },
    { title: 'Resp. Registro', width: 16, align: 'left' },
    { title: 'Valor', width: 15, align: 'right', numFmt: BRL },
    { title: 'Mês de Referência', width: 18, align: 'center' },
    ...(hasPending ? [{ title: 'Status', width: 13, align: 'center' }] : [])
  ], txs.map(t => [
    toDate(t.data), t.tipo, t.objetivo, t.categoria, t.respSol, t.respReg, t.valor, t.mes,
    ...(hasPending ? [t.status] : [])
  ]));

  // ---------- Aba 3: Auditoria ----------
  // O Excel não guarda fuso: grava a hora local do aparelho
  const toLocal = (iso) => {
    const d = new Date(iso || NaN);
    return isNaN(d) ? '' : new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  };
  listSheet(wa, [
    { title: 'Data e Hora', width: 19, align: 'center', numFmt: 'dd/mm/yyyy hh:mm' },
    { title: 'Ação', width: 27, align: 'left' },
    { title: 'Detalhes', width: 70, align: 'left', wrap: true },
    { title: 'Usuário', width: 24, align: 'left' },
    { title: 'Matrícula', width: 16, align: 'center' }
  ], auditLogs.map(l => [
    toLocal(l.createdAt), String(l.action || ''), String(l.details || ''),
    clean(l.userName, 'Não informado'), String(l.userEmail || '').split('@')[0]
  ]));

  return wb;
}
// </excel-builder>
