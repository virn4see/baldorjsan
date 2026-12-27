/** Charity and grant work, from the "Baldorj san Tuslamj beleg" photo folder. */
import type { EventData } from '@/lib/content-types';

const aid = [
  {
    year: 2009,
    title: '“Хонхорын хөвгүүд” сургуулиа “эргэв”',
    text: 'Хонхорын сургуулийн өргөтгөлийг нээх ажилд сан дэмжлэг үзүүлэв.',
    image: 'aid-2009-honhor',
  },
  {
    year: 2011,
    title: 'Хүүхдүүдэд бэлэг',
    text: 'Сургуулийн хүүхдүүдэд шинэ жилийн бэлэг гардуулав.',
    image: 'aid-2011-gifts',
  },
  {
    year: 2011,
    title: 'Сэтгүүлчийн сургалтын төлбөр',
    text: 'Сэтгүүлч мэргэжлээр суралцаж буй оюутны сургалтын төлбөрийг Балдорж сан даав.',
    image: 'aid-2011-tuition',
  },
  {
    year: 2013,
    title: 'Номын хандив',
    text: 'Сургууль, номын санд ном хандивлав.',
    image: 'aid-2013-books',
  },
  {
    year: 2014,
    title: '88-р сургуульд телевизийн студи',
    text: 'Балдорж сангаас 88-р сургуульд хүүхдийн телевизийн студи нээж өглөө.',
    image: 'aid-2014-studio',
  },
  {
    year: 2018,
    title: 'Өгтаалцайдам сумын сургууль',
    text: 'Төв аймгийн Өгтаалцайдам сумын сургуульд дэмжлэг үзүүлэв.',
    image: 'aid-2018-school',
  },
  {
    year: 2020,
    title: '1000 хүүхдэд дулаан дээл',
    text: 'Мянган хүүхдэд өвлийн дулаан дээл хүргэв.',
    image: 'aid-2020-deel',
  },
];

const ON_HOME = new Set(['aid-2020-deel', 'aid-2018-school', 'aid-2014-studio', 'aid-2011-tuition']);

export const eventSeed: EventData[] = aid.map((x) => ({ ...x, home: ON_HOME.has(x.image) }));
