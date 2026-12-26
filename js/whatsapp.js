/* Sends both enquiry forms to WhatsApp. To change the number, edit the line below
   (country code first, digits only) and the wa.me and tel links in the HTML files. */
(() => {
  const NUMBER = '918489970504';

  // "Ask about this" links arrive as contact.html?service=...
  const wanted = new URLSearchParams(location.search).get('service');
  if (wanted) document.querySelectorAll('select[name=service]').forEach(s => { s.value = wanted; });

  document.querySelectorAll('form[data-wa]').forEach(form => {
    const status = document.createElement('p');
    status.className = 'wa-note';
    status.setAttribute('role', 'status');
    form.append(status);

    form.addEventListener('submit', event => {
      event.preventDefault();
      const value = name => (form.elements[name]?.value || '').trim();
      const fail = (name, text) => { status.textContent = text; form.elements[name].focus(); };

      if (value('name').length < 2) return fail('name', 'Enter your name.');
      if (!/^[0-9+()\-\s]{7,20}$/.test(value('phone'))) return fail('phone', 'Enter a valid phone number.');
      if (value('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value('email'))) return fail('email', 'Check the email address or leave it empty.');
      if (value('message').length < 5) return fail('message', 'Tell us a little more in your message.');

      const lines = [
        '*New enquiry from the website*',
        '',
        'Name: ' + value('name'),
        'Phone: ' + value('phone'),
        value('email') && 'Email: ' + value('email'),
        value('service') && 'Service: ' + value('service'),
        '',
        'Message:',
        value('message')
      ].filter(line => line !== '' && line !== false).join('\n');

      const url = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(lines);
      const tab = window.open(url, '_blank');
      if (tab) tab.opener = null; else location.href = url;
      status.textContent = 'WhatsApp is opening. Press Send there to deliver your message.';
    });
  });
})();
