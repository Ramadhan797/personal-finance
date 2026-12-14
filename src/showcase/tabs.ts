export const tabs = [
  {
    route: 'index',
    href: '/',
    title: 'Ringkasan',
    icon: 'home',
    sf: 'house',
    selectedSF: 'house.fill',
  },
  {
    route: 'controls',
    href: '/controls',
    title: 'Kontrol',
    icon: 'insight',
    sf: 'slider.horizontal.3',
    selectedSF: 'slider.horizontal.3',
  },
  {
    route: 'lists',
    href: '/lists',
    title: 'Daftar',
    icon: 'wallet',
    sf: 'list.bullet',
    selectedSF: 'list.bullet',
  },
  {
    route: 'form',
    href: '/form',
    title: 'Formulir',
    icon: 'bill',
    sf: 'doc.text',
    selectedSF: 'doc.text.fill',
  },
] as const;
