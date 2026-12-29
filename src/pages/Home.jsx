import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, BookOpen, CalendarDays, ChevronRight, ClipboardCheck, Library, MessageCircle, MessagesSquare, PlaySquare, Shapes, Volume2 } from 'lucide-react';
import { getAssessments } from '@/services';
import CourseProgress from '@/components/hub/CourseProgress';
import { useHub } from '@/components/hub/HubProvider';
import { ComponentIcon } from '@/components/hub/ComponentHeading';
import kidsreadLogo from '@/assets/kidsread-logo.webp';
import { CARD, PAGE } from '@/components/hub/common';

const SECTIONS = [
  { to: '/learning', icon: BookOpen, title: 'My Learning', text: 'Get started, then explore Read and Power Up.', tone: 'bg-teal-100 text-teal-900' },
  { to: '/sounds', icon: Volume2, title: 'Sound Library', text: 'Find a sound, its example words and teaching tips.', tone: 'bg-blue-100 text-blue-900' },
  { to: '/videos', icon: PlaySquare, title: 'Video Library', text: 'Watch demonstrations as often as you like.', tone: 'bg-emerald-100 text-emerald-900' },
  { to: '/progress', icon: BarChart3, title: 'My Progress', text: 'See the modules and knowledge checks you have completed.', tone: 'bg-amber-100 text-amber-900' },
];

export default function Home() {
  const { course, components, modules } = useHub();
  // Read, Play and Power Up have a focus. The section before them does not.
  const assessments = getAssessments().length;
  const tools = [
    { to: '/pilot', icon: CalendarDays, title: '2027 Pilot Clubs', text: 'The book schedule, session plans and Power Up games for clubs in the 2027 pilot.' },
    { to: '/play', icon: Shapes, title: 'Tuning In Activities', text: 'Play your way into the story! Sing, act, play games and get the children talking before you start reading.' },
    { to: '/scenarios', icon: MessagesSquare, title: 'Scenario Practice', text: 'Decide what you would do, then rehearse a session.' },
    { to: '/resources', icon: Library, title: 'Resources', text: 'Guides, links and activity materials.' },
    { to: '/coach', icon: MessageCircle, title: 'Coach', text: 'Ask questions about reading and kidsREAD sessions.' },
    {
      to: '/assessment',
      icon: ClipboardCheck,
      title: 'Assessment',
      text: assessments ? `Reading assessments. ${assessments} recorded on this device.` : 'Run a reading assessment with a child.',
    },
  ];

  return (
    <div className={PAGE}>
      <section className="grid lg:grid-cols-[1.5fr_1fr] gap-8 items-center rounded-3xl bg-teal-50 dark:bg-teal-950/40 border border-border p-6 md:p-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-balance">{course.welcome}</h1>
          {course.introduction.map((text) => (
            <p key={text} className="mt-4">{text}</p>
          ))}
        </div>
        <img
          src={kidsreadLogo}
          alt="kidsREAD, an NLB initiative"
          width={672}
          height={852}
          className="order-first lg:order-none w-40 lg:w-72 h-auto mx-auto"
        />
      </section>

      <div className="mt-6">
        <CourseProgress />
      </div>

      <h2 className="text-xl mt-10 mb-4">Start here</h2>
      <ul>
        {components.filter((c) => !c.focus).map((c) => (
          <li key={c.id}>
            <Link to={`/learning#${c.id}`} className={`${CARD} h-full p-5 flex gap-4 hover:border-primary`}>
              <ComponentIcon component={c} />
              <span>
                <span className="block text-lg font-bold">{c.title}</span>
                <span className="text-muted-foreground">{modules.find((m) => m.component.id === c.id).description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="text-xl mt-10 mb-4">Then learn by curriculum area</h2>
      <ul className="grid md:grid-cols-3 gap-4">
        {components.filter((c) => c.focus).map((c) => (
          <li key={c.id}>
            <Link to={`/learning#${c.id}`} className={`${CARD} h-full p-5 flex flex-col items-start hover:border-primary`}>
              <ComponentIcon component={c} />
              <span className="mt-4 text-xl font-bold">{c.title}</span>
              <span className="font-medium">{c.focus}</span>
              <span className="mt-1 text-muted-foreground">{c.description}</span>
              {c.placeholder && <span className="mt-3 text-sm font-medium">Content to be supplied</span>}
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="text-xl mt-10 mb-4">Explore the hub</h2>
      <ul className="grid sm:grid-cols-2 gap-4">
        {SECTIONS.map(({ to, icon: Icon, title, text, tone }) => (
          <li key={to}>
            <Link to={to} className={`${CARD} h-full p-5 flex gap-4 hover:border-primary`}>
              <span className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center ${tone}`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="text-muted-foreground">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="text-xl mt-10 mb-4">More volunteer tools</h2>
      <ul className={`${CARD} divide-y divide-border overflow-hidden`}>
        {tools.map(({ to, icon: Icon, title, text }) => (
          <li key={to}>
            <Link to={to} className="flex items-center gap-4 px-5 py-4 hover:bg-secondary focus-visible:-outline-offset-2">
              <Icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <span className="flex-1">
                <span className="block font-medium">{title}</span>
                <span className="text-sm text-muted-foreground">{text}</span>
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
