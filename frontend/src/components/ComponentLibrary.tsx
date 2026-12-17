import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BoxSelect,
  ChevronDown,
  ChevronRight,
  Globe,
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  Search,
  Sparkles,
  StickyNote,
  Upload,
  X,
} from 'lucide-react';
import { CATALOG_ITEMS, CATEGORIES } from '../data/catalog';
import type { CatalogItem, ComponentCategoryId, RecentMediaItem } from '../types/diagram';
import { ComponentGlyph } from './ComponentGlyph';

type LibraryTab = 'components' | 'icons' | 'images';

interface CuratedWebIcon {
  id: string;
  label: string;
  tech: string;
  url: string;
  group: 'Cloud' | 'Data' | 'DevOps' | 'AI & App';
}

const CURATED_WEB_ICONS: CuratedWebIcon[] = [
  { id: 'logos:aws', label: 'AWS Cloud', tech: 'Amazon Web Services', url: 'https://api.iconify.design/logos/aws.svg', group: 'Cloud' },
  { id: 'logos:google-cloud', label: 'Google Cloud', tech: 'GCP Platform', url: 'https://api.iconify.design/logos/google-cloud.svg', group: 'Cloud' },
  { id: 'logos:microsoft-azure', label: 'Azure Cloud', tech: 'Microsoft Azure', url: 'https://api.iconify.design/logos/microsoft-azure.svg', group: 'Cloud' },
  { id: 'logos:cloudflare-icon', label: 'Cloudflare', tech: 'Edge CDN / WAF', url: 'https://api.iconify.design/logos/cloudflare-icon.svg', group: 'Cloud' },
  { id: 'logos:vercel-icon', label: 'Vercel', tech: 'Edge Frontend', url: 'https://api.iconify.design/logos/vercel-icon.svg', group: 'Cloud' },
  { id: 'logos:stripe', label: 'Stripe', tech: 'Payments API', url: 'https://api.iconify.design/logos/stripe.svg', group: 'Cloud' },
  { id: 'logos:postgresql', label: 'PostgreSQL', tech: 'Relational DB', url: 'https://api.iconify.design/logos/postgresql.svg', group: 'Data' },
  { id: 'logos:redis', label: 'Redis', tech: 'In-Memory Cache', url: 'https://api.iconify.design/logos/redis.svg', group: 'Data' },
  { id: 'logos:kafka-icon', label: 'Apache Kafka', tech: 'Event Streaming', url: 'https://api.iconify.design/logos/kafka-icon.svg', group: 'Data' },
  { id: 'logos:mongodb-icon', label: 'MongoDB', tech: 'Document DB', url: 'https://api.iconify.design/logos/mongodb-icon.svg', group: 'Data' },
  { id: 'logos:elasticsearch', label: 'Elasticsearch', tech: 'Search Engine', url: 'https://api.iconify.design/logos/elasticsearch.svg', group: 'Data' },
  { id: 'logos:snowflake-icon', label: 'Snowflake', tech: 'Data Warehouse', url: 'https://api.iconify.design/logos/snowflake-icon.svg', group: 'Data' },
  { id: 'logos:kubernetes', label: 'Kubernetes', tech: 'Container Orchestrator', url: 'https://api.iconify.design/logos/kubernetes.svg', group: 'DevOps' },
  { id: 'logos:docker-icon', label: 'Docker', tech: 'Containers', url: 'https://api.iconify.design/logos/docker-icon.svg', group: 'DevOps' },
  { id: 'logos:nginx', label: 'NGINX', tech: 'Reverse Proxy', url: 'https://api.iconify.design/logos/nginx.svg', group: 'DevOps' },
  { id: 'logos:grafana', label: 'Grafana', tech: 'Metrics & Dashboards', url: 'https://api.iconify.design/logos/grafana.svg', group: 'DevOps' },
  { id: 'logos:prometheus', label: 'Prometheus', tech: 'Time-Series TSDB', url: 'https://api.iconify.design/logos/prometheus.svg', group: 'DevOps' },
  { id: 'logos:terraform-icon', label: 'Terraform', tech: 'Infrastructure as Code', url: 'https://api.iconify.design/logos/terraform-icon.svg', group: 'DevOps' },
  { id: 'logos:openai-icon', label: 'OpenAI', tech: 'LLM API', url: 'https://api.iconify.design/logos/openai-icon.svg', group: 'AI & App' },
  { id: 'logos:google-gemini', label: 'Gemini', tech: 'Multimodal AI', url: 'https://api.iconify.design/logos/google-gemini.svg', group: 'AI & App' },
  { id: 'logos:react', label: 'React', tech: 'Web UI', url: 'https://api.iconify.design/logos/react.svg', group: 'AI & App' },
  { id: 'logos:python', label: 'Python', tech: 'Backend / ML', url: 'https://api.iconify.design/logos/python.svg', group: 'AI & App' },
  { id: 'logos:go', label: 'Go', tech: 'High-Perf Service', url: 'https://api.iconify.design/logos/go.svg', group: 'AI & App' },
  { id: 'logos:github-icon', label: 'GitHub', tech: 'CI/CD & Repo', url: 'https://api.iconify.design/logos/github-icon.svg', group: 'AI & App' },
];

