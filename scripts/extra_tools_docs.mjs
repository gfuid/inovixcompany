// Document tools for build_extra_tools.mjs: rent receipt and salary slip generators.
// Exported as a function so they can reuse the shared share-link JS, number-to-words JS and paper CSS.
export function docTools({ SHARE_JS, WORDS_JS, PAPER_CSS }) {
  const rent = {
    slug: 'rent-receipt-generator', name: 'Rent Receipt Generator', emoji: '🏠', category: 'FinanceApplication',
    title: 'Rent Receipt Generator for HRA – Free Monthly Rent Receipts PDF | Inovix',
    ogTitle: 'Free Rent Receipt Generator (HRA) – PDF in 1 minute',
    desc: 'Make monthly rent receipts for HRA in one go: tenant, landlord, PAN, address, rent and months. Amount in words, revenue-stamp box, A4 PDF. Free, no signup.',
    h1: 'Rent Receipt Generator for HRA (Free PDF)',
    lead: 'Enter the rent details once and get a receipt for every month in one PDF, several receipts per A4 page. Useful for HRA claims with your employer. You can also send it to your landlord on WhatsApp to sign.',
    css: PAPER_CSS + `
    .rr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
    .rr{border:1px dashed #9ca3af;border-radius:6px;padding:14px 16px;margin-bottom:12px;page-break-inside:avoid;break-inside:avoid}
    .rr-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline}
    .rr-sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:18px;gap:10px}
    .rr-stamp{width:70px;height:56px;border:1px dashed #9ca3af;display:grid;place-items:center;font-size:9px;color:#777;text-align:center}`,
    tool: `      <div class="rr-grid">
        <div class="tool-field"><label class="tool-label" for="rTenant">Tenant name (you)</label><input id="rTenant" class="tool-input" data-keep /></div>
        <div class="tool-field"><label class="tool-label" for="rLandlord">Landlord name</label><input id="rLandlord" class="tool-input" data-keep /></div>
        <div class="tool-field"><label class="tool-label" for="rPan">Landlord PAN (optional)</label><input id="rPan" class="tool-input" data-keep maxlength="10" style="text-transform:uppercase" /></div>
        <div class="tool-field"><label class="tool-label" for="rRent">Monthly rent (₹)</label><input id="rRent" type="number" min="0" class="tool-input" data-keep placeholder="e.g. 12000" /></div>
        <div class="tool-field" style="grid-column:1/-1"><label class="tool-label" for="rAddr">Rented property address</label><input id="rAddr" class="tool-input" data-keep /></div>
        <div class="tool-field"><label class="tool-label" for="rFrom">From month</label><input id="rFrom" type="month" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="rTo">To month</label><input id="rTo" type="month" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="rMode">Paid by</label>
          <select id="rMode" class="tool-select"><option>Bank transfer</option><option>UPI</option><option>Cheque</option><option>Cash</option></select></div>
        <div class="tool-field"><label class="tool-label" for="rDay">Paid on day of month</label><input id="rDay" type="number" min="1" max="28" value="5" class="tool-input" /></div>
      </div>
      <div class="x-row" style="margin-top:20px">
        <button type="button" id="rPdf" class="x-btn">⬇ Download PDF</button>
        <button type="button" id="rShare" class="x-btn ghost">🔗 Share with landlord</button>
      </div>
      <div class="x-note" id="rInfo"></div>
      <div id="xShareBox"></div>
      <div id="rDoc" class="x-paper" aria-label="Rent receipts preview"></div>`,
    js: `// RENT RECEIPT GENERATOR
${SHARE_JS}${WORDS_JS}
    const byId = id => document.getElementById(id);
    const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
    const store = { get(k) { try { return localStorage.getItem('rrx_' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('rrx_' + k, v); } catch (e) {} } };
    let viewingShared = false;
    const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    function months() {
      const f = byId('rFrom').value, t = byId('rTo').value;
      if (!f) return [];
      let [y, m] = f.split('-').map(Number); const [ty, tm] = (t || f).split('-').map(Number);
      const out = [];
      while ((y < ty || (y === ty && m <= tm)) && out.length < 24) { out.push([y, m]); m++; if (m > 12) { m = 1; y++; } }
      return out;
    }
    function render() {
      const s = id => escH(byId(id).value.trim());
      const rent = Math.round(parseFloat(byId('rRent').value) || 0);
      const list = months();
      const cash = byId('rMode').value === 'Cash';
      const day = Math.min(28, Math.max(1, parseInt(byId('rDay').value, 10) || 1));
      const info = [];
      if (list.length) info.push(list.length + ' receipt' + (list.length > 1 ? 's' : '') + ', total ' + inr(rent * list.length) + '.');
      if (rent * 12 > 100000 && !byId('rPan').value.trim()) info.push('Rent is over ₹1 lakh a year: employers usually ask for the landlord\\'s PAN.');
      if (cash && rent > 5000) info.push('Cash rent above ₹5,000: a revenue stamp is usually needed on each receipt.');
      byId('rInfo').textContent = info.join(' ');
      const now = new Date();
      byId('rDoc').innerHTML = (list.length ? list : [[now.getFullYear(), now.getMonth() + 1]]).map(([y, m], i) =>
        '<div class="rr"><div class="rr-top"><h2>RENT RECEIPT</h2><div class="muted">Receipt No. ' + (i + 1) + ' &nbsp;·&nbsp; Date: ' + String(day).padStart(2, '0') + '-' + String(m).padStart(2, '0') + '-' + y + '</div></div>' +
        '<p style="margin-top:10px;font-size:13px">Received with thanks from <b>' + (s('rTenant') || 'Tenant name') + '</b> a sum of <b>' + inr(rent) + '</b> (Rupees ' + words(rent) + ' Only) towards the rent of <b>' + (s('rAddr') || 'property address') + '</b> for the month of <b>' + MONTHS[m - 1] + ' ' + y + '</b>, paid by ' + escH(byId('rMode').value) + '.</p>' +
        '<div class="rr-sign"><div>Landlord: <b>' + (s('rLandlord') || 'Landlord name') + '</b>' + (s('rPan') ? '<br>PAN: ' + s('rPan').toUpperCase() : '') + '</div>' +
        (cash && rent > 5000 ? '<div class="rr-stamp">Revenue<br>stamp</div>' : '') +
        '<div style="text-align:center"><div style="border-top:1px solid #111;width:150px;margin-top:30px"></div><span class="muted">Landlord signature</span></div></div></div>'
      ).join('') + '<div class="foot">Made free with the Inovix rent receipt generator · inovix.co.in/tools/rent-receipt-generator</div>';
      let pc = byId('xPrint');
      if (!pc) { pc = document.createElement('div'); pc.id = 'xPrint'; pc.className = 'x-paper'; document.body.appendChild(pc); }
      pc.innerHTML = byId('rDoc').innerHTML;
      if (!viewingShared) document.querySelectorAll('[data-keep]').forEach(el => store.set(el.id, el.value));
    }
    document.querySelectorAll('[data-keep]').forEach(el => { const v = store.get(el.id); if (v) el.value = v; });
    (() => { const d = new Date(); const fy = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; byId('rFrom').value = fy + '-04'; byId('rTo').value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })();
    byId('liveWorkspace').addEventListener('input', render);
    byId('liveWorkspace').addEventListener('change', render);
    byId('rPdf').onclick = () => { render(); window.print(); };
    byId('rShare').onclick = () => { render(); XShare.share({ f: XShare.formState() }, 'Rent receipts for ' + (byId('rAddr').value.trim() || 'the house') + ' - please check and sign:'); };
    render();
    XShare.loadShared().then(s => { if (!s || !s.f) return; viewingShared = true; XShare.applyForm(s.f); render(); XShare.banner('rent receipt', '/tools/rent-receipt-generator'); setTimeout(() => byId('rDoc').scrollIntoView({ behavior: 'smooth' }), 300); });
`,
    article: `      <h2>How to make rent receipts for HRA</h2>
      <ol>
        <li>Enter your name (tenant), the landlord's name and the rented address.</li>
        <li>Enter the monthly rent and choose the months (for example April to March of the financial year).</li>
        <li>Add the landlord's PAN if your yearly rent is above ₹1 lakh.</li>
        <li>Download the PDF, print it and get each receipt signed by your landlord, or send the link to the landlord on WhatsApp.</li>
      </ol>
      <h2>What a rent receipt should have</h2>
      <p>Tenant and landlord names, the rented address, the rent amount in numbers and words, the month it is for, the payment mode and the landlord's signature. Employers commonly ask for the landlord's PAN when the yearly rent is above ₹1,00,000, and a revenue stamp on receipts for cash payments above ₹5,000. Requirements can change and differ by employer, so confirm with your HR or CA.</p>
      <p>Only make receipts for rent you have actually paid. False rent receipts can lead to tax penalties.</p>
      <p>Also useful: <a href="/tools/salary-slip-generator">salary slip generator</a> and <a href="/tools/gst-invoice-generator">GST invoice maker</a>.</p>`,
    faq: [
      ['Is this rent receipt generator free?', 'Yes. It is free with no signup. Everything runs in your browser and your details stay on your device.'],
      ['Do I need my landlord\'s PAN?', 'Employers usually ask for the landlord\'s PAN when the total rent for the year is more than ₹1,00,000. Below that it is generally optional.'],
      ['When is a revenue stamp needed?', 'For rent paid in cash above ₹5,000, a ₹1 revenue stamp signed by the landlord is commonly required. The tool adds a stamp box automatically for cash payments above ₹5,000.'],
      ['Can I make receipts for the whole year at once?', 'Yes. Choose the from and to months and the tool makes one receipt per month, several per A4 page, in a single PDF.'],
      ['How do I send it to my landlord?', 'Press "Share with landlord". You get a link you can send on WhatsApp; the landlord opens it, downloads the PDF and signs it. The details travel in the link and are not stored on our server.'],
    ],
    ctaTitle: 'Need a website or app for your business?',
    ctaText: 'Inovix builds fast websites, billing software and WhatsApp automation for small businesses. Websites from ₹4,999.',
    ctaWa: 'Hi Inovix, I used your free rent receipt generator and want to know about your services.',
  };

  const EARN_FIELDS = [['aBasic', 'Basic'], ['aHra', 'HRA'], ['aConv', 'Conveyance'], ['aSpecial', 'Special allowance'], ['aBonus', 'Bonus / incentive'], ['aOther', 'Other earnings']];
  const DED_FIELDS = [['dPf', 'Provident fund (PF)'], ['dEsi', 'ESI'], ['dPt', 'Professional tax'], ['dTds', 'Income tax (TDS)'], ['dAdv', 'Advance / loan'], ['dOther', 'Other deductions']];
  const fields = (list) => list.map(([id, l]) => `        <div class="tool-field"><label class="tool-label" for="${id}">${l}</label><input id="${id}" type="number" min="0" class="tool-input" /></div>`).join('\n');

  const salary = {
    slug: 'salary-slip-generator', name: 'Salary Slip Generator', emoji: '💼', category: 'FinanceApplication',
    title: 'Salary Slip Generator – Free Payslip Format with PDF (India) | Inovix',
    ogTitle: 'Free Salary Slip / Payslip Generator (PDF)',
    desc: 'Make a monthly salary slip for your employees: earnings, PF, ESI, professional tax, TDS, net pay in words and your logo. Download as PDF. Free, no signup.',
    h1: 'Salary Slip Generator (Free Payslip PDF)',
    lead: 'For small businesses, shops and startups: fill in the company, employee and salary details and download a clean payslip PDF. Company details are remembered on your device so the next slip takes seconds.',
    css: PAPER_CSS + `
    .ss-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
    .ss-sec{margin-top:20px}
    .ss-sec>h3{font-size:14px;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px}
    .x-paper img.logo{max-height:56px;max-width:150px;object-fit:contain}
    .x-paper .net{margin-top:12px;border:2px solid #111;border-radius:6px;padding:10px 12px;display:flex;justify-content:space-between;font-size:15px;font-weight:800}`,
    tool: `      <div class="ss-sec" style="margin-top:0"><h3>Company</h3><div class="ss-grid">
        <div class="tool-field"><label class="tool-label" for="cName">Company name</label><input id="cName" class="tool-input" data-keep /></div>
        <div class="tool-field"><label class="tool-label" for="cAddr">Company address</label><input id="cAddr" class="tool-input" data-keep /></div>
        <div class="tool-field"><label class="tool-label" for="cLogo">Logo (optional)</label><input id="cLogo" type="file" accept="image/*" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="pMonth">Pay month</label><input id="pMonth" type="month" class="tool-input" /></div>
      </div></div>
      <div class="ss-sec"><h3>Employee</h3><div class="ss-grid">
        <div class="tool-field"><label class="tool-label" for="eName">Employee name</label><input id="eName" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="eId">Employee ID</label><input id="eId" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="eDesig">Designation</label><input id="eDesig" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="eDoj">Date of joining</label><input id="eDoj" type="date" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="ePan">PAN (optional)</label><input id="ePan" class="tool-input" maxlength="10" style="text-transform:uppercase" /></div>
        <div class="tool-field"><label class="tool-label" for="eUan">UAN (optional)</label><input id="eUan" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="eBank">Bank A/c (last 4 digits)</label><input id="eBank" class="tool-input" maxlength="4" /></div>
        <div class="tool-field"><label class="tool-label" for="eDays">Paid days / total days</label><input id="eDays" class="tool-input" placeholder="e.g. 30 / 31" /></div>
      </div></div>
      <div class="ss-sec"><h3>Earnings (₹ this month)</h3><div class="ss-grid">
${fields(EARN_FIELDS)}
      </div></div>
      <div class="ss-sec"><h3>Deductions (₹ this month)</h3><div class="ss-grid">
${fields(DED_FIELDS)}
      </div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:10px;color:#cbd5e1;font-size:14px"><input type="checkbox" id="autoPf"> Fill PF as 12% of Basic</label></div>
      <div class="x-row" style="margin-top:20px">
        <button type="button" id="sPdf" class="x-btn">⬇ Download PDF</button>
        <button type="button" id="sShare" class="x-btn ghost">🔗 Share link</button>
        <button type="button" id="sNext" class="x-btn ghost">Next employee</button>
      </div>
      <div class="x-note">For employers issuing payslips to their own staff. Enter actual amounts; PF, ESI and tax rules depend on your setup, so check with your CA.</div>
      <div id="xShareBox"></div>
      <div id="sDoc" class="x-paper" aria-label="Salary slip preview"></div>`,
    js: `// SALARY SLIP GENERATOR
${SHARE_JS}${WORDS_JS}
    const byId = id => document.getElementById(id);
    const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const money = n => '₹' + (Math.round(n * 100) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const store = { get(k) { try { return localStorage.getItem('ssx_' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('ssx_' + k, v); } catch (e) {} } };
    const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const EARN = ${JSON.stringify(EARN_FIELDS.map(([id, l]) => [id, l === 'HRA' ? 'House rent allowance' : l]))};
    const DED = ${JSON.stringify(DED_FIELDS)};
    let logo = '', viewingShared = false;
    const num = id => parseFloat(byId(id).value) || 0;
    function render() {
      if (byId('autoPf').checked) byId('dPf').value = Math.round(num('aBasic') * 0.12) || '';
      const s = id => escH(byId(id).value.trim());
      const e = EARN.filter(([id]) => num(id)), d = DED.filter(([id]) => num(id));
      const gross = EARN.reduce((t, [id]) => t + num(id), 0), ded = DED.reduce((t, [id]) => t + num(id), 0), net = gross - ded;
      const pm = byId('pMonth').value; const [py, pmn] = pm ? pm.split('-').map(Number) : [0, 0];
      const rows = Math.max(e.length, d.length, 1);
      let body = '';
      for (let i = 0; i < rows; i++) body += '<tr><td>' + (e[i] ? e[i][1] : '') + '</td><td class="r">' + (e[i] ? money(num(e[i][0])) : '') + '</td><td>' + (d[i] ? d[i][1] : '') + '</td><td class="r">' + (d[i] ? money(num(d[i][0])) : '') + '</td></tr>';
      const info = [['Employee name', s('eName')], ['Employee ID', s('eId')], ['Designation', s('eDesig')], ['Date of joining', byId('eDoj').value ? byId('eDoj').value.split('-').reverse().join('-') : ''], ['PAN', s('ePan').toUpperCase()], ['UAN', s('eUan')], ['Bank A/c', s('eBank') ? 'XXXX' + s('eBank') : ''], ['Paid days', s('eDays')]].filter(x => x[1]);
      let infoRows = '';
      for (let i = 0; i < info.length; i += 2) infoRows += '<tr><td class="muted" style="width:20%">' + info[i][0] + '</td><td style="width:30%"><b>' + info[i][1] + '</b></td>' + (info[i + 1] ? '<td class="muted" style="width:20%">' + info[i + 1][0] + '</td><td style="width:30%"><b>' + info[i + 1][1] + '</b></td>' : '<td></td><td></td>') + '</tr>';
      byId('sDoc').innerHTML =
        '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><div>' + (logo ? '<img class="logo" src="' + logo + '" alt=""><br>' : '') + '<b style="font-size:16px">' + (s('cName') || 'Company name') + '</b><div class="muted">' + s('cAddr') + '</div></div>' +
        '<div style="text-align:right"><h2>PAYSLIP</h2><div class="muted">' + (pm ? MONTHS[pmn - 1] + ' ' + py : 'Pay month') + '</div></div></div>' +
        (infoRows ? '<table style="margin-top:14px"><tbody>' + infoRows + '</tbody></table>' : '') +
        '<table><thead><tr><th>Earnings</th><th class="r">Amount</th><th>Deductions</th><th class="r">Amount</th></tr></thead><tbody>' + body +
        '<tr><td><b>Gross earnings</b></td><td class="r"><b>' + money(gross) + '</b></td><td><b>Total deductions</b></td><td class="r"><b>' + money(ded) + '</b></td></tr></tbody></table>' +
        '<div class="net"><span>Net pay</span><span>' + money(net) + '</span></div>' +
        '<div style="margin-top:8px"><b>In words:</b> Rupees ' + words(Math.max(0, Math.round(net))) + ' Only</div>' +
        '<div style="margin-top:30px;display:flex;justify-content:space-between;gap:12px"><span class="muted">Employee signature</span><span class="muted">For ' + (s('cName') || 'Company name') + ' (Authorised signatory)</span></div>' +
        '<div class="foot">Made free with the Inovix salary slip generator · inovix.co.in/tools/salary-slip-generator</div>';
      let pc = byId('xPrint');
      if (!pc) { pc = document.createElement('div'); pc.id = 'xPrint'; pc.className = 'x-paper'; document.body.appendChild(pc); }
      pc.innerHTML = byId('sDoc').innerHTML;
      if (!viewingShared) document.querySelectorAll('[data-keep]').forEach(el => store.set(el.id, el.value));
    }
    document.querySelectorAll('[data-keep]').forEach(el => { const v = store.get(el.id); if (v) el.value = v; });
    logo = store.get('logo') || '';
    (() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); byId('pMonth').value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })();
    byId('cLogo').onchange = ev => {
      const f = ev.target.files[0]; if (!f) return;
      const img = new Image(); const rd = new FileReader();
      rd.onload = () => { img.onload = () => { const c = document.createElement('canvas'); const k = Math.min(1, 320 / img.width); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); logo = c.toDataURL('image/png'); store.set('logo', logo); render(); }; img.src = rd.result; };
      rd.readAsDataURL(f);
    };
    byId('liveWorkspace').addEventListener('input', render);
    byId('liveWorkspace').addEventListener('change', render);
    byId('sPdf').onclick = () => { render(); window.print(); };
    byId('sShare').onclick = () => { render(); XShare.share({ f: XShare.formState() }, 'Payslip for ' + (byId('eName').value.trim() || 'employee') + ':'); };
    byId('sNext').onclick = () => { ['eName', 'eId', 'eDesig', 'eDoj', 'ePan', 'eUan', 'eBank'].forEach(id => byId(id).value = ''); render(); byId('eName').focus(); };
    render();
    XShare.loadShared().then(s => { if (!s || !s.f) return; viewingShared = true; logo = ''; XShare.applyForm(s.f); render(); XShare.banner('salary slip', '/tools/salary-slip-generator'); setTimeout(() => byId('sDoc').scrollIntoView({ behavior: 'smooth' }), 300); });
`,
    article: `      <h2>How to make a salary slip</h2>
      <ol>
        <li>Enter your company name and address once (and a logo if you like). They are remembered on this device.</li>
        <li>Choose the pay month and fill the employee details.</li>
        <li>Enter this month's earnings and deductions. Tick "PF as 12% of Basic" if that is how you deduct PF.</li>
        <li>Download the PDF, or share a link with the employee on WhatsApp. Press "Next employee" for the next slip.</li>
      </ol>
      <h2>What a payslip usually shows</h2>
      <p>Company name and address, pay month, employee name, ID, designation and joining date, PAN and UAN where applicable, paid days, each earning (basic, HRA, allowances, bonus), each deduction (PF, ESI, professional tax, TDS, advances), gross pay, total deductions and net pay in numbers and words. PF, ESI and professional-tax rules depend on your company size, state and salary levels, so confirm them with your CA.</p>
      <p>Paying many employees every month? A simple payroll and attendance app saves time: see our <a href="/services">software services</a> or try the <a href="/tools/gst-invoice-generator">GST invoice maker</a>.</p>`,
    faq: [
      ['Is this salary slip generator free?', 'Yes, free with no signup. Everything runs in your browser and company details are saved only on your device.'],
      ['Who should use this payslip generator?', 'Employers, shop owners and small companies issuing payslips to their own staff. Only enter real salary figures: false salary slips can be fraud.'],
      ['How is PF calculated?', 'Commonly the employee share is 12% of basic pay (often on a capped wage for higher salaries). Tick the box to fill 12% of basic automatically, or type your own amount.'],
      ['Can I add my company logo?', 'Yes. Upload a logo once and it is remembered on this device for future slips.'],
      ['How do I send the payslip to an employee?', 'Download the PDF and send it, or press Share link to send a WhatsApp link. The details travel inside the link and are not stored on our server.'],
    ],
    ctaTitle: 'Want payroll, attendance and billing in one app?',
    ctaText: 'Inovix builds simple custom software for small businesses: payroll, attendance, billing and CRM. Custom software from ₹49,999.',
    ctaWa: 'Hi Inovix, I used your free salary slip generator and want to discuss payroll / HR software.',
  };

  const F = (id, label, attrs = '', span = false) => `        <div class="tool-field"${span ? ' style="grid-column:1/-1"' : ''}><label class="tool-label" for="${id}">${label}</label><input id="${id}" class="tool-input" ${attrs} /></div>`;

  const card = {
    slug: 'digital-visiting-card', name: 'Digital Visiting Card Maker', emoji: '📇', category: 'BusinessApplication',
    title: 'Free Digital Visiting Card Maker – Business Card Link for WhatsApp | Inovix',
    ogTitle: 'Make a free digital visiting card for your business',
    desc: 'Create a free digital visiting card with your own link: call, WhatsApp, Google Maps, save-contact, UPI pay and services. Share it on WhatsApp and print the QR code.',
    h1: 'Free Digital Visiting Card Maker',
    lead: 'Make a mobile visiting card with its own link, like <b>inovix.co.in/card/your-shop</b>. Customers can call, WhatsApp, get directions, save your number and pay by UPI in one tap. Share it on WhatsApp or print the QR code on your counter.',
    css: `
    .vc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
    .vc-sec{margin-top:20px}
    .vc-sec>h3{font-size:14px;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px}
    .vc-done{margin-top:22px;border:1px solid rgba(37,211,102,.4);background:rgba(37,211,102,.07);border-radius:18px;padding:20px}
    .vc-done h3{color:#fff;font-size:18px;margin-bottom:10px}
    .vc-done .tool-input{width:100%;margin-top:6px}
    .vc-qr{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:16px}
    .vc-qr img{background:#fff;border-radius:12px;padding:8px;width:150px;height:150px}
    .vc-warn{color:#fbbf24;font-size:13.5px;margin-top:8px}`,
    tool: `      <form id="vcForm" autocomplete="on">
      <div class="vc-sec" style="margin-top:0"><h3>Business</h3><div class="vc-grid">
${F('vcName', 'Business name *', 'required maxlength="80" placeholder="e.g. Sharma Sweets"')}
${F('vcTagline', 'What you do (one line)', 'maxlength="120" placeholder="e.g. Pure ghee sweets & namkeen since 1995"')}
${F('vcPerson', 'Your name (optional)', 'maxlength="60"')}
${F('vcRole', 'Your role (optional)', 'maxlength="60" placeholder="e.g. Owner"')}
        <div class="tool-field"><label class="tool-label" for="vcLogo">Logo / photo (optional)</label><input id="vcLogo" type="file" accept="image/*" class="tool-input" /></div>
        <div class="tool-field"><label class="tool-label" for="vcColor">Card colour</label><input id="vcColor" type="color" value="#0ea5e9" class="tool-input" style="height:48px;padding:6px" /></div>
      </div></div>
      <div class="vc-sec"><h3>Contact</h3><div class="vc-grid">
${F('vcPhone', 'Phone *', 'type="tel" maxlength="16" placeholder="e.g. 9876543210"')}
${F('vcWhatsapp', 'WhatsApp (if different)', 'type="tel" maxlength="16"')}
${F('vcEmail', 'Email (optional)', 'type="email" maxlength="100"')}
${F('vcUpi', 'UPI ID for payments (optional)', 'maxlength="60" placeholder="e.g. sharmasweets@okaxis"')}
${F('vcAddress', 'Address', 'maxlength="200"', true)}
${F('vcMaps', 'Google Maps link (optional)', 'maxlength="300" placeholder="Paste your Google Maps share link"', true)}
      </div></div>
      <div class="vc-sec"><h3>More (optional)</h3><div class="vc-grid">
${F('vcServices', 'Services / products (comma separated)', 'maxlength="600" placeholder="e.g. Sweets, Namkeen, Party orders, Gift boxes"', true)}
${F('vcHours', 'Timings', 'maxlength="120" placeholder="e.g. Mon–Sun 8am–10pm"')}
${F('vcWebsite', 'Website', 'maxlength="300"')}
${F('vcInstagram', 'Instagram link', 'maxlength="300"')}
${F('vcFacebook', 'Facebook link', 'maxlength="300"')}
${F('vcYoutube', 'YouTube link', 'maxlength="300"')}
${F('vcSlug', 'Your link name (optional)', 'maxlength="40" placeholder="e.g. sharma-sweets-panipat"')}
      </div></div>
      <input type="text" id="vcHp" name="company_website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true" />
      <div class="x-row" style="margin-top:20px">
        <button type="submit" id="vcBtn" class="x-btn">Create my card</button>
      </div>
      <div class="x-note">Your card is public: anyone with the link can see it. Only add details you want customers to see.</div>
      <div id="vcErr" class="x-err" aria-live="polite"></div>
      </form>
      <div id="vcOut"></div>`,
    js: `// DIGITAL VISITING CARD
    const byId = id => document.getElementById(id);
    const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const KEYS = { name: 'vcName', tagline: 'vcTagline', person: 'vcPerson', role: 'vcRole', phone: 'vcPhone', whatsapp: 'vcWhatsapp', email: 'vcEmail', upi: 'vcUpi', address: 'vcAddress', maps: 'vcMaps', services: 'vcServices', hours: 'vcHours', website: 'vcWebsite', instagram: 'vcInstagram', facebook: 'vcFacebook', youtube: 'vcYoutube', color: 'vcColor' };
    const mine = { get() { try { return JSON.parse(localStorage.getItem('vcx_mine') || '[]'); } catch (e) { return []; } }, add(c) { try { const l = this.get().filter(x => x.slug !== c.slug); l.unshift(c); localStorage.setItem('vcx_mine', JSON.stringify(l.slice(0, 10))); } catch (e) {} } };
    let logo = '', editing = null;
    function collect() { const d = {}; for (const [k, id] of Object.entries(KEYS)) d[k] = byId(id).value.trim(); d.logo = logo; return d; }
    function fill(d) { for (const [k, id] of Object.entries(KEYS)) if (d[k] != null) byId(id).value = d[k]; logo = d.logo || ''; }
    byId('vcLogo').onchange = ev => {
      const f = ev.target.files[0]; if (!f) return;
      const img = new Image(); const rd = new FileReader();
      rd.onload = () => { img.onload = () => { const c = document.createElement('canvas'); const s = 200, k = Math.min(1, s / Math.max(img.width, img.height)); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); logo = c.toDataURL('image/jpeg', 0.85); }; img.src = rd.result; };
      rd.readAsDataURL(f);
    };
    function done(slug, token) {
      const pub = location.origin + '/card/' + slug;
      const edit = location.origin + '/tools/digital-visiting-card?edit=' + slug + '#t=' + token;
      const name = byId('vcName').value.trim();
      const wa = 'https://wa.me/?text=' + encodeURIComponent(name + ' – save our contact & reach us in one tap: ' + pub);
      const qr = 'https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=8&data=' + encodeURIComponent(pub);
      byId('vcOut').innerHTML = '<div class="vc-done"><h3>' + (editing ? '✅ Card updated' : '🎉 Your card is live') + '</h3>' +
        '<div class="tool-label">Your card link (share this)</div><input class="tool-input" readonly value="' + escH(pub) + '" onclick="this.select()">' +
        '<div class="x-row" style="margin-top:10px"><a class="x-btn wa" target="_blank" rel="noopener" href="' + escH(wa) + '">Share on WhatsApp</a><a class="x-btn ghost" target="_blank" rel="noopener" href="' + escH(pub) + '">Open my card</a></div>' +
        '<div class="vc-qr"><img src="' + escH(qr) + '" alt="QR code for your card"><div style="color:#cbd5e1;font-size:14px;max-width:340px">Print this QR code on your counter, bill or shop board. Customers scan it to save your number and WhatsApp you. <a style="color:#38bdf8" href="' + escH(qr) + '" target="_blank" rel="noopener" download>Open QR image</a></div></div>' +
        '<div style="margin-top:16px" class="tool-label">Secret edit link (save it, do not share)</div><input class="tool-input" readonly value="' + escH(edit) + '" onclick="this.select()">' +
        '<div class="vc-warn">⚠️ Save this edit link (for example, send it to yourself on WhatsApp). Anyone with it can change your card, and we cannot recover it.</div></div>';
      byId('vcOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
      mine.add({ slug, token, name });
    }
    byId('vcForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      byId('vcErr').textContent = '';
      const btn = byId('vcBtn'); btn.disabled = true; btn.textContent = editing ? 'Saving…' : 'Creating…';
      try {
        const payload = editing ? { slug: editing.slug, token: editing.token, data: collect() } : { slug: byId('vcSlug').value.trim(), data: collect(), company_website: byId('vcHp').value };
        const r = await fetch('/api/card', { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const j = await r.json();
        if (j.error) { byId('vcErr').textContent = j.error; return; }
        done(editing ? editing.slug : j.slug, editing ? editing.token : j.token);
      } catch (err) { byId('vcErr').textContent = 'Could not save. Please check your internet and try again.'; }
      finally { btn.disabled = false; btn.textContent = editing ? 'Save changes' : 'Create my card'; }
    });
    (async () => {
      const slug = new URLSearchParams(location.search).get('edit');
      const t = (location.hash.match(/^#t=([A-Za-z0-9_-]+)$/) || [])[1];
      if (!slug || !t) return;
      try {
        const j = await (await fetch('/api/card?slug=' + encodeURIComponent(slug))).json();
        if (j.error) { byId('vcErr').textContent = j.error; return; }
        fill(j.data); editing = { slug, token: t };
        byId('vcSlug').closest('.tool-field').style.display = 'none';
        byId('vcBtn').textContent = 'Save changes';
        const n = document.createElement('div'); n.className = 'x-card'; n.style.marginBottom = '16px';
        n.innerHTML = '<h3>✏️ Editing your card</h3><div style="color:#cbd5e1;font-size:14px">Change anything below and press Save changes. <a style="color:#38bdf8" target="_blank" href="/card/' + escH(slug) + '">Open card</a></div>';
        byId('vcForm').prepend(n);
      } catch (e) {}
    })();
`,
    article: `      <h2>Why use a digital visiting card?</h2>
      <p>Paper cards get lost. A digital card is one link you can send on WhatsApp, put in your Instagram bio, print as a QR code on your counter or add to every bill. Customers tap to call, WhatsApp, get directions, save your number or pay by UPI, without typing anything.</p>
      <h2>How to make your card</h2>
      <ol>
        <li>Enter your business name, one line about what you do and your phone number.</li>
        <li>Add your address, Google Maps link, services, timings, UPI ID and social links if you want.</li>
        <li>Press <strong>Create my card</strong>. You get your card link, a QR code and a secret edit link.</li>
        <li>Share the card on WhatsApp and save the edit link safely to update the card later.</li>
      </ol>
      <h2>Ideas for using it</h2>
      <ul>
        <li>Send it to every new customer after the first call or order.</li>
        <li>Print the QR code on bills, packaging, the shop counter and your vehicle.</li>
        <li>Put the link in your WhatsApp Business profile, Instagram bio and Google Business Profile.</li>
      </ul>
      <p>Want a full website instead? <a href="/tools/website-cost-calculator">See what a website costs</a> or <a href="/tools/website-audit">check your current website</a>.</p>`,
    faq: [
      ['Is the digital visiting card really free?', 'Yes. Making, sharing and editing your card is free. The card shows a small "Free digital visiting card by Inovix" line at the bottom.'],
      ['Can I edit my card later?', 'Yes, with the secret edit link you get after creating the card. Save it safely: anyone with that link can change your card and we cannot recover a lost link.'],
      ['Who can see my card?', 'Anyone who has the link or scans the QR code. Only add details you want customers to see. Cards are not listed in Google search by default.'],
      ['Can customers pay me from the card?', "Yes. If you add your UPI ID, a Pay (UPI) button opens the customer's UPI app on their phone with your UPI ID filled in."],
      ['Can I get my own domain or a full website?', 'Yes. Inovix builds full business websites with your own domain from ₹4,999. Message us on WhatsApp.'],
    ],
    ctaTitle: 'Ready for a full website with your own domain?',
    ctaText: 'Inovix builds fast business websites with WhatsApp, Google Maps and local SEO. Plans from ₹4,999.',
    ctaWa: 'Hi Inovix, I made a free digital visiting card and want a full website for my business.',
  };

  return [rent, salary, card];
}
