import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, CalendarDays, ChevronRight, ClipboardCheck, Library, MessageCircle, MessagesSquare, PartyPopper, PlaySquare, Shapes, Volume2 } from 'lucide-react';
import { getAssessments, getModuleState, getResumePoint, isCourseComplete } from '@/services';
import { Button } from '@/components/ui/button';
import ModuleSectionsLighter from '@/components/hub/ModuleSectionsLighter';
import { useHub } from '@/components/hub/HubProvider';
import kidsreadLogo from '@/assets/kidsread-logo.webp';
import { CARD, PAGE } from '@/components/hub/common';

const SECTIONS = [
  { to: '/sounds', icon: Volume2, title: 'Sound Library', text: 'Find a sound, its example words and teaching tips.', tone: 'bg-blue-100 text-blue-900' },
  { to: '/videos', icon: PlaySquare, title: 'Video Library', text: 'Watch demonstrations as often as you like.', tone: 'bg-emerald-100 text-emerald-900' },
  { to: '/progress', icon: BarChart3, title: 'My Progress', text: 'See the modules and knowledge checks you have completed.', tone: 'bg-amber-100 text-amber-900' },
];

export default function HomeLighter() {
  const { course, modules, progress } = useHub();
  const resume = getResumePoint(modules, progress);
  const started = progress.activeModuleId !== null;
  const resuming = resume && getModuleState(resume.module, progress).status === 'in_progress';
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
      <section className="grid grid-cols-[1fr_auto] gap-x-4 md:gap-x-8 items-center rounded-3xl bg-teal-50 dark:bg-teal-950/40 border border-border p-5 md:p-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-balance">{course.welcome}</h1>
        <img src={kidsreadLogo} alt="kidsREAD, an NLB initiative" width={672} height={852} className="w-24 sm:w-36 md:w-44 h-auto md:row-span-2" />
        <div className="col-span-2 md:col-span-1 mt-4">
          <p>{course.introduction[0]}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            {resume && (
              <>
                <Button asChild className="h-12 px-6 text-base">
                  <Link to={`/learning/${resume.module.id}/${resume.screen.id}`}>
                    {started ? 'Continue learning' : 'Start learning'} <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <p>
                  <span className="block text-sm text-muted-foreground">
{!started ? 'A good place to start' : resuming ? 'Pick up where you left off' : 'You could try this next'}
                  </span>
                  <span className="font-semibold">
                    {resume.module.component.focus && `${resume.module.component.title}: `}
                    {resume.module.title}
                  </span>
                </p>
              </>
            )}
            {isCourseComplete(modules, progress) && (
              <Button asChild variant="outline" className="h-12 px-6">
                <Link to="/learning/complete">
                  <PartyPopper aria-hidden="true" /> View your completion page
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      <h2 className="text-2xl font-bold mt-10">Explore in any order</h2>
      <p className="text-muted-foreground mt-1 mb-5">Choose what you would like to learn. You can start with any module and come back whenever you like.</p>
      <ModuleSectionsLighter />

      <h2 className="text-xl mt-10 mb-4">Explore the hub</h2>
      <ul className="grid lg:grid-cols-3 gap-4">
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
