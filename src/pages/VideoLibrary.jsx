import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useHub } from '@/components/hub/HubProvider';
import VideoPlayerCard from '@/components/hub/VideoPlayerCard';
import ComponentHeading from '@/components/hub/ComponentHeading';
import { PAGE, PageHeader, PlaceholderNote } from '@/components/hub/common';

export default function VideoLibrary() {
  const { components, modules, videos } = useHub();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  // Videos without a module are extra phonics demonstrations.
  const groupsFor = (component) => [
    ...modules
      .filter((m) => m.component.id === component.id)
      .map((m) => ({ title: `${m.label}: ${m.title}`, list: videos.filter((v) => v.moduleId === m.id) })),
    ...(component.id === 'power-up' ? [{ title: 'More Power Up videos', list: videos.filter((v) => !v.moduleId) }] : []),
  ].filter((g) => g.list.length);
  return (
    <div className={PAGE}>
      <PageHeader title="Video Library">
        Watch and replay demonstrations at your own pace. Videos load only when you ask for them, and some are hosted on YouTube or Google Drive.
      </PageHeader>
      {components.map((component) => (
        <section key={component.id} className="mb-14">
          <ComponentHeading component={component} />
          {component.placeholder && <PlaceholderNote>{component.placeholder}</PlaceholderNote>}
          {groupsFor(component).map(({ title, list }) => (
            <section key={title} className="mb-10">
              <h3 className="text-xl font-semibold mb-4">{title}</h3>
              <div className="grid md:grid-cols-2 gap-5 items-start">
                {list.map((video) => (
                  <div key={video.id} id={video.id} className="scroll-mt-20">
                    <VideoPlayerCard video={video} />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </section>
      ))}
    </div>
  );
}
