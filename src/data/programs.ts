/** The foundation's three programmes, in the order the home page shows them, and their choice in the submission form. */
export const programs = [
  { key: 'shagnal', title: 'Балдорж шагнал', register: 'Шагналд бүртгүүлэх', formType: 'Балдорж шагналд бүтээл илгээх', pending: 'Шагналын дүнг оруулна.' },
  { key: 'shuumj', title: 'Сэтгүүл зүйн шүүмж', register: 'Шүүмж бүртгүүлэх', formType: 'Сэтгүүл зүйн шүүмж илгээх', pending: 'Он оны шүүмжүүдийг сангаас авч оруулна.' },
  { key: 'esee', title: 'Эсээ', register: 'Эсээ бүртгүүлэх', formType: 'Эсээ илгээх', pending: 'Он оны эсээг сангаас авч оруулна.' },
] as const;

export const formTypes = [...programs.map((p) => p.formType), 'Тэтгэлгийн тухай асуулт', 'Хандив, хамтын ажиллагаа', 'Бусад'];

/** The link that opens the submission form with this programme already chosen. */
export const registerHref = (key: string) => `/holboo-barih?torol=${key}#ilgeekh`;
