export default {
  routes: [
    {
      method: 'GET',
      path: '/contact',
      handler: 'contact-message.contactInfo',
      config: {
        auth: false,
      },
    },
    {
      method: 'POST',
      path: '/contact',
      handler: 'contact-message.contact',
      config: {
        auth: false,
      },
    },
  ],
};

