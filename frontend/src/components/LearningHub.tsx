import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Lightbulb,
  Scale,
  Sparkles,
} from 'lucide-react';
import { SYSTEM_DESIGN_ROADMAP, type RoadmapTopic } from '../data/learningRoadmap';
import { ARCHITECTURE_TEMPLATES } from '../data/templates';
import type { ArchitectureTemplate } from '../types/diagram';

const PROGRESS_KEY = 'sdc:roadmap-progress:v1';

interface LearningHubProps {
  searchQuery: string;
  onLaunchTemplate: (template: ArchitectureTemplate) => void;
}

function loadCompletedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const LearningHub: React.FC<LearningHubProps> = ({ searchQuery, onLaunchTemplate }) => {
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedIds());
  const [selectedTrackId, setSelectedTrackId] = useState<string>(SYSTEM_DESIGN_ROADMAP[0].id);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    SYSTEM_DESIGN_ROADMAP[0].topics[0].id,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage errors
    }
  }, [completedIds]);

  const allTopics = useMemo(
    () => SYSTEM_DESIGN_ROADMAP.flatMap((t) => t.topics),
    [],
  );

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const progressPercent = Math.round((completedSet.size / Math.max(1, allTopics.length)) * 100);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTracks = useMemo(() => {
    if (!normalizedQuery) return SYSTEM_DESIGN_ROADMAP;
    return SYSTEM_DESIGN_ROADMAP.map((track) => ({
      ...track,
      topics: track.topics.filter((t) =>
        `${track.title} ${t.title} ${t.summary} ${t.explanation.join(' ')} ${t.keyTakeaways.join(' ')}`
          .toLowerCase()
          .includes(normalizedQuery),
      ),
    })).filter((track) => track.topics.length > 0);
  }, [normalizedQuery]);

  const activeTopic: RoadmapTopic | undefined = useMemo(() => {
    for (const track of SYSTEM_DESIGN_ROADMAP) {
      const found = track.topics.find((t) => t.id === selectedTopicId);
      if (found) return found;
    }
    return SYSTEM_DESIGN_ROADMAP[0].topics[0];
  }, [selectedTopicId]);

  const activeTrack = useMemo(
    () =>
      SYSTEM_DESIGN_ROADMAP.find((tr) => tr.topics.some((t) => t.id === activeTopic?.id)) ??
      SYSTEM_DESIGN_ROADMAP[0],
    [activeTopic],
  );

  const relatedTemplate = useMemo(() => {
    if (!activeTopic?.relatedTemplateId) return undefined;
    return ARCHITECTURE_TEMPLATES.find((tpl) => tpl.id === activeTopic.relatedTemplateId);
  }, [activeTopic]);

  const toggleCompleted = (topicId: string) => {
    setCompletedIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId],
    );
  };

  return (
    <div className="learn-hub">
      {/* Learning Hero + Progress Bar */}
      <section className="learn-hero">
        <div className="learn-hero-left">
          <div className="learn-eyebrow">
            <BookOpen size={13} aria-hidden="true" />
            <span>Interactive System Design Curriculum</span>
          </div>
          <h1>Master System Design &amp; AI Architecture</h1>
          <p>
            Structured around the{' '}
            <a
              href="https://roadmap.sh/system-design"
              target="_blank"
              rel="noreferrer"
              className="learn-ext-link"
            >
              roadmap.sh/system-design <ExternalLink size={12} aria-hidden="true" />
            </a>{' '}
            curriculum plus modern AI/LLM system design. Read concise tradeoffs, track your
            progress, and launch live interactive blueprints on the canvas.
          </p>
        </div>

        <div className="learn-progress-card">
          <div className="learn-progress-head">
            <span>Roadmap Mastery</span>
            <strong>
              {completedSet.size} / {allTopics.length} ({progressPercent}%)
            </strong>
          </div>
          <div className="learn-progress-bar">
            <div className="learn-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <span className="learn-progress-sub">
            Progress auto-saved locally · Click any topic below
          </span>
        </div>
      </section>

      {/* Two-Column Interactive Roadmap */}
      <div className="learn-layout">
        {/* Left: Roadmap Tracks & Topics Tree */}
        <aside className="learn-tree" aria-label="System Design Roadmap tracks">
          {filteredTracks.length === 0 ? (
            <div className="dash-empty-filter">No topics match "{searchQuery}".</div>
          ) : (
            filteredTracks.map((track) => {
              const trackDone = track.topics.filter((t) => completedSet.has(t.id)).length;
              return (
                <div
                  key={track.id}
                  className={`learn-track-card ${selectedTrackId === track.id ? 'active' : ''}`}
                >
                  <div className="learn-track-header">
                    <span
                      className="learn-track-num"
                      style={{ backgroundColor: `${track.accent}22`, color: track.accent }}
                    >
                      0{track.order}
                    </span>
                    <div className="learn-track-titles">
                      <strong>{track.title}</strong>
                      <span>{track.subtitle}</span>
                    </div>
                    <span className="learn-track-count">
                      {trackDone}/{track.topics.length}
                    </span>
                  </div>

                  <div className="learn-topic-list">
                    {track.topics.map((topic) => {
                      const isDone = completedSet.has(topic.id);
                      const isSelected = activeTopic?.id === topic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          className={`learn-topic-btn ${isSelected ? 'selected' : ''} ${
                            isDone ? 'done' : ''
                          }`}
                          onClick={() => {
                            setSelectedTrackId(track.id);
                            setSelectedTopicId(topic.id);
                          }}
                        >
                          <span className="learn-topic-check" aria-hidden="true">
                            {isDone ? (
                              <CheckCircle2 size={14} style={{ color: '#34d399' }} />
                            ) : (
                              <Circle size={14} />
                            )}
                          </span>
                          <span className="learn-topic-label">{topic.title}</span>
                          <span className={`learn-level-pill level-${topic.level.toLowerCase()}`}>
                            {topic.level}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </aside>

        {/* Right: Active Lesson Reader */}
        {activeTopic && (
          <article className="learn-reader">
            <div className="learn-reader-meta">
              <span
                className="learn-track-badge"
                style={{
                  backgroundColor: `${activeTrack.accent}1f`,
                  color: activeTrack.accent,
                  borderColor: `${activeTrack.accent}44`,
                }}
              >
                Track 0{activeTrack.order} · {activeTrack.title}
              </span>
              <span className="learn-read-time">
                <Clock size={12} aria-hidden="true" />
                {activeTopic.readMinutes} min read
              </span>
            </div>

            <h2>{activeTopic.title}</h2>
            <p className="learn-reader-summary">{activeTopic.summary}</p>

            <div className="learn-reader-body">
              {activeTopic.explanation.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="learn-callout learn-callout-blue">
              <div className="learn-callout-title">
                <Lightbulb size={15} aria-hidden="true" />
                <span>Key Engineering Takeaways</span>
              </div>
              <ul>
                {activeTopic.keyTakeaways.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="learn-callout learn-callout-amber">
              <div className="learn-callout-title">
                <Scale size={15} aria-hidden="true" />
                <span>Real-World Tradeoff</span>
              </div>
              <p>{activeTopic.tradeoffs}</p>
            </div>

            <div className="learn-reader-footer">
              <button
                type="button"
                className={`btn ${completedSet.has(activeTopic.id) ? 'btn-active' : ''}`}
                onClick={() => toggleCompleted(activeTopic.id)}
              >
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>
                  {completedSet.has(activeTopic.id) ? 'Marked as Learned' : 'Mark as Learned'}
                </span>
              </button>

              {relatedTemplate && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onLaunchTemplate(relatedTemplate)}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Open Live Blueprint: {relatedTemplate.name}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </article>
        )}
      </div>
    </div>
  );
};
