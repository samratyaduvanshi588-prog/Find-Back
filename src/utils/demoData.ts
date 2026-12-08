import type { DemoStoreState } from './findbackLogic';

export function createInitialDemoState(): DemoStoreState {
  const now = new Date('2026-12-08T09:15:00.000Z');
  const earlier = new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString();
  const yesterday = new Date(now.getTime() - 1000 * 60 * 60 * 26).toISOString();
  const twoDaysAgo = new Date(now.getTime() - 1000 * 60 * 60 * 52).toISOString();

  return {
    items: [
      {
        id: 'demo_item_calc',
        publicId: 'fb_KCC991CalcFX',
        studentName: 'Samrat Yaduvanshi',
        ownerEmail: 'samrat.btech@kccitm.edu.in',
        itemName: 'Scientific calculator',
        category: 'Electronics',
        description:
          'Casio fx-991EX ClassWiz non-programmable scientific calculator with matte black sliding case and small KCC Lab B sticker on the back.',
        photoDataUrl: null,
        status: 'Registered',
        createdAt: twoDaysAgo,
        updatedAt: twoDaysAgo,
        lastFoundLocation: null,
        lastReportedAt: null,
        lastMessage: null,
        source: 'demo',
      },
      {
        id: 'demo_item_backpack',
        publicId: 'fb_KCC402PackNV',
        studentName: 'Suhan Beg',
        ownerEmail: 'suhan.btech@kccitm.edu.in',
        itemName: 'College backpack',
        category: 'Bags & Accessories',
        description:
          'Navy blue canvas 28L college backpack with tan leather pull tabs, laptop sleeve, and Electrical Engineering lab folder inside.',
        photoDataUrl: null,
        status: 'Found Reported',
        createdAt: yesterday,
        updatedAt: earlier,
        lastFoundLocation: 'Central Library, 2nd Floor Reading Desk',
        lastReportedAt: earlier,
        lastMessage: 'Left near the window desk; handed to the library circulation counter.',
        source: 'demo',
      },
      {
        id: 'demo_item_notebook',
        publicId: 'fb_KCC718NoteEE',
        studentName: 'Samrat Yaduvanshi',
        ownerEmail: 'samrat.btech@kccitm.edu.in',
        itemName: 'Engineering notebook',
        category: 'Books & Stationery',
        description:
          'Spiral-bound A4 grid engineering notebook with Basic Electrical Engineering circuit diagrams and Innovation & Design Thinking notes.',
        photoDataUrl: null,
        status: 'Recovered',
        createdAt: twoDaysAgo,
        updatedAt: yesterday,
        lastFoundLocation: 'Block B, Room 204 (Electrical Lab)',
        lastReportedAt: yesterday,
        lastMessage: 'Found on bench #3 after the afternoon lab session.',
        source: 'demo',
      },
    ],
    reports: [
      {
        id: 'demo_rep_1',
        itemPublicId: 'fb_KCC402PackNV',
        foundLocation: 'Central Library, 2nd Floor Reading Desk',
        message: 'Left near the window desk; handed to the library circulation counter.',
        emailDeliveryStatus: 'simulated',
        createdAt: earlier,
      },
      {
        id: 'demo_rep_2',
        itemPublicId: 'fb_KCC718NoteEE',
        foundLocation: 'Block B, Room 204 (Electrical Lab)',
        message: 'Found on bench #3 after the afternoon lab session.',
        emailDeliveryStatus: 'simulated',
        createdAt: yesterday,
      },
    ],
    notifications: [
      {
        id: 'demo_notif_1',
        itemId: 'demo_item_backpack',
        itemPublicId: 'fb_KCC402PackNV',
        itemName: 'College backpack',
        title: 'College backpack reported found',
        body: 'Spotted at Central Library, 2nd Floor Reading Desk. Finder note: "Left near the window desk; handed to the library circulation counter."',
        foundLocation: 'Central Library, 2nd Floor Reading Desk',
        deliveryChannel: 'simulated_email',
        isRead: false,
        createdAt: earlier,
        itemStatus: 'Found Reported',
        source: 'demo',
      },
      {
        id: 'demo_notif_2',
        itemId: 'demo_item_notebook',
        itemPublicId: 'fb_KCC718NoteEE',
        itemName: 'Engineering notebook',
        title: 'Engineering notebook recovered',
        body: 'Spotted at Block B, Room 204 (Electrical Lab) and marked as recovered.',
        foundLocation: 'Block B, Room 204 (Electrical Lab)',
        deliveryChannel: 'simulated_email',
        isRead: true,
        createdAt: yesterday,
        itemStatus: 'Recovered',
        source: 'demo',
      },
    ],
  };
}
