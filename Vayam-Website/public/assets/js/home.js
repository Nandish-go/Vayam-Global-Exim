'use strict';

function setupEnquiry() {
  const product = document.getElementById('product');

  document.querySelectorAll('[data-product]').forEach(link => {
    link.addEventListener('click', () => {
      product.value = link.dataset.product || '';
    });
  });

  const form = document.getElementById('enquiry-form');
  // Keep the form destinations identical to the visible contact links.
  const whatsapp = document.getElementById('contact-whatsapp').href;
  const email = document.getElementById('contact-email').href;

  function createEnquiryReference(){
    const now = new Date();
    const pad = value => String(value).padStart(2,'0');
    const date = `${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}${pad(now.getMinutes())}`;
    const suffix = Math.floor(100 + Math.random() * 900);
    return `VGE-WEB-${date}-${time}-${suffix}`;
  }

  const enquiryReference = createEnquiryReference();

  function messageText(){
    const get = id => document.getElementById(id).value.trim();

    return `*VAYAM GLOBAL EXIM*
*New Website Sourcing Enquiry*

Hello Vayam Global Exim team,

My name is ${get('name')}${get('company') ? ` from ${get('company')}` : ''}. I would like to discuss a sourcing enquiry for *${get('product')}*. Please find my requirements below.

*Reference:* ${enquiryReference}

*REQUIREMENT*
*Product / category:* ${get('product')}
*Specification / grade:* ${get('specification') || 'Not specified'}
*Quantity:* ${get('quantity') || 'Not specified'}
*Destination:* ${get('destination') || 'Not specified'}
*Packaging:* ${get('packaging') || 'Not specified'}
*Additional requirements:* ${get('message') || 'None provided'}

*BUYER DETAILS*
*Name:* ${get('name')}
*Company:* ${get('company') || 'Not specified'}
*Business email:* ${get('email')}

Thank you. I look forward to discussing this requirement with you.

*Source:* vayam-global.com`;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if(!form.reportValidity()) return;

    window.open(
      whatsapp + '?text=' + encodeURIComponent(messageText()),
      '_blank',
      'noopener'
    );
  });

  document.getElementById('email-enquiry').addEventListener('click', () => {
    if(!form.reportValidity()) return;

    location.href =
      email + '?subject=' +
      encodeURIComponent(`[${enquiryReference}] Sourcing enquiry - ${product.value.trim()}`) +
      '&body=' +
      encodeURIComponent(messageText());
  });
}

function setupNavigation() {
  const mobileMenu = document.querySelector('.mobile-menu');

  document.querySelectorAll('.mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.removeAttribute('open');
    });
  });

  document.addEventListener('keydown', event => {
    if(event.key === 'Escape' && mobileMenu.hasAttribute('open')){
      mobileMenu.removeAttribute('open');
      mobileMenu.querySelector('summary').focus();
    }
  });

  document.addEventListener('click', event => {
    if(
      mobileMenu.hasAttribute('open') &&
      !mobileMenu.contains(event.target)
    ){
      mobileMenu.removeAttribute('open');
    }
  });
}

function setupTouchFeedback() {
  const touchTargets = document.querySelectorAll(
    '.card, .quality-grid > div, .step, .reg, .about-row, .snapshot-grid > div'
  );

  touchTargets.forEach(target => {
    target.addEventListener('pointerdown', event => {
      if(event.pointerType !== 'touch') return;
      target.classList.add('touch-active');
      window.setTimeout(() => target.classList.remove('touch-active'), 260);
    });
  });
}

setupEnquiry();
setupNavigation();
setupTouchFeedback();
