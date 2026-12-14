// Aster Home Care Services: mobile menu and contact form

// Mobile menu
{
  const button = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  const setOpen = (open) => {
    nav.classList.toggle('show', open);
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Close' : 'Menu';
  };
  button.addEventListener('click', () => setOpen(!nav.classList.contains('show')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('show')) { setOpen(false); button.focus(); }
  });
}

// Contact form
// To have messages delivered straight to the inbox, put the address of a form
// service (Formspree, Basin, etc.) in data-endpoint on the <form> in contact.html.
// While it is empty, the form opens the visitor's own email app with the message filled in.
{
  const form = document.querySelector('#care-form');
  if (form) {
    const status = document.querySelector('#form-status');
    const field = (name) => form.elements[name];
    const say = (text, bad = false) => { status.textContent = text; status.classList.toggle('bad', bad); };

    form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      const value = (name) => field(name).value.trim();
      const fail = (name, text) => { field(name).setAttribute('aria-invalid', 'true'); field(name).focus(); say(text, true); };

      if (!value('name')) return fail('name', 'Please enter your name.');
      if (!value('phone') && !value('email')) return fail('phone', 'Please enter a phone number or an email address so we can reach you.');
      if (value('email') && !field('email').checkValidity()) return fail('email', 'Please check the email address. It should look like name@example.com.');

      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        const send = form.querySelector('button');
        send.disabled = true;
        say('Sending your message…');
        try {
          const reply = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
          if (!reply.ok) throw new Error(reply.status);
          form.reset();
          say('Thank you. Your message has been sent to Aster Home Care Services.');
        } catch {
          say('Your message could not be sent. Please call 780-952-1020 or email info@asterhomecare.ca.', true);
        }
        send.disabled = false;
        return;
      }

      const lines = [
        `Name: ${value('name')}`,
        `Phone: ${value('phone') || 'not given'}`,
        `Email: ${value('email') || 'not given'}`,
        `About: ${value('service')}`,
        '',
        value('message'),
      ];
      const subject = `Website enquiry: ${value('service')}`;
      location.href = `mailto:info@asterhomecare.ca?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
      say('Your email app should now be open with your message ready to send. If nothing opened, call 780-952-1020 or write to info@asterhomecare.ca.');
    });
  }
}
