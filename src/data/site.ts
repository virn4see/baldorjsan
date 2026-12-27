export const site = {
  name: 'Балдорж сан',
  nameEn: 'Baldorj Foundation',
  description:
    'Монголын чөлөөт хэвлэл, мэргэжлийн сэтгүүл зүйг дэмжих зорилготой Балдорж сангийн албан ёсны цахим хуудас.',
  email: 'baldorj.san@gmail.com',
  phone: '99059710',
  phoneDisplay: '9905 9710',
  facebook: 'https://www.facebook.com/profile.php?id=100063468726642',
  address:
    'Улаанбаатар хот, Сүхбаатар дүүрэг, VIII хороо, Сүхбаатарын талбай 14, Улаанбаатар зочид буудал, 432 тоот',
  founded: 2008,
  mission:
    'Балдорж сангийн гол зорилго нь Монгол нутгийн хөрсөнд соёолон буй чөлөөт хэвлэлийн нахиаг арчлан хамгаалах, нийгэмд шударга ёсыг бэхжүүлэх ариун үйлсийг тууштай дэмжихэд оршино.',
  quote:
    'Сэтгүүлчийн ажил арилжаа наймаанаас илүү үнэтэй, улс төрөөс илүү хүчтэй, бусдыг уриалан дуудах агуу урлаг билээ.',
};

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

export const nav: NavItem[] = [
  {
    label: 'Бидний тухай',
    href: '/bidnii-tukhai',
    children: [
      { label: 'Сангийн зорилго', href: '/bidnii-tukhai#zorilgo' },
      { label: 'Ц.Балдорж гэж хэн бэ?', href: '/bidnii-tukhai#baldorj' },
      { label: 'Бид хэрхэн ажилладаг вэ?', href: '/bidnii-tukhai#ajillagaa' },
      { label: 'Удирдлагын баг', href: '/bidnii-tukhai#udirdlaga' },
      { label: 'Санхүүжилт', href: '/bidnii-tukhai#sankhuujilt' },
      { label: 'Сангийн дүрэм', href: '/bidnii-tukhai#durem' },
    ],
  },
  {
    label: 'Балдорж шагнал',
    href: '/shagnal',
    children: [
      { label: 'Балдорж шагналтнууд', href: '/shagnal#shagnaltnuud' },
      { label: 'Шилдгүүд', href: '/shagnal#shildguud' },
      { label: 'Бүтээлүүд', href: '/medee?angilal=shagnaltan' },
    ],
  },
  { label: 'Тэтгэлэг болон мэдээлэл', href: '/tetgeleg' },
  { label: 'Видео', href: '/video' },
  {
    label: 'Өв',
    href: '/ov',
    children: [
      { label: 'Ц.Балдорж агсны бүтээлүүд', href: '/ov#buteeluud' },
      { label: 'Гэрэл зургийн сан', href: '/ov#zurag' },
    ],
  },
];
