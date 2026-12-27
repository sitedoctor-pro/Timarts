// Resolve project-root paths safely (blocks javascript:/vbscript:/data:text/html URLs).
window.sitePath = function(path) {
  const root = document.documentElement.dataset.root || './';
  const s = String(path || '').trim();
  if (!s) return root;
  if (/^(?:javascript|vbscript|file):/i.test(s)) return root;
  if (/^https?:\/\//i.test(s) || s.startsWith('mailto:') || s.startsWith('tel:') || s.startsWith('#')) return s;
  if (s === '/') return root + 'index.html';
  if (s.startsWith('/')) return root + s.slice(1);
  return s;
};

window.SITE_CONFIG = {
  brand: 'timarts',
  artist: 'Mbarek Timari',
  siteUrl: 'https://timarts.com',
  statement: {
    fr: 'Peintures originales sur toile de Mbarek Timari, peintre marocain né à El Jadida.',
    ar: 'لوحات أصلية على القماش للفنان التشكيلي المغربي مبارك تيماري، المولود بالجديدة.',
    en: 'Original paintings on canvas by Moroccan painter Mbarek Timari, born in El Jadida.'
  },
  phone: '+212 645 065 224',
  whatsapp: '212645065224',
  email: '',
  instagram: 'https://www.instagram.com/mbarektimari/',
  facebook: '',
  tiktok: '',
  pinterest: '',
  city: { fr: 'El Jadida, Maroc', ar: 'الجديدة، المغرب', en: 'El Jadida, Morocco' },
  deliveryFee: 35,
  freeDeliveryThreshold: 799,
  currency: 'MAD',
  businessHours: { fr: 'Lun-Sam · 09:00-19:00', ar: 'الإثنين-السبت · 09:00-19:00', en: 'Mon-Sat · 09:00-19:00' },
  orderConfirmation: {
    fr: 'Merci, votre commande a bien été enregistrée.',
    ar: 'شكراً، تم تسجيل طلبك بنجاح.',
    en: 'Thank you, your order has been recorded.'
  },
  cities: [
    'Casablanca', 'Rabat', 'Salé', 'El Jadida', 'Essaouira', 'Marrakech',
    'Fès', 'Tanger', 'Agadir', 'Meknès', 'Kénitra', 'Tétouan',
    'Oujda', 'Mohammedia', 'Béni Mellal', 'Safi', 'Nador',
    'Khouribga', 'Settat', 'Ifrane'
  ],
  citiesAr: {
    Casablanca: 'الدار البيضاء',
    Rabat: 'الرباط',
    'Salé': 'سلا',
    'El Jadida': 'الجديدة',
    Essaouira: 'الصويرة',
    Marrakech: 'مراكش',
    'Fès': 'فاس',
    Tanger: 'طنجة',
    Agadir: 'أكادير',
    'Meknès': 'مكناس',
    'Kénitra': 'القنيطرة',
    'Tétouan': 'تطوان',
    Oujda: 'وجدة',
    Mohammedia: 'المحمدية',
    'Béni Mellal': 'بني ملال',
    Safi: 'آسفي',
    Nador: 'الناظور',
    Khouribga: 'خريبكة',
    Settat: 'سطات',
    Ifrane: 'إفران'
  },
  demo: false
};
