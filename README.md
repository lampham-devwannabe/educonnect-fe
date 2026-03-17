# EduConnect - Educational Platform

EduConnect is a comprehensive educational platform that connects students with tutors, offering online courses, booking sessions, syllabus management, and real-time communication features.

## 🚀 Features

1. **User Management & Authentication** - Registration, login, password reset, email verification, role-based access (ADMIN, STAFF, TUTOR, STUDENT)

2. **Tutor Management** - Browse/search tutors with filters, detailed tutor profiles, become-a-tutor registration

3. **Course Management** - Create, edit, delete courses, course listing with filters, Self-Paced and Online Live courses, course player, wishlist

4. **Syllabus Management** - CRUD syllabi with modules and lessons, public syllabus listing

5. **Booking Management** - Book individual or group sessions, trial lessons, join existing classes, tutor & admin booking oversight

6. **Class Management** - Class listings, class details by role, student attendance tracking, class schedules

7. **Schedule & Availability** - Tutor available slots, schedule change requests, admin approval, exception management

8. **Exam & Quiz Management** - Create exams with quizzes, students take online exams, view results and submissions

9. **Payment Integration** - Online payment processing, success/cancel pages, transaction history

10. **Progress Tracking** - Track course progress by enrollment, lesson completion status, progress percentage

11. **Rating & Reviews** - Rate tutors (1-5 stars), write reviews, manage personal ratings

12. **Real-time Chat** - 1-on-1 student-tutor chat via Supabase, conversation history

13. **Tutor Verification** - Multi-stage verification process, admin document review and approval

14. **Dashboard & Analytics** - Admin overview dashboard, tutor statistics, monthly reports

## 🛠️ Tech Stack

### Frontend

- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Redux Toolkit** - State management

### UI Components

- **Radix UI** - Accessible component primitives
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **Shadcn/ui** - Component library

### Forms & Validation

- **React Hook Form** - Form management
- **Zod** - Schema validation

### Internationalization

- **i18next** - Translation framework
- **react-i18next** - React bindings for i18next

### Additional Libraries

- **Recharts** - Charting library for dashboard analytics
- **date-fns** - Date utility library
- **clsx** / **tailwind-merge** - Utility functions

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (buttons, inputs, dialogs, etc.)
│   ├── dynamic-field/  # Dynamic form field components
│   ├── chat/           # Chat-related components
│   ├── navbar*         # Navigation components
│   └── ...             # Other feature components
├── pages/              # Page components
│   ├── auth/           # Authentication pages (login, register, reset password)
│   ├── public/         # Public-facing pages (home, courses, tutors, booking)
│   ├── admin/          # Admin dashboard pages
│   └── tutor/          # Tutor-specific pages
├── hooks/              # Custom React hooks
│   ├── useCourseHooks.ts
│   ├── useToast.ts
│   └── ...
├── redux/              # Redux store and slices
├── services/           # API service layer
├── utils/              # Utility functions
├── i18n/               # Translation files
├── layouts/            # Layout components
├── models/             # TypeScript interfaces/types
├── providers/          # Context providers
├── lib/                # Library configurations (Supabase)
└── styles/             # Global styles
```

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. Clone the repository

```bash
git clone https://github.com/your-org/educonnect-fe.git
cd educonnect-fe
```

2. Install dependencies

```bash
npm install
```

3. Create environment variables

```bash
copy .env.example .env
```

Configure your environment variables:

- API endpoint
- Payment gateway credentials
- Supabase credentials (for real-time chat)

4. Start development server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📜 Available Scripts

- `npm run dev` - Start development server with HMR
- `npm run build` - Build for production
- `npm run build:analyze` - Build and generate bundle analysis report
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

## 🌍 Internationalization

The platform supports multiple languages. Translation files are located in `src/i18n/`.

To add a new language:

1. Create a new translation file in `src/i18n/locales/`
2. Register the language in `src/i18n/index.ts`
3. Update the language switcher component (`languageSwitcher.tsx`)

Current supported languages can be switched via the language switcher in the navbar.

## 🔐 Authentication

The platform supports Email/Password authentication.

Authentication flow includes:

- User registration with email verification
- Login
- Forgot password / Reset password
- Profile management
- Role-based access control (ADMIN, STAFF, TUTOR, STUDENT)

## 🎓 User Roles

- **Student**: Enroll in courses, book sessions with tutors, track learning progress
- **Tutor**: Create and manage courses, handle booking requests, manage schedules
- **Staff**: Assist with platform management and verification processes
- **Admin**: Full platform management, user management, tutor verification, analytics

## 💳 Payment

The platform integrates with payment gateways for booking payments.

Features:

- Online payment processing
- Payment verification (success/cancel flows)
- Transaction history with filters
- Payment status tracking (PENDING, PROCESSING, PAID, CANCELLED, FAILED)

## 📊 Dashboard Features

### Student View

- My courses and learning progress
- Class schedule and timetable
- Booking history
- My ratings

### Tutor Dashboard

- Booking request management
- Class and schedule management
- Monthly statistics
- Exception requests

### Admin Dashboard

- Platform overview statistics
- User management
- Tutor verification workflow
- Booking oversight
- Schedule change approvals

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Guidelines

- Use TypeScript for all new files
- Follow the existing component structure
- Use functional components with hooks
- Implement proper error boundaries
- Add proper TypeScript types/interfaces
- Use the custom toast hook (`useToast`) instead of external toast libraries
- Follow ESLint rules
- Write meaningful commit messages

## 📝 Code Style

- **Components**: PascalCase for component files
- **Hooks**: camelCase starting with `use`
- **Utils**: camelCase for utility functions
- **Constants**: UPPER_SNAKE_CASE
- **CSS**: Use Tailwind CSS utility classes
- **Types**: Define interfaces in `models/` directory

## 🐛 Error Handling

The project includes:

- Global error boundary component (`errorBoundary.tsx`)
- Custom toast notifications for user feedback (`useToast` hook)
- Proper error logging and reporting
- Form validation with helpful error messages

## 📦 State Management

- **Redux Toolkit** for global state (user, courses, etc.)
- **React Context** for theme and authentication
- **React Hook Form** for form state
- Custom hooks for data fetching and business logic

State is organized by feature:

- Course state (course listings, details, enrollments)
- User state (profile, preferences, authentication)
- Notification state (booking updates, alerts)

## 🎨 Theming

The platform supports light and dark themes using Tailwind CSS and CSS variables. Theme can be toggled via the theme switcher component.

Custom theme colors and spacing are defined in `tailwind.config.js`.

## 🔔 Notifications

Real-time notifications for:

- Booking invitations
- Payment status updates
- New messages
- System announcements

Implemented using:

- WebSocket for real-time updates
- Notification API integration

## 📱 Responsive Design

The platform is fully responsive and optimized for:

- Desktop (1920px+)
- Laptop (1024px - 1919px)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The build output will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Deploy to Hosting

The production build can be deployed to:

- Vercel
- Netlify
- AWS S3 + CloudFront
- Firebase Hosting

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- Development Team - EduConnect

## 🙏 Acknowledgments

- Shadcn/ui for the component library
- Radix UI for accessible primitives
- The React and TypeScript communities
- Vite for the excellent build tool
- All open-source contributors

## 📞 Support

For support, email support@educonnect.com or join our Slack channel.

## 🔗 Links

- [Documentation](https://docs.educonnect.com)
- [API Reference](https://api.educonnect.com/docs)
