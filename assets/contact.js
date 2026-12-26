'use strict';
const waGlyph="<svg viewBox=\"0 0 16 16\" aria-hidden=\"true\">\n      <path fill=\"currentColor\" d=\"M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.366 0 7.925-3.558 7.929-7.93a7.898 7.898 0 0 0-2.326-5.607ZM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.25a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.558 6.558 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592Zm3.615-4.934c-.198-.099-1.171-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.198-.513.646-.627.775-.116.133-.232.149-.43.05-.198-.1-.836-.308-1.592-.984-.59-.525-.986-1.173-1.102-1.371-.116-.198-.013-.305.087-.404.089-.088.198-.232.297-.348.1-.116.133-.198.198-.33.066-.133.033-.249-.016-.348-.05-.1-.445-1.074-.61-1.47-.16-.389-.323-.336-.445-.342-.116-.007-.248-.007-.38-.007a.729.729 0 0 0-.529.248c-.182.198-.693.678-.693 1.654 0 .977.71 1.92.81 2.053.098.132 1.397 2.132 3.383 2.992.472.205.84.327 1.127.418.474.151.905.13 1.246.079.38-.057 1.171-.48 1.337-.943.165-.463.165-.86.116-.943-.05-.082-.182-.132-.38-.232Z\"/>\n    </svg>";
const originalMessage="Hello Vayam Global Exim, I would like to discuss a sourcing enquiry.";
const whatsLink=message=>'https://wa.me/'+B.whatsapp+'?text='+encodeURIComponent(message);
const whatsButton=(message,label,extra='')=>'<a class="whats '+extra+'" target="_blank" rel="noopener noreferrer" href="'+whatsLink(message)+'" aria-label="'+label+'">'+waGlyph+'<span>'+label+'</span></a>';
const floating=whatsButton(originalMessage,'Enquire on WhatsApp','wa');

// Enquiry text stays in memory until the buyer chooses WhatsApp.
function handoffButton(label,cls){
 return '<button type="button" class="whats '+cls+'">'+waGlyph+'<span>'+label+'</span></button>';
}
function openWhatsApp(message){
 window.open(whatsLink(message),'_blank','noopener,noreferrer');
}
