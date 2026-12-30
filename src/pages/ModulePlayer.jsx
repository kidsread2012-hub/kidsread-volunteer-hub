import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, RotateCcw, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getLastScreen, getModuleState, isCourseComplete, markModule } from '@/services';
import { stopAll } from '@/lib/letterAudioManager';
import { SectionLink } from '@/components/WayBack';
import { useHub } from '@/components/hub/HubProvider';
import Activity from '@/components/hub/activities';
import Question, { isAnswerable } from '@/components/hub/activities/Question';
import { ComponentBadge } from '@/components/hub/ComponentHeading';
import DraftNote from '@/components/hub/DraftNote';
import HelpBox from '@/components/hub/HelpBox';
import Markdown from '@/components/hub/Markdown';
import Rehearsal from '@/components/hub/Rehearsal';
import SlideDeck from '@/components/hub/SlideDeck';
import Visual from '@/components/hub/Visual';
import VideoPlayerCard from '@/components/hub/VideoPlayerCard';
import { CARD, Feedback, PlaceholderNote, ProgressBar } from '@/components/hub/common';
import Rich from '@/components/hub/Rich';
import { plainText } from '@/lib/rich';

function KnowledgeCheck({ module, screen }) {
  const { audio, questions, progress, passCheck, finish, solve, retry } = useHub();
  const [attempt, setAttempt] = useState(0);
  const saved = progress.modules[module.id];
  const solved = saved?.solved ?? [];
  const passed = saved?.checks.includes(screen.id);
  // A question that is still waiting for its recording cannot hold anyone back.
  const answerable = screen.questionIds.filter((id) => questions[id] && isAnswerable(questions[id], audio));
  const answered = answerable.filter((id) => solved.includes(id)).length;
  const allAnswered = answered === answerable.length;

  useEffect(() => {
    if (allAnswered) {
      passCheck(module.id, screen.id);
      finish(module.id, screen.id);
    }
    // The hub actions only wrap a state setter, so they are left out here.
  }, [allAnswered, module.id, screen.id]);

  const again = () => {
    retry(module.id, screen.questionIds);
    setAttempt(attempt + 1);
    window.scrollTo({ top: 0 });
  };

  return (
    <div>
      <p className="mb-5">You can change your answer as many times as you like. Your correct answers are saved.</p>
      <ProgressBar value={answered} max={answerable.length} label="Questions answered correctly" />
      <ol className="mt-8 space-y-10">
        {screen.questionIds.map((id, i) => (
          <li key={`${id}-${attempt}`}>
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Question {i + 1} of {screen.questionIds.length}
            </h3>
            {questions[id] ? (
              <Question question={questions[id]} solvedBefore={solved.includes(id)} onSolved={() => solve(module.id, id)} />
            ) : (
              <PlaceholderNote>This question has not been added yet</PlaceholderNote>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-8" aria-live="polite">
        {passed && (
          <Feedback correct title={`${screen.title} completed`}>
            <p>Your progress is saved. You can go through the questions again at any time.</p>
          </Feedback>
        )}
      </div>
      {answered > 0 && (
        <Button variant="outline" className="h-11 px-5 mt-4" onClick={again}>
          <RotateCcw aria-hidden="true" /> Start the questions again
        </Button>
      )}
    </div>
  );
}

function Summary({ module, screen }) {
  const { modules, progress, mark, finish } = useHub();
  const navigate = useNavigate();
  const { status } = getModuleState(module, progress);
  const saved = progress.modules[module.id];
  const skipped = module.screens.filter((s) => s.id !== screen.id && !saved?.done.includes(s.id));
  const next = modules[modules.indexOf(module) + 1];

  const complete = () => {
    const wasComplete = isCourseComplete(modules, progress);
    finish(module.id, screen.id);
    mark(module.id, true);
    if (!wasComplete && isCourseComplete(modules, markModule(progress, module.id, true))) {
      navigate('/learning/complete');
    }
  };

  return (
    <div>
      <Markdown>{screen.body}</Markdown>
      {status === 'completed' ? (
        <div className="space-y-4">
          <div role="status">
            <Feedback correct title="Module completed" />
          </div>
          <div className="flex flex-wrap gap-3">
            {next && (
              <Button asChild className="h-11 px-5">
                <Link to={`/learning/${next.id}`} data-up={`/learning#${next.component.id}`} data-up-label={`${next.component.title} modules`}>
                  Go to {next.label} <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            )}
            <Button variant="outline" className="h-11 px-5" onClick={() => mark(module.id, false)}>
              <RotateCcw aria-hidden="true" /> Mark as not complete
            </Button>
          </div>
        </div>
      ) : (
        <>
          {skipped.length > 0 && (
            <div className="mb-5">
              <p>You have not finished these screens yet:</p>
              <ul className="list-disc pl-6">
                {skipped.map((s) => (
                  <li key={s.id}>
                    <Link className="text-primary underline underline-offset-4" to={`/learning/${module.id}/${s.id}`}>
                      <Rich>{s.title}</Rich>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Button className="h-11 px-5" onClick={complete}>
            <CheckCircle2 aria-hidden="true" /> Mark as complete
          </Button>
        </>
      )}
    </div>
  );
}

// Every screen can hold a first video, text, a worked example, more text, videos and activities, in that order.
function Screen({ module, screen }) {
  const { videos, library, activities, practice } = useHub();
  const firstVideo = videos.find((v) => v.id === screen.firstVideoId);
  const visualVideo = videos.find((v) => v.id === screen.visualVideoId);
  const rehearsal = practice.scenarios.find((s) => s.id === screen.rehearsalId)?.rehearsal;
  // Sounds introduced here. Flashcards already carry their own link.
  const onCards = (screen.activityIds ?? []).flatMap((id) => activities[id]?.entryIds ?? []);
  const introduced = library.entries.filter(
    (e) => e.lesson.moduleId === module.id && e.lesson.screenId === screen.id && !onCards.includes(e.id)
  );
  return (
    <>
      {module.status !== 'draft' && (
        <div className="mb-5 empty:hidden">
          <DraftNote items={[screen]}>Some wording here is new, waiting for review by the kidsREAD team</DraftNote>
        </div>
      )}
      {firstVideo && (
        <div className="mb-6">
          <VideoPlayerCard video={firstVideo} />
        </div>
      )}
      {screen.type !== 'summary' && screen.body && <Markdown>{screen.body}</Markdown>}
      {screen.type === 'objectives' && (
        <>
          <p className="mb-4">By the end of this module, you will be able to:</p>
          <ul className="space-y-3">
            {screen.items.map((item) => (
              <li key={item} className="flex gap-3">
                <Target className="w-5 h-5 mt-1 text-primary shrink-0" aria-hidden="true" />
                <Rich>{item}</Rich>
              </li>
            ))}
          </ul>
        </>
      )}
      {screen.visual && <Visual visual={screen.visual} />}
      {visualVideo && (
        <div className="my-6 space-y-5">
          <VideoPlayerCard video={visualVideo} />
          {screen.visualVideoText && <Markdown>{screen.visualVideoText}</Markdown>}
        </div>
      )}
      {screen.panels?.map(({ title, body }) => (
        <HelpBox key={title} title={title}>
          <Markdown>{body}</Markdown>
        </HelpBox>
      ))}
      {screen.slides && <SlideDeck slides={screen.slides} />}
      {screen.videoIds?.length > 0 && (
        <div className={`my-6 grid gap-5 items-start ${screen.videoIds.length > 1 ? 'sm:grid-cols-2' : ''}`}>
          {screen.videoIds.map((id) => {
            const video = videos.find((v) => v.id === id);
            return video && <VideoPlayerCard key={id} video={video} />;
          })}
        </div>
      )}
      {screen.activityIds?.map((id) => (
        <div key={id} className="mt-8 pt-8 border-t border-border first:mt-0 first:pt-0 first:border-0">
          <Activity id={id} />
        </div>
      ))}
      {rehearsal && <Rehearsal rehearsal={rehearsal} />}
      {introduced.length > 0 && (
        <div className="mt-8 rounded-xl bg-secondary p-4">
          <p className="font-medium">View in Sound Library</p>
          <ul className="flex flex-wrap gap-2 mt-2">
            {introduced.map((e) => (
              <li key={e.id}>
                <Link
                  to={`/sounds/${e.id}`}
                  aria-label={`View in Sound Library: ${e.title}`}
                  className="inline-flex items-center justify-center min-w-11 min-h-11 px-3 rounded-lg border border-input bg-card font-literacy text-lg hover:border-primary"
                >
                  {e.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {screen.type === 'check' && <KnowledgeCheck module={module} screen={screen} />}
      {screen.type === 'summary' && <Summary module={module} screen={screen} />}
    </>
  );
}

function Outline({ module, screen, done }) {
  return (
    <ol className="space-y-1">
      {module.screens.map((s) => (
        <li key={s.id}>
          <Link
            to={`/learning/${module.id}/${s.id}`}
            aria-current={s.id === screen.id ? 'step' : undefined}
            className={`flex items-center gap-2.5 min-h-11 px-3 rounded-lg text-sm ${
              s.id === screen.id ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold' : 'hover:bg-secondary'
            }`}
          >
            <span className="w-5 h-5 rounded-full border border-input flex items-center justify-center shrink-0">
              {done.includes(s.id) && <Check className="w-3.5 h-3.5 text-primary" aria-hidden="true" />}
            </span>
            <Rich>{s.title}</Rich>
            {done.includes(s.id) && <span className="sr-only">(completed)</span>}
          </Link>
        </li>
      ))}
    </ol>
  );
}

export default function ModulePlayer() {
  const { moduleId, screenId } = useParams();
  const { modules, progress } = useHub();
  const module = modules.find((m) => m.id === moduleId);
  if (!module) return <Navigate to="/learning" replace />;
  const screen = module.screens.find((s) => s.id === screenId);
  if (!screen) return <Navigate to={`/learning/${module.id}/${getLastScreen(module, progress).id}`} replace />;
  return <Player key={`${module.id}/${screen.id}`} module={module} screen={screen} />;
}

// Every module has an Introduction and a Knowledge check, so those need the module's name too.
const backTitle = (module, { title }) => (title.startsWith('Lesson ') ? plainText(title) : `${plainText(title)} (${module.label})`);

function Player({ module, screen }) {
  const { progress, visit, finish } = useHub();
  const navigate = useNavigate();
  const heading = useRef(null);
  const index = module.screens.indexOf(screen);
  const previous = module.screens[index - 1];
  const next = module.screens[index + 1];
  const done = progress.modules[module.id]?.done ?? [];
  const { status, minutesLeft } = getModuleState(module, progress);

  useEffect(() => {
    visit(module.id, screen.id);
    heading.current?.focus({ preventScroll: true });
    return stopAll;
    // Runs once per screen: the player is remounted for each one.
  }, []);

  const goNext = () => {
    // A knowledge check counts as done only once its questions are answered.
    if (screen.type !== 'check') finish(module.id, screen.id);
    navigate(`/learning/${module.id}/${next.id}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 pb-28 md:pb-12">
      <SectionLink to="/learning">All modules</SectionLink>
      <div className="mt-2 mb-6">
        {module.title !== module.component.title && <ComponentBadge component={module.component} />}
        <h1 className="text-2xl md:text-3xl font-bold mt-3">
          {module.heading}
        </h1>
        <p className="flex items-center gap-1.5 text-muted-foreground mt-1 mb-4">
          <Clock className="w-4 h-4" aria-hidden="true" /> About {module.minutes} minutes
          {done.length > 0 && status === 'in_progress' && <span className="font-semibold text-foreground">· {minutesLeft} min left</span>}
        </p>
        <ProgressBar value={module.screens.filter((s) => done.includes(s.id)).length} max={module.screens.length} label="Screens completed" />
        <div className="mt-4 empty:hidden">
          <DraftNote items={[module]}>This module is a draft, waiting for review by the kidsREAD team</DraftNote>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[15rem_minmax(0,1fr)] gap-6 items-start">
        <nav data-steps aria-label="Screens in this module" className={`${CARD} hidden lg:block p-3 sticky top-6`}>
          <Outline module={module} screen={screen} done={done} />
        </nav>
        <details className={`${CARD} lg:hidden p-3`}>
          <summary className="cursor-pointer font-medium px-1 py-1.5">
            Screen {index + 1} of {module.screens.length}
          </summary>
          <nav data-steps aria-label="Screens in this module" className="mt-2">
            <Outline module={module} screen={screen} done={done} />
          </nav>
        </details>
        <article className={`${CARD} p-4 sm:p-5 md:p-8`}>
          <h2 ref={heading} tabIndex={-1} data-back-title={backTitle(module, screen)} className="text-2xl mb-4 focus-visible:outline-none">
            <Rich>{screen.title}</Rich>
          </h2>
          <Screen module={module} screen={screen} />
          <div data-steps className="flex flex-wrap justify-between gap-3 mt-10 pt-6 border-t border-border">
            {previous ? (
              <Button asChild variant="outline" className="h-11 px-5">
                <Link to={`/learning/${module.id}/${previous.id}`}>
                  <ArrowLeft aria-hidden="true" /> Previous
                </Link>
              </Button>
            ) : (
              <span />
            )}
            {next && (
              <Button className="h-11 px-5" onClick={goNext}>
                Next <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
