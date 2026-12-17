(function(){
  var WA = '917416763565';
  function $(id){ return document.getElementById(id); }
  function inr(n){ return '\u20b9' + Math.round(n).toLocaleString('en-IN'); }
  function short(n){
    n = Math.round(n);
    if(n >= 1e7) return '\u20b9' + (n/1e7).toFixed(2).replace(/\.?0+$/,'') + ' Cr';
    if(n >= 1e5) return '\u20b9' + (n/1e5).toFixed(2).replace(/\.?0+$/,'') + ' Lakh';
    return inr(n);
  }
  function waLink(text){ return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }
  var used = {};
  function track(name){
    if(used[name]) return; used[name] = true;
    try{ if(typeof gtag === 'function') gtag('event', 'calculator_use', { calculator: name }); }catch(e){}
  }
  function read(id){
    var el = $(id), min = parseFloat(el.min), max = parseFloat(el.max);
    var v = parseFloat(el.value);
    if(isNaN(v)) v = isNaN(min) ? 0 : min;
    if(!isNaN(min) && v < min) v = min;
    if(!isNaN(max) && v > max) v = max;
    return v;
  }
  function bind(id, run, name){
    var num = $(id), rng = $(id + 'Range');
    if(rng){
      rng.addEventListener('input', function(){ num.value = rng.value; track(name); run(); });
    }
    num.addEventListener('input', function(){ var v = parseFloat(num.value); if(rng && !isNaN(v)) rng.value = v; track(name); run(); });
    num.addEventListener('blur', function(){ num.value = read(id); if(rng) rng.value = num.value; run(); });
  }
  function setBar(aId, bId, a, b){
    var t = a + b; if(t <= 0) t = 1;
    $(aId).style.width = (a / t * 100).toFixed(1) + '%';
    $(bId).style.width = (b / t * 100).toFixed(1) + '%';
  }

  // ---------- SIP ----------
  function sipFV(P, ratePct, months){
    // yearly return -> equivalent monthly rate; each instalment is invested at the start of the month
    var i = Math.pow(1 + ratePct / 100, 1 / 12) - 1;
    if(i === 0) return P * months;
    return P * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
  }
  function runSIP(){
    var P = read('sipAmt'), r = read('sipRate'), y = read('sipYears'), n = y * 12;
    var inv = P * n, fv = sipFV(P, r, n), gain = fv - inv;
    $('sipTotal').textContent = short(fv);
    $('sipTotalFull').textContent = inr(fv);
    $('sipInvested').textContent = inr(inv);
    $('sipReturns').textContent = inr(gain);
    setBar('sipBarA', 'sipBarB', inv, gain);
    var rows = '';
    for(var k = 1; k <= y; k++){
      var invK = P * k * 12;
      rows += '<tr><td>' + k + '</td><td>' + inr(invK) + '</td><td>' + inr(sipFV(P, r, k * 12)) + '</td></tr>';
    }
    $('sipRows').innerHTML = rows;
    $('sipWA').href = waLink('Hi, I used the SIP calculator on your website. A monthly SIP of ' + inr(P) + ' for ' + y + ' years at an assumed ' + r + '% (illustrative) gives about ' + short(fv) + '. Please suggest suitable funds and help me start.');
  }

  // ---------- EMI ----------
  function emiOf(P, ratePct, months){
    var r = ratePct / 1200;
    if(r === 0) return P / months;
    var f = Math.pow(1 + r, months);
    return P * r * f / (f - 1);
  }
  function runEMI(){
    var P = read('emiAmt'), rate = read('emiRate'), m = read('emiMonths');
    var emi = emiOf(P, rate, m), total = emi * m, interest = total - P;
    $('emiMonthly').textContent = inr(emi);
    $('emiPrincipal').textContent = inr(P);
    $('emiInterest').textContent = inr(interest);
    $('emiTotal').textContent = inr(total);
    $('emiTenureText').textContent = (m / 12 % 1 === 0 ? (m / 12) + ' years' : (m / 12).toFixed(1) + ' years') + ' (' + m + ' months)';
    setBar('emiBarA', 'emiBarB', P, interest);
    var r = rate / 1200, bal = P, rows = '', pY = 0, iY = 0;
    for(var k = 1; k <= m; k++){
      var intr = bal * r, prin = emi - intr; bal -= prin; pY += prin; iY += intr;
      if(k % 12 === 0 || k === m){
        rows += '<tr><td>' + Math.ceil(k / 12) + '</td><td>' + inr(pY) + '</td><td>' + inr(iY) + '</td><td>' + inr(Math.max(bal, 0)) + '</td></tr>';
        pY = 0; iY = 0;
      }
    }
    $('emiRows').innerHTML = rows;
    $('emiWA').href = waLink('Hi, I checked the EMI calculator on your website: a loan of ' + inr(P) + ' at ' + rate + '% for ' + m + ' months gives an EMI of about ' + inr(emi) + '. Please help me find a suitable loan.');
  }

  // ---------- Life cover (needs-based) ----------
  function runCover(){
    var age = read('covAge'), exp = read('covExpense'), sav = read('covSavings'), loans = read('covLoans'),
        goals = read('covGoals'), have = read('covExisting'),
        g = read('covInfl') / 100, d = read('covReturn') / 100, ret = read('covRetire');
    var years = Math.max(ret - age, 0), E = exp * 12, pv = 0;
    for(var t = 0; t < years; t++){ pv += E * Math.pow(1 + g, t) / Math.pow(1 + d, t); }
    var need = pv + loans + goals, avail = sav + have, extra = Math.max(need - avail, 0);
    $('covExtra').textContent = extra > 0 ? short(extra) : '\u20b90';
    $('covExtraFull').textContent = extra > 0 ? inr(extra) : 'You appear adequately covered on these numbers';
    $('covYears').textContent = years + ' years (till age ' + ret + ')';
    $('covExpPV').textContent = inr(pv);
    $('covLoansOut').textContent = inr(loans + goals);
    $('covNeed').textContent = inr(need);
    $('covAvail').textContent = inr(avail);
    $('covWA').href = waLink('Hi, the life cover calculator on your website shows an additional cover need of about ' + (extra > 0 ? short(extra) : 'nil') + ' (age ' + age + ', monthly expenses ' + inr(exp) + '). Please suggest suitable term plans.');
  }

  bind('sipAmt', runSIP, 'sip'); bind('sipRate', runSIP, 'sip'); bind('sipYears', runSIP, 'sip');
  bind('emiAmt', runEMI, 'emi'); bind('emiRate', runEMI, 'emi'); bind('emiMonths', runEMI, 'emi');
  ['covAge','covExpense','covSavings','covLoans','covGoals','covExisting','covInfl','covReturn','covRetire'].forEach(function(id){ bind(id, runCover, 'life_cover'); });
  runSIP(); runEMI(); runCover();
})();
