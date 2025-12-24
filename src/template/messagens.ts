export class GreetingTemplates {
  static readonly whatsappTemplates = ['templateNameOne', 'templateNameTwo'];

  static readonly whatsappLabels = [
    'Label ONE',
    'Label TWO',
    'Label THREE',
    'Label FOUR',
    'Label FIVE',
    'Label SIX',
  ];

  static readonly whatsappTemplatesKey = [
    "Let's go!",
    "Let's do this!!",
    "Let's get started!",
    'Come on!',
    'Let me tell you',
    'Go for it!',
  ];
}

export class AnimalMessage {
  static readonly animalIds = [
    'DOG',
    'CAT',
    'LION',
    'ELEPHANT',
    'TIGER',
    'BEAR',
    'WOLF',
    'DOLPHIN',
    'EAGLE',
    'PANDA',
  ];

  static readonly firstQuestion = {
    messaging_product: 'whatsapp',
    type: 'interactive',
    interactive: {
      type: 'list',
      body: {
        text: 'Among the animals on the list, which one was your favorite in the last 24 hours?',
      },
      action: {
        button: 'Select an animal',
        sections: [
          {
            title: 'Animals',
            rows: [
              {
                id: 'DOG',
                title: 'Dog',
              },
              {
                id: 'CAT',
                title: 'Cat',
              },
              {
                id: 'LION',
                title: 'Lion',
              },
              {
                id: 'ELEPHANT',
                title: 'Elephant',
              },
              {
                id: 'TIGER',
                title: 'Tiger',
              },
              {
                id: 'BEAR',
                title: 'Bear',
              },
              {
                id: 'WOLF',
                title: 'Wolf',
              },
              {
                id: 'DOLPHIN',
                title: 'Dolphin',
              },
              {
                id: 'EAGLE',
                title: 'Eagle',
              },
              {
                id: 'PANDA',
                title: 'Panda',
              },
            ],
          },
        ],
      },
    },
  };
}
