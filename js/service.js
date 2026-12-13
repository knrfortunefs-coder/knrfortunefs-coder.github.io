(function(){
  function trackEvent(name, params){ try{ if(typeof gtag === 'function') gtag('event', name, params || {}); }catch(e){} }
  var y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear();

  // track calls, WhatsApp, partner and Red Sandal links (no personal data)
  document.addEventListener('click', function(e){
    var a = e.target.closest ? e.target.closest('a') : null; if(!a) return;
    var h = a.getAttribute('href') || '';
    if(h.indexOf('tel:') === 0) trackEvent('call_click', { link_url: h });
    else if(h.indexOf('wa.me/?text') > -1) trackEvent('share_click', { source: 'service_page' });
    else if(h.indexOf('wa.me/') > -1) trackEvent('whatsapp_click', { source: 'service_page' });
    else if(h.indexOf('whatsapp.com/channel') > -1) trackEvent('channel_click', { platform: 'whatsapp' });
    else if(h.indexOf('t.me/') > -1) trackEvent('channel_click', { platform: 'telegram' });
    else if(h.indexOf('Redsandalfarmlands') > -1) trackEvent('redsandal_click', { link_url: h });
    else if(/njw\.bz|tinyurl\.com|careinsurance\.com/.test(h)) trackEvent('partner_link_click', { link_url: h });
  });

  // enquiry form -> email via FormSubmit (same inbox as the main site)
  var form = document.getElementById('leadForm');
  if(!form) return;
  var st = document.getElementById('leadStatus');
  var btn = form.querySelector('button[type="submit"]');
  var service = form.getAttribute('data-service') || 'Enquiry';
  function say(msg, ok){ st.style.display = 'block'; st.style.color = ok ? '#1a7f37' : '#d9534f'; st.textContent = msg; }
  form.addEventListener('submit', async function(e){
    e.preventDefault();
    var name = document.getElementById('lname').value.trim();
    var phone = document.getElementById('lphone').value.replace(/[\s-]/g,'');
    var msg = document.getElementById('lmsg').value.trim();
    if(!name){ say('Please enter your name. \u00b7 \u0c26\u0c2f\u0c1a\u0c47\u0c38\u0c3f \u0c2e\u0c40 \u0c2a\u0c47\u0c30\u0c41 \u0c07\u0c35\u0c4d\u0c35\u0c02\u0c21\u0c3f.', false); return; }
    if(!/^[0-9]{10}$/.test(phone)){ say('Please enter a valid 10-digit mobile number. \u00b7 \u0c38\u0c30\u0c48\u0c28 10 \u0c05\u0c02\u0c15\u0c46\u0c32 \u0c2e\u0c4a\u0c2c\u0c48\u0c32\u0c4d \u0c28\u0c02\u0c2c\u0c30\u0c4d \u0c07\u0c35\u0c4d\u0c35\u0c02\u0c21\u0c3f.', false); return; }
    var label = btn.textContent; btn.textContent = 'Sending...'; btn.disabled = true;
    try{
      var res = await fetch('https://formsubmit.co/ajax/knrfortunefs@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ _subject: 'New Enquiry (' + service + ' page) - KNR Fortune Website', _template: 'table', _honey: '', Name: name, Phone: phone, Product: service, Message: msg || '-' })
      });
      if(!res.ok) throw new Error('send failed');
      trackEvent('generate_lead', { form_name: 'service_page', product: service });
      say('\u2713 Thank you! We will contact you shortly. \u00b7 \u0c27\u0c28\u0c4d\u0c2f\u0c35\u0c3e\u0c26\u0c3e\u0c32\u0c41! \u0c2e\u0c47\u0c2e\u0c41 \u0c35\u0c46\u0c02\u0c1f\u0c28\u0c47 \u0c38\u0c02\u0c2a\u0c4d\u0c30\u0c26\u0c3f\u0c38\u0c4d\u0c24\u0c3e\u0c2e\u0c41.', true);
      form.reset();
    }catch(err){
      say('Something went wrong. Please WhatsApp or call us. \u00b7 \u0c26\u0c2f\u0c1a\u0c47\u0c38\u0c3f WhatsApp \u0c32\u0c47\u0c26\u0c3e \u0c15\u0c3e\u0c32\u0c4d \u0c1a\u0c47\u0c2f\u0c02\u0c21\u0c3f.', false);
    }finally{ btn.textContent = label; btn.disabled = false; }
  });
})();