const QUICK_ICON_TAGS = ['aws', 'kubernetes', 'database', 'docker', 'react', 'python', 'security', 'cloud'];

interface IconifySearchResponse {
  icons?: string[];
}

function formatIconifyLabel(iconId: string): string {
  const name = iconId.includes(':') ? iconId.split(':')[1] : iconId;
  return name
    .replace(/-icon$/, '')
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function buildIconifyUrl(iconId: string): string {
  const [prefix, name] = iconId.split(':');
  if (!prefix || !name) return '';
  // Light color tint for monochrome icon sets so they read clearly on dark canvas
  const monochromePrefixes = new Set(['mdi', 'lucide', 'tabler', 'carbon', 'ph', 'heroicons', 'simple-icons', 'ri', 'solar', 'octicon', 'bi']);
  if (monochromePrefixes.has(prefix)) {
    return `https://api.iconify.design/${prefix}/${name}.svg?color=%23e2e8f0`;
  }
  return `https://api.iconify.design/${prefix}/${name}.svg`;
}

interface ComponentLibraryProps {
  isOpen: boolean;
  recentMedia: RecentMediaItem[];
  onCloseDrawer: () => void;
  onAddComponent: (item: CatalogItem) => void;
  onAddWebIcon: (label: string, url: string, tech?: string) => void;
  onAddImage: (src: string, caption?: string, sourceUrl?: string) => void;
  onAddNote: () => void;
  onAddGroup: () => void;
}

export const ComponentLibrary: React.FC<ComponentLibraryProps> = ({
  isOpen,
  recentMedia,
  onCloseDrawer,
  onAddComponent,
  onAddWebIcon,
  onAddImage,
  onAddNote,
  onAddGroup,
}) => {
  const [activeTab, setActiveTab] = useState<LibraryTab>('components');
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<ComponentCategoryId, boolean>>({
    people: false,
    edge: false,
    compute: false,
    ai: false,
    data: false,
    messaging: false,
    operations: false,
  });

  // Web Icons search state
  const [iconQuery, setIconQuery] = useState('');
  const [remoteIcons, setRemoteIcons] = useState<string[]>([]);
  const [isSearchingIcons, setIsSearchingIcons] = useState(false);
  const [iconSearchError, setIconSearchError] = useState<string | null>(null);
  const [customIconUrl, setCustomIconUrl] = useState('');
  const [customIconLabel, setCustomIconLabel] = useState('');

  // Images tab state
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageCaptionInput, setImageCaptionInput] = useState('');
  const imageFileInputRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const groupedItems = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = CATALOG_ITEMS.filter((item) => {
        if (item.category !== cat.id) return false;
        if (!normalizedQuery) return true;
        const haystack = [
          item.name,
          item.type,
          cat.label,
          item.defaultTechnology,
          ...(item.keywords ?? []),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      });
      return { category: cat, items };
    }).filter((group) => group.items.length > 0);
  }, [normalizedQuery]);

  // Debounced live Iconify search when on Web Icons tab
  useEffect(() => {
    const trimmed = iconQuery.trim();
    if (activeTab !== 'icons' || trimmed.length < 2) {
      setRemoteIcons([]);
      setIsSearchingIcons(false);
      setIconSearchError(null);
      return;
    }

    const controller = new AbortController();
    setIsSearchingIcons(true);
    setIconSearchError(null);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.iconify.design/search?query=${encodeURIComponent(trimmed)}&limit=48`,
          { signal: controller.signal },
        );
        if (!res.ok) {
          throw new Error(`Icon search returned ${res.status}`);
        }
        const data = (await res.json()) as IconifySearchResponse;
        setRemoteIcons(Array.isArray(data.icons) ? data.icons : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setIconSearchError('Online icon search unavailable (offline or blocked). You can still paste any icon URL.');
        setRemoteIcons([]);
      } finally {
        setIsSearchingIcons(false);
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [iconQuery, activeTab]);

  const toggleCategory = (id: ComponentCategoryId) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDragStartComponent = (e: React.DragEvent<HTMLButtonElement>, item: CatalogItem) => {
    e.dataTransfer.setData('application/x-sdc-component', item.type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragStartWebIcon = (
    e: React.DragEvent<HTMLElement>,
    label: string,
    url: string,
    tech: string,
  ) => {
    e.dataTransfer.setData(
      'application/x-sdc-web-icon',
      JSON.stringify({ label, url, tech }),
    );
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragStartImage = (
    e: React.DragEvent<HTMLElement>,
    src: string,
    caption: string,
  ) => {
    e.dataTransfer.setData(
      'application/x-sdc-image',
      JSON.stringify({ src, caption }),
    );
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        onAddImage(reader.result, cleanName);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomIconUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const url = customIconUrl.trim();
    if (!url) return;
    onAddWebIcon(customIconLabel.trim() || 'Custom Service', url, 'Web Icon');
    setCustomIconUrl('');
    setCustomIconLabel('');
  };

  const handleAddImageUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const url = imageUrlInput.trim();
    if (!url) return;
    onAddImage(url, imageCaptionInput.trim(), url);
    setImageUrlInput('');
    setImageCaptionInput('');
  };

  return (
    <aside
      className={`sidebar-left ${isOpen ? 'open' : ''}`}
      aria-label="Component and media library"
    >
      <div className="sidebar-header">
        <h2 className="sidebar-title">Library</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={onAddGroup}
            title="Add VPC / Zone boundary frame"
          >
            <BoxSelect size={13} aria-hidden="true" />
            <span>Zone</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={onAddNote}
            title="Add movable note or callout to canvas"
          >
            <StickyNote size={13} aria-hidden="true" />
            <span>Note</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm drawer-toggle-btn"
            onClick={onCloseDrawer}
            aria-label="Close component library"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mode Tabs: Components | Web Icons | Images */}
      <div className="library-tabs" role="tablist" aria-label="Library sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'components'}
          className={`library-tab-btn ${activeTab === 'components' ? 'active' : ''}`}
          onClick={() => setActiveTab('components')}
        >
          <span>Nodes</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'icons'}
          className={`library-tab-btn ${activeTab === 'icons' ? 'active' : ''}`}
          onClick={() => setActiveTab('icons')}
        >
          <Globe size={12} aria-hidden="true" />
          <span>Web Icons</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'images'}
          className={`library-tab-btn ${activeTab === 'images' ? 'active' : ''}`}
          onClick={() => setActiveTab('images')}
        >
          <ImageIcon size={12} aria-hidden="true" />
          <span>Images</span>
        </button>
      </div>

      {/* TAB 1: Built-in Components */}
      {activeTab === 'components' && (
        <>
          <div className="search-box">
            <Search size={14} className="search-box-icon" aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search components or layers..."
              aria-label="Search components"
            />
            {query ? (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={13} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="library-hint">
            <span>Drag onto canvas or click to place</span>
          </div>

          <div className="sidebar-body">
            {groupedItems.length === 0 ? (
              <div
                style={{
                  padding: '24px 10px',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                }}
              >
                <p style={{ margin: '0 0 10px' }}>No components match "{query}".</p>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setQuery('')}
                >
                  Clear search
                </button>
              </div>
            ) : (
              groupedItems.map(({ category, items }) => {
                const isCollapsed = normalizedQuery ? false : collapsed[category.id];
                return (
                  <div key={category.id} className="category-group">
                    <button
                      type="button"
                      className="category-toggle"
                      onClick={() => toggleCategory(category.id)}
                      aria-expanded={!isCollapsed}
                    >
                      <span className="category-toggle-left">
                        {isCollapsed ? (
                          <ChevronRight size={13} aria-hidden="true" />
                        ) : (
                          <ChevronDown size={13} aria-hidden="true" />
                        )}
                        <span
                          className="category-dot"
                          style={{ backgroundColor: category.accent }}
                          aria-hidden="true"
                        />
                        <span>{category.label}</span>
                      </span>
                      <span className="category-count">{items.length}</span>
                    </button>

                    {!isCollapsed && (
                      <div className="catalog-list">
                        {items.map((item) => (
                          <button
                            key={item.type}
                            type="button"
                            className="catalog-item"
                            draggable
                            onDragStart={(e) => handleDragStartComponent(e, item)}
                            onClick={() => onAddComponent(item)}
                            title={`Drag to canvas or click to add ${item.name}`}
                          >
                            <span
                              className="catalog-item-icon"
                              style={{
                                width: 34,
                                height: 26,
                                backgroundColor: '#141519',
                                border: `1px solid ${item.defaultAccent}33`,
                              }}
                            >
                              <ComponentGlyph
                                catalogType={item.type}
                                accent={item.defaultAccent}
                                size="thumb"
                              />
                            </span>
                            <span className="catalog-item-text">
                              <div className="catalog-item-name">{item.name}</div>
                              <div className="catalog-item-tech">{item.defaultTechnology}</div>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* TAB 2: Live Web Icons (Iconify 200k+ + Cloud/Tech Presets + Custom URL) */}
      {activeTab === 'icons' && (
        <>
          <div className="search-box">
            <Search size={14} className="search-box-icon" aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              value={iconQuery}
              onChange={(e) => setIconQuery(e.target.value)}
              placeholder="Search 200k+ web icons (aws, redis...)"
              aria-label="Search online icons"
            />
            {iconQuery ? (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setIconQuery('')}
                aria-label="Clear icon search"
              >
                <X size={13} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="library-hint">
            <span>Drag onto canvas or click to add icon node</span>
          </div>

          <div className="sidebar-body">
            {/* Quick search chips */}
            <div className="quick-chip-row">
              {QUICK_ICON_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`quick-chip ${iconQuery.toLowerCase() === tag ? 'active' : ''}`}
                  onClick={() => setIconQuery(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Live Iconify Results */}
            {iconQuery.trim().length >= 2 ? (
              <div className="media-section">
                <div className="media-section-title">
                  <span>Online Search Results</span>
                  {isSearchingIcons && <Loader2 size={12} className="spin" aria-hidden="true" />}
                </div>
                {iconSearchError && (
                  <p className="media-error-text">{iconSearchError}</p>
                )}
                {!isSearchingIcons && !iconSearchError && remoteIcons.length === 0 && (
                  <p className="media-empty-text">No icons found for "{iconQuery}".</p>
                )}
                <div className="web-icon-grid">
                  {remoteIcons.map((iconId) => {
                    const url = buildIconifyUrl(iconId);
                    const label = formatIconifyLabel(iconId);
                    const prefix = iconId.split(':')[0] || 'icon';
                    return (
                      <button
                        key={iconId}
                        type="button"
                        className="web-icon-tile"
                        draggable
                        onDragStart={(e) => handleDragStartWebIcon(e, label, url, prefix)}
                        onClick={() => onAddWebIcon(label, url, prefix)}
                        title={`Drag or click to add "${label}" (${iconId})`}
                      >
                        <img src={url} alt={label} loading="lazy" draggable={false} />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="media-section">
                <div className="media-section-title">
                  <Sparkles size={12} style={{ color: '#38bdf8' }} aria-hidden="true" />
                  <span>Popular Cloud &amp; Tech Logos</span>
                </div>
                <div className="web-icon-grid">
                  {CURATED_WEB_ICONS.map((ic) => (
                    <button
                      key={ic.id}
                      type="button"
                      className="web-icon-tile"
                      draggable
                      onDragStart={(e) => handleDragStartWebIcon(e, ic.label, ic.url, ic.tech)}
                      onClick={() => onAddWebIcon(ic.label, ic.url, ic.tech)}
                      title={`Drag or click to add ${ic.label}`}
                    >
                      <img src={ic.url} alt={ic.label} loading="lazy" draggable={false} />
                      <span>{ic.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Icon URL Form */}
            <form className="media-url-form" onSubmit={handleAddCustomIconUrl}>
              <div className="media-section-title">
                <Link2 size={12} aria-hidden="true" />
                <span>Any Icon URL from Web</span>
              </div>
              <input
                type="url"
                className="field-input"
                value={customIconUrl}
                onChange={(e) => setCustomIconUrl(e.target.value)}
                placeholder="https://.../icon.svg or .png"
                aria-label="Custom icon URL"
              />
              <input
                type="text"
                className="field-input"
                value={customIconLabel}
                onChange={(e) => setCustomIconLabel(e.target.value)}
                placeholder="Label (e.g. Custom Gateway)"
                aria-label="Custom icon label"
              />
              <button
                type="submit"
                className="btn btn-sm btn-primary"
                disabled={!customIconUrl.trim()}
                style={{ width: '100%' }}
              >
                <Plus size={13} aria-hidden="true" />
                <span>Add Icon Node</span>
              </button>
            </form>
          </div>
        </>
      )}

      {/* TAB 3: Web Images & Direct Upload */}
      {activeTab === 'images' && (
        <div className="sidebar-body" style={{ paddingTop: 10 }}>
          <input
            ref={imageFileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleLocalImageUpload}
            aria-hidden="true"
          />

          <div className="media-drop-hint-box">
            <strong>Direct Drag &amp; Drop Supported</strong>
            <p>
              Drag any image directly from another browser tab, drag a local PNG/SVG/JPG from your
              computer onto the canvas, or press <span className="kbd">Ctrl+V</span> to paste!
            </p>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              style={{ width: '100%', marginTop: 8 }}
              onClick={() => imageFileInputRef.current?.click()}
            >
              <Upload size={13} aria-hidden="true" />
              <span>Upload Local Image</span>
            </button>
          </div>

          <form className="media-url-form" onSubmit={handleAddImageUrl}>
            <div className="media-section-title">
              <Link2 size={12} aria-hidden="true" />
              <span>Insert Image from Web URL</span>
            </div>
            <input
              type="url"
              className="field-input"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="https://example.com/diagram.png"
              aria-label="Web image URL"
            />
            <input
              type="text"
              className="field-input"
              value={imageCaptionInput}
              onChange={(e) => setImageCaptionInput(e.target.value)}
              placeholder="Optional caption..."
              aria-label="Image caption"
            />
            {imageUrlInput.trim() && (
              <div
                className="media-url-preview"
                draggable
                onDragStart={(e) =>
                  handleDragStartImage(e, imageUrlInput.trim(), imageCaptionInput.trim())
                }
                title="Drag preview onto canvas"
              >
                <img src={imageUrlInput.trim()} alt="Preview" draggable={false} />
              </div>
            )}
            <button
              type="submit"
              className="btn btn-sm btn-primary"
              disabled={!imageUrlInput.trim()}
              style={{ width: '100%' }}
            >
              <Plus size={13} aria-hidden="true" />
              <span>Place Image on Canvas</span>
            </button>
          </form>

          {recentMedia.length > 0 && (
            <div className="media-section" style={{ marginTop: 14 }}>
              <div className="media-section-title">
                <span>Recent Media ({recentMedia.length})</span>
              </div>
              <div className="recent-media-grid">
                {recentMedia.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="recent-media-tile"
                    draggable
                    onDragStart={(e) =>
                      item.kind === 'icon'
                        ? handleDragStartWebIcon(e, item.label, item.url, 'Web Icon')
                        : handleDragStartImage(e, item.url, item.label)
                    }
                    onClick={() =>
                      item.kind === 'icon'
                        ? onAddWebIcon(item.label, item.url, 'Web Icon')
                        : onAddImage(item.url, item.label, item.url)
                    }
                    title={`Drag or click to reuse ${item.label}`}
                  >
                    <img src={item.url} alt={item.label} draggable={false} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
