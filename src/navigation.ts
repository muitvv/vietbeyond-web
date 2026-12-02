import { getLocalizedPermalink, type Locale } from '~/i18n';

// TODO (owner): write the exact legal name of the LLC here before publishing, e.g. 'Example Trading LLC'.
// While it is empty, the footer only shows the brand line.
const LLC_NAME = '';

export const CONTACT_EMAIL = 'hello@vietbeyond.com';

const navigationCopy = {
  en: {
    story: 'Story',
    direction: 'Direction',
    crafts: 'Crafts',
    makers: 'Makers',
    contact: 'Contact',
    getInTouch: 'Get in touch',
    ourStory: 'Our story',
    ourDirection: 'Our direction',
    workWithUs: 'Work with us',
    forMakers: 'For makers',
    privacy: 'Privacy',
  },
  vi: {
    story: 'Câu chuyện',
    direction: 'Định hướng',
    crafts: 'Nghề thủ công',
    makers: 'Người thợ',
    contact: 'Liên hệ',
    getInTouch: 'Liên hệ',
    ourStory: 'Câu chuyện của chúng tôi',
    ourDirection: 'Định hướng',
    workWithUs: 'Hợp tác cùng chúng tôi',
    forMakers: 'Dành cho người thợ',
    privacy: 'Quyền riêng tư',
  },
};

export function getHeaderData(locale: Locale = 'en') {
  const copy = navigationCopy[locale];
  const home = getLocalizedPermalink('/', locale);
  return {
    position: 'right',
    links: [
      { text: copy.story, href: `${home}#story` },
      { text: copy.direction, href: `${home}#direction` },
      { text: copy.crafts, href: `${home}#crafts` },
      { text: copy.makers, href: `${home}#makers` },
      { text: copy.contact, href: `${home}#contact` },
    ],
    actions: [{ variant: 'primary' as const, text: copy.getInTouch, href: `mailto:${CONTACT_EMAIL}` }],
  };
}

export function getFooterData(locale: Locale = 'en') {
  const copy = navigationCopy[locale];
  const home = getLocalizedPermalink('/', locale);
  return {
    links: [
      {
        title: 'VietBeyond',
        links: [
          { text: copy.ourStory, href: `${home}#story` },
          { text: copy.ourDirection, href: `${home}#direction` },
          { text: copy.crafts, href: `${home}#crafts` },
        ],
      },
      {
        title: copy.workWithUs,
        links: [
          { text: copy.forMakers, href: `${home}#makers` },
          { text: copy.contact, href: `${home}#contact` },
          { text: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
        ],
      },
    ],
    secondaryLinks: [{ text: copy.privacy, href: getLocalizedPermalink('/privacy', locale) }],
    socialLinks: [],
    footNote: LLC_NAME
      ? locale === 'vi'
        ? `VietBeyond™ là thương hiệu của ${LLC_NAME}. © 2026 VietBeyond.`
        : `VietBeyond™ is a brand of ${LLC_NAME}. © 2026 VietBeyond.`
      : `VietBeyond™ · © 2026 VietBeyond.`,
  };
}

export const headerData = getHeaderData();
export const footerData = getFooterData();
