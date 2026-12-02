import { getPermalink } from './utils/permalinks';

// TODO (owner): write the exact legal name of the LLC here before publishing, e.g. 'Example Trading LLC'.
// While it is empty, the footer only shows the brand line.
const LLC_NAME = '';

export const CONTACT_EMAIL = 'hello@vietbeyond.com';

export const headerData = {
  links: [
    { text: 'Story', href: getPermalink('/#story') },
    { text: 'Direction', href: getPermalink('/#direction') },
    { text: 'Crafts', href: getPermalink('/#crafts') },
    { text: 'Makers', href: getPermalink('/#makers') },
    { text: 'Contact', href: getPermalink('/#contact') },
  ],
  actions: [{ variant: 'primary' as const, text: 'Get in touch', href: `mailto:${CONTACT_EMAIL}` }],
};

export const footerData = {
  links: [
    {
      title: 'VietBeyond',
      links: [
        { text: 'Our story', href: getPermalink('/#story') },
        { text: 'Our direction', href: getPermalink('/#direction') },
        { text: 'Crafts', href: getPermalink('/#crafts') },
      ],
    },
    {
      title: 'Work with us',
      links: [
        { text: 'For makers', href: getPermalink('/#makers') },
        { text: 'Contact', href: getPermalink('/#contact') },
        { text: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
  ],
  secondaryLinks: [{ text: 'Privacy', href: getPermalink('/privacy') }],
  socialLinks: [],
  footNote: LLC_NAME ? `VietBeyond™ is a brand of ${LLC_NAME}. © 2026 VietBeyond.` : `VietBeyond™ · © 2026 VietBeyond.`,
};
