export type RoomId =
  | 'lobby' | 'academy' | 'software' | 'ailab'
  | 'enterprise' | 'conference' | 'demo' | 'cafe';

export type DemoId = 'agent' | 'restaurant';

export interface Spot {
  id: string;
  label: string;
  description: string;
  /** Marker position, local to the room (x: -9..9, z: -7..7). */
  at: [number, number, number];
  /** Camera position and look-at target, local to the room. */
  cam: [number, number, number];
  look: [number, number, number];
  demo?: DemoId;
}

export interface Section {
  title: string;
  items: { name: string; text: string }[];
}

export interface Room {
  id: RoomId;
  name: string;
  short: string;
  tagline: string;
  intro: string;
  /** World position of the room centre on the floor plan. */
  pos: [number, number];
  accent: string;
  note?: string;
  sections: Section[];
  spots: Spot[];
  tour: string;
}

export const ROOM_W = 18;
export const ROOM_D = 14;
export const WALL_H = 4.2;

export const ROOMS: Room[] = [
  {
    id: 'lobby',
    name: 'Main Lobby & Reception',
    short: 'Lobby',
    tagline: 'Where every visit begins',
    intro: 'Welcome to Vortex Digital Solutions. Three divisions share this floor: Vortex Academy, Vortex Software and Vortex Enterprise.',
    pos: [0, 16.5],
    accent: '#3aa0ff',
    sections: [
      {
        title: 'Our divisions',
        items: [
          { name: 'Vortex Academy', text: 'Technology courses and practical training.' },
          { name: 'Vortex Software', text: 'Software products and product engineering.' },
          { name: 'Vortex Enterprise', text: 'Business systems, automation and custom builds.' },
        ],
      },
    ],
    spots: [
      { id: 'desk', label: 'Reception desk', description: 'The front desk greets visitors and points them to the right department.', at: [0, 1.9, -2.6], cam: [2.6, 2.1, 2.2], look: [0, 1.3, -3.4] },
      { id: 'wall', label: 'Brand wall', description: 'The Vortex identity wall with the three divisions of the company.', at: [-4.6, 2.9, -6.6], cam: [-1.5, 2.2, 0.4], look: [-0.6, 2.4, -6.8] },
      { id: 'lounge', label: 'Visitor lounge', description: 'A waiting lounge for guests, beside the planted glass facade.', at: [5.6, 1.5, 1.6], cam: [1.4, 2.3, 4.8], look: [6, 0.8, 0.8] },
    ],
    tour: 'Start at reception. From here every department is a short walk away.',
  },
  {
    id: 'academy',
    name: 'Vortex Academy',
    short: 'Academy',
    tagline: 'Learn by building',
    intro: 'Two classrooms and a practice lab designed for instructor-led, hands-on technology training.',
    pos: [-20, -16.5],
    accent: '#4cc9ff',
    note: 'Sample programme list. Replace it with your confirmed courses, fees and schedules.',
    sections: [
      {
        title: 'Courses',
        items: [
          { name: 'Web Development', text: 'HTML, CSS, JavaScript, React and deployment.' },
          { name: 'Python & AI Foundations', text: 'Programming, data handling and AI tools.' },
          { name: 'UI/UX Design', text: 'Research, wireframes, prototypes and design systems.' },
          { name: 'Digital Business Skills', text: 'E-commerce, digital marketing and freelancing basics.' },
        ],
      },
      {
        title: 'Training programmes',
        items: [
          { name: 'Career tracks', text: 'Structured paths that end in a portfolio project.' },
          { name: 'Corporate training', text: 'Upskilling sessions shaped around a team’s tools.' },
          { name: 'Workshops', text: 'Short, focused sessions on a single skill.' },
        ],
      },
      {
        title: 'Learning facilities',
        items: [
          { name: 'Smart classrooms', text: 'Large presentation display and individual workstations.' },
          { name: 'Practice lab cabin', text: 'A glass cabin for mentoring and project work.' },
          { name: 'Resource library', text: 'Shared reference shelves and quiet seating.' },
        ],
      },
    ],
    spots: [
      { id: 'board', label: 'Smart classroom', description: 'The instructor presents live lessons on the main display.', at: [-3, 3.1, -6.4], cam: [-2.8, 2.5, 1.2], look: [-3, 1.9, -6.6] },
      { id: 'cabin', label: 'Practice lab cabin', description: 'A glass cabin where learners get one-to-one mentoring.', at: [5.8, 2.9, -3.2], cam: [1.2, 2.4, 0.8], look: [6, 1.2, -4.4] },
      { id: 'library', label: 'Resource corner', description: 'Reference shelves and quiet seats for self-study.', at: [-8, 2.6, 2.6], cam: [-3.2, 2.3, 4.6], look: [-8.4, 1.2, 1.8] },
    ],
    tour: 'Vortex Academy: classrooms, a mentoring cabin and a library corner for practical training.',
  },
  {
    id: 'ailab',
    name: 'AI Innovation Lab',
    short: 'AI Lab',
    tagline: 'Agents, automation, research',
    intro: 'A research space for designing AI agents and testing automated workflows before they reach clients.',
    pos: [0, -16.5],
    accent: '#7c8cff',
    note: 'Visuals are illustrative demonstrations, not live systems.',
    sections: [
      {
        title: 'AI agent demonstrations',
        items: [
          { name: 'Support agent', text: 'Answers routine questions and hands over to a person.' },
          { name: 'Document agent', text: 'Reads forms and invoices and extracts fields.' },
          { name: 'Operations agent', text: 'Monitors tasks and prepares daily summaries.' },
        ],
      },
      {
        title: 'Automation',
        items: [
          { name: 'Workflow pipelines', text: 'Trigger, understand, decide, act and review.' },
          { name: 'Human approval', text: 'Sensitive actions wait for a person to confirm.' },
        ],
      },
      {
        title: 'Research visuals',
        items: [
          { name: 'Neural network model', text: 'The central hologram shows signals moving through layers.' },
          { name: 'Evaluation wall', text: 'Screens compare test runs and model behaviour.' },
        ],
      },
    ],
    spots: [
      { id: 'core', label: 'Neural core', description: 'A holographic view of signals travelling through a layered network.', at: [0, 3.5, -0.6], cam: [4.6, 2.9, 3.6], look: [0, 1.9, -0.8] },
      { id: 'agent', label: 'Vortex AI Agent', description: 'Try the interactive agent interface demonstration.', at: [-6.4, 2.4, -3.4], cam: [-2.6, 2.2, 0.6], look: [-7.4, 1.5, -4.8], demo: 'agent' },
      { id: 'pipeline', label: 'Automation wall', description: 'A pipeline view of an automated workflow with a human review step.', at: [4.2, 3.2, -6.6], cam: [2.6, 2.4, -0.4], look: [3.4, 2.1, -6.8] },
    ],
    tour: 'The AI Innovation Lab, where agent ideas and automated workflows are prototyped.',
  },
  {
    id: 'software',
    name: 'Software Development Department',
    short: 'Software',
    tagline: 'Where Vortex products are built',
    intro: 'Open engineering pods, a team lead cabin and a delivery board for planning, building and testing software.',
    pos: [20, -16.5],
    accent: '#2f8bff',
    sections: [
      {
        title: 'Vortex products',
        items: [
          { name: 'Vortex AI Agent', text: 'An assistant that handles conversations and routine tasks.' },
          { name: 'Vortex Restaurant OS', text: 'Orders, tables, kitchen queue and menu in one system.' },
        ],
      },
      {
        title: 'Development workstations',
        items: [
          { name: 'Frontend pod', text: 'Web and mobile interfaces.' },
          { name: 'Backend pod', text: 'APIs, databases and integrations.' },
          { name: 'Quality & release', text: 'Testing, deployment and monitoring.' },
        ],
      },
    ],
    spots: [
      { id: 'pods', label: 'Engineering pods', description: 'Dual-monitor workstations for frontend, backend and quality teams.', at: [-3.6, 2.4, 0.4], cam: [-7.2, 3, 5], look: [-2.4, 0.9, -0.8] },
      { id: 'cabin', label: 'Team lead cabin', description: 'A glass cabin for code reviews and planning.', at: [6.2, 2.9, -3.4], cam: [1.8, 2.4, 0.4], look: [6.2, 1.2, -4.6] },
      { id: 'board', label: 'Delivery board', description: 'The sprint board and build status for current work.', at: [-3.2, 3.2, -6.6], cam: [-2.2, 2.4, -0.6], look: [-2.8, 2.1, -6.8] },
    ],
    tour: 'Software Development: engineering pods, the delivery board and the team lead cabin.',
  },
  {
    id: 'enterprise',
    name: 'Enterprise Solutions Department',
    short: 'Enterprise',
    tagline: 'Systems that run a business',
    intro: 'Consultants map how an organisation works, then design ERP, automation and custom software around it.',
    pos: [-20, 0],
    accent: '#38d6e8',
    sections: [
      {
        title: 'Business solutions',
        items: [
          { name: 'ERP systems', text: 'Finance, inventory, HR, sales and procurement in one place.' },
          { name: 'Business automation', text: 'Approvals, notifications and reporting without manual chasing.' },
          { name: 'Custom software', text: 'Applications designed around a specific process.' },
          { name: 'Integration', text: 'Connecting existing tools so data is entered once.' },
        ],
      },
      {
        title: 'How an engagement runs',
        items: [
          { name: '1. Discover', text: 'Map the process and agree on the problem.' },
          { name: '2. Design', text: 'Prototype the screens and data flow.' },
          { name: '3. Deliver', text: 'Build in stages, train the team and support it.' },
        ],
      },
    ],
    spots: [
      { id: 'erp', label: 'ERP command wall', description: 'A unified view of finance, inventory and operations modules.', at: [-1.4, 3.2, -6.6], cam: [-1.2, 2.5, -0.2], look: [-1.4, 2.1, -6.8] },
      { id: 'cabin', label: 'Consultation cabin', description: 'A private glass cabin for requirement workshops.', at: [6, 2.9, -3.2], cam: [1.4, 2.4, 0.8], look: [6, 1.2, -4.4] },
      { id: 'process', label: 'Process table', description: 'Teams sketch workflows around the interactive planning table.', at: [-3.8, 1.8, 1.6], cam: [-7.4, 3.2, 5], look: [-3.4, 0.9, 1] },
    ],
    tour: 'Enterprise Solutions: ERP, automation and custom software shaped around real processes.',
  },
  {
    id: 'conference',
    name: 'Conference Room',
    short: 'Conference',
    tagline: 'Meetings, reviews and planning',
    intro: 'A boardroom with a long marble table, presentation wall and video meeting display.',
    pos: [20, 0],
    accent: '#8fb8ff',
    sections: [
      {
        title: 'Used for',
        items: [
          { name: 'Client presentations', text: 'Walk through proposals and prototypes.' },
          { name: 'Project reviews', text: 'Agree on progress and next steps.' },
          { name: 'Remote meetings', text: 'Join distributed teams on the video wall.' },
        ],
      },
    ],
    spots: [
      { id: 'screen', label: 'Presentation wall', description: 'The main display for roadmaps and proposals.', at: [0, 3.4, -6.6], cam: [0, 2.7, 0.6], look: [0, 2, -6.8] },
      { id: 'table', label: 'Board table', description: 'Seating around a marble-topped conference table.', at: [0, 1.6, 0.4], cam: [6.6, 3.2, 4.8], look: [-0.6, 0.8, -0.4] },
    ],
    tour: 'The Conference Room, set up for client presentations and project reviews.',
  },
  {
    id: 'demo',
    name: 'Product Demonstration Room',
    short: 'Product Demo',
    tagline: 'Try the Vortex products',
    intro: 'Two demonstration stages. Open either one to explore its interface.',
    pos: [-20, 16.5],
    accent: '#00b7ff',
    note: 'Interface demonstrations with sample data.',
    sections: [
      {
        title: 'On display',
        items: [
          { name: 'Vortex AI Agent', text: 'Chat, task steps and approvals.' },
          { name: 'Vortex Restaurant OS', text: 'Tables, point of sale and kitchen queue.' },
        ],
      },
    ],
    spots: [
      { id: 'agent', label: 'Vortex AI Agent', description: 'Open the interactive agent demonstration.', at: [-4.2, 3.7, -5.4], cam: [-3.6, 2.4, 0.2], look: [-4.2, 1.9, -6], demo: 'agent' },
      { id: 'restaurant', label: 'Vortex Restaurant OS', description: 'Open the interactive restaurant system demonstration.', at: [4.2, 3.7, -5.4], cam: [3.6, 2.4, 0.2], look: [4.2, 1.9, -6], demo: 'restaurant' },
    ],
    tour: 'Product Demonstration: try the Vortex AI Agent and Vortex Restaurant OS interfaces.',
  },
  {
    id: 'cafe',
    name: 'Cafeteria',
    short: 'Cafeteria',
    tagline: 'Pause, meet, recharge',
    intro: 'A coffee bar and shared tables where teams from all three divisions meet informally.',
    pos: [20, 16.5],
    accent: '#6fd0ff',
    sections: [
      {
        title: 'In the cafeteria',
        items: [
          { name: 'Coffee bar', text: 'Espresso counter with a back shelf and menu screen.' },
          { name: 'Shared tables', text: 'Round tables for small conversations.' },
          { name: 'Booth seating', text: 'A quieter corner for working lunches.' },
        ],
      },
    ],
    spots: [
      { id: 'bar', label: 'Coffee bar', description: 'The espresso counter and menu display.', at: [-3.4, 3, -4.6], cam: [0.6, 2.4, 0.4], look: [-3.8, 1.3, -5.2] },
      { id: 'booth', label: 'Booth corner', description: 'Upholstered booths for working lunches.', at: [6.6, 2.2, -2.4], cam: [1.6, 2.6, 2.4], look: [7.4, 0.9, -2.4] },
    ],
    tour: 'Finally the Cafeteria, where the teams meet over coffee. Thanks for touring Vortex.',
  },
];

export const ROOM_MAP = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<RoomId, Room>;

export const TOUR_ORDER: RoomId[] = ['lobby', 'academy', 'software', 'ailab', 'enterprise', 'conference', 'demo', 'cafe'];
