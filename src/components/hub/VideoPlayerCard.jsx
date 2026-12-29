import React, { useState } from 'react';
import { Captions, Clock, ExternalLink, Eye, FileText, Play, Video } from 'lucide-react';
import { CARD, PlaceholderNote } from './common';
import Rich from '@/components/hub/Rich';
import { plainText } from '@/lib/rich';

function youtubeUrl({ id, start, end }) {
  const params = new URLSearchParams({ rel: '0', cc_load_policy: '1' });
  if (start) params.set('start', start);
  if (end) params.set('end', end);
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

const watchUrl = ({ type, id, start }) =>
  ({
    youtube: `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ''}`,
    drive: `https://drive.google.com/file/d/${id}/view`,
  })[type];

// Nothing loads or plays until the learner asks for it.
function Player({ video }) {
  const [loaded, setLoaded] = useState(false);
  const { source, title, thumbnail, captions } = video;
  const frame = 'absolute inset-0 w-full h-full';

  if (loaded && source.type === 'youtube') {
    return <iframe src={youtubeUrl(source)} title={plainText(title)} className={frame} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />;
  }
  if (loaded && source.type === 'drive') {
    return <iframe src={`https://drive.google.com/file/d/${source.id}/preview`} title={plainText(title)} className={frame} allow="fullscreen" allowFullScreen />;
  }
  if (loaded) {
    return (
      <video src={source.url} poster={thumbnail || undefined} controls className={`${frame} bg-black`}>
        {captions && <track kind="captions" src={captions} srcLang="en-GB" label="English" default />}
      </video>
    );
  }
  return (
    <>
      {thumbnail && <img src={thumbnail} alt="" className={`${frame} object-cover`} />}
      <div className={`${frame} flex flex-col items-center justify-center gap-3 p-4 text-center`}>
        {source ? (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            aria-label={`Load video: ${plainText(title)}`}
            className="inline-flex items-center gap-2 min-h-11 px-5 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90"
          >
            <Play className="w-4 h-4" aria-hidden="true" /> Load video
          </button>
        ) : (
          <>
            <Video className="w-9 h-9 text-muted-foreground" aria-hidden="true" />
            <PlaceholderNote>Placeholder: video to be supplied</PlaceholderNote>
          </>
        )}
      </div>
    </>
  );
}

function Detail({ icon: Icon, title, children }) {
  return (
    <div>
      <dt className="flex items-center gap-2 font-semibold">
        <Icon className="w-4 h-4 text-primary" aria-hidden="true" /> {title}
      </dt>
      <dd className="text-muted-foreground mt-0.5">{children}</dd>
    </div>
  );
}

export default function VideoPlayerCard({ video }) {
  const { source, title, description, duration, captions, transcript, keyPoints } = video;
  const captionText = captions
    ? 'English captions are included.'
    : source && source.type !== 'file'
      ? 'Use the player’s CC button where captions are available. Approved captions are to be supplied.'
      : 'To be supplied.';

  return (
    <article className={`${CARD} overflow-hidden`}>
      <div className="relative aspect-video bg-gradient-to-br from-teal-100 to-sky-100 dark:from-teal-950 dark:to-sky-950">
        <Player video={video} />
      </div>
      <div className="p-5">
        <h3 className="text-lg"><Rich>{title}</Rich></h3>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
          <Clock className="w-4 h-4" aria-hidden="true" />
          {duration || 'Duration to be confirmed'}
        </p>
        <p className="mt-3"><Rich>{description}</Rich></p>
        {source && watchUrl(source) && (
          <a
            href={watchUrl(source)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open in a new tab: ${plainText(title)}`}
            className="mt-1 inline-flex items-center gap-1.5 min-h-11 text-primary font-medium underline underline-offset-4"
          >
            Open in a new tab <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        )}
        <dl className="mt-4 space-y-3 text-sm">
          <Detail icon={Eye} title="Key points to look out for">
            {keyPoints.length ? (
              <ul className="list-disc pl-5">
                {keyPoints.map((point) => (
                  <li key={point}><Rich>{point}</Rich></li>
                ))}
              </ul>
            ) : (
              'To be supplied.'
            )}
          </Detail>
          <Detail icon={Captions} title="Captions">
            {captionText}
          </Detail>
          <Detail icon={FileText} title="Transcript">
            {transcript ? (
              <details>
                <summary className="cursor-pointer text-primary font-medium">Read the transcript</summary>
                <p className="mt-2 whitespace-pre-line">{transcript}</p>
              </details>
            ) : (
              'To be supplied.'
            )}
          </Detail>
        </dl>
      </div>
    </article>
  );
}
