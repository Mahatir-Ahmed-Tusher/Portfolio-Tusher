import { useEffect, useState, useMemo } from 'react';
import {
  FaGraduationCap,
  FaBriefcase,
  FaChevronLeft,
  FaBookOpen,
  FaCode,
  FaUsers,
  FaPalette,
  FaTrophy,
  FaSearch,
} from 'react-icons/fa';
import { userConfig } from '../../config/index';
import DraggableWindow from './DraggableWindow';
import { useWindowSize } from '../../hooks/useWindowSize';

export type Section =
  | 'menu'
  | 'education'
  | 'experience'
  | 'courses'
  | 'skills'
  | 'roles'
  | 'activities'
  | 'competitions';

interface NotesAppProps {
  isOpen: boolean;
  onClose: () => void;
  section?: Section; // external control of active section
}

type ImageIndicesState = Record<string, number>;

interface Image {
  url: string;
  alt?: string;
  description?: string;
}

type NoteItem = {
  id: string;
  title: string;
  subtitle?: string;
  date: string;
  body: string;
  tags?: readonly string[];
  images?: readonly Image[];
  rawItem: any;
  type: 'education' | 'experience' | 'course' | 'skill' | 'role' | 'activity' | 'competition';
};

const NotesApp = ({ isOpen, onClose, section }: NotesAppProps) => {
  const { isMobile } = useWindowSize();

  const [activeFolder, setActiveFolder] = useState<string>('experience');
  const [activeNoteId, setActiveNoteId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeImageIndices, setActiveImageIndices] = useState<ImageIndicesState>({});

  // Mobile View Navigation State: 'folders' | 'notes' | 'detail'
  const [mobileView, setMobileView] = useState<'folders' | 'notes' | 'detail'>('folders');

  const education = userConfig.education || [];
  const experience = userConfig.experience || [];
  const courses = userConfig.courses || [];
  const skills = userConfig.skills || [];
  const roles = userConfig.extraCurricularRoles || [];
  const activities = userConfig.extraCurricularActivities || [];
  const competitions = userConfig.competitions || [];

  // Mapped Note Items for selected folder
  const folderNotes = useMemo((): NoteItem[] => {
    switch (activeFolder) {
      case 'education':
        return education.map((edu, idx) => ({
          id: `edu-${idx}`,
          title: edu.degree + (edu.major ? ` - ${edu.major}` : ''),
          subtitle: edu.institution,
          date: edu.year,
          body: edu.description || 'No additional details.',
          images: edu.images,
          rawItem: edu,
          type: 'education',
        }));
      case 'experience':
        return experience.map((exp, idx) => ({
          id: `exp-${idx}`,
          title: exp.title,
          subtitle: exp.company,
          date: exp.period,
          body: exp.description || 'No additional details.',
          tags: exp.technologies,
          images: exp.images,
          rawItem: exp,
          type: 'experience',
        }));
      case 'courses':
        return courses.map((course, idx) => ({
          id: `course-${idx}`,
          title: course.title,
          subtitle: course.institution,
          date: course.year,
          body: course.description || 'No additional details.',
          images: course.images,
          rawItem: course,
          type: 'course',
        }));
      case 'skills':
        return [
          {
            id: 'skills-main',
            title: 'Core Skills & Competencies',
            subtitle: 'Languages, Frameworks & Tech Stack',
            date: 'Updated recently',
            body: 'A breakdown of key technologies and tools I have used across my projects.',
            tags: skills,
            rawItem: skills,
            type: 'skill',
          },
        ];
      case 'extracurricular':
        const roleNotes = roles.map((role, idx) => ({
          id: `role-${idx}`,
          title: role.role,
          subtitle: role.institution,
          date: role.year,
          body: `Extracurricular role as ${role.role} at ${role.institution}. Located in ${role.location}.`,
          images: role.images,
          rawItem: role,
          type: 'role' as const,
        }));
        const activityNotes = activities.map((act, idx) => ({
          id: `act-${idx}`,
          title: act.title,
          subtitle: act.institution,
          date: act.year,
          body: act.description || 'No additional details.',
          images: act.images,
          rawItem: act,
          type: 'activity' as const,
        }));
        return [...roleNotes, ...activityNotes];
      case 'competitions':
        return competitions.map((comp, idx) => ({
          id: `comp-${idx}`,
          title: comp.title,
          subtitle: comp.achievement,
          date: comp.year,
          body: comp.description || 'No additional details.',
          images: comp.images,
          rawItem: comp,
          type: 'competition' as const,
        }));
      default:
        return [];
    }
  }, [activeFolder, education, experience, courses, skills, roles, activities, competitions]);

  // Set default active note when folder changes
  useEffect(() => {
    if (folderNotes.length > 0) {
      const exists = folderNotes.some((n) => n.id === activeNoteId);
      if (!exists) {
        setActiveNoteId(folderNotes[0].id);
      }
    } else {
      setActiveNoteId('');
    }
  }, [folderNotes, activeNoteId]);

  // Sync external section selection
  useEffect(() => {
    if (section && section !== 'menu') {
      const folderMap: Record<Section, string> = {
        menu: 'experience',
        education: 'education',
        experience: 'experience',
        courses: 'courses',
        skills: 'skills',
        roles: 'extracurricular',
        activities: 'extracurricular',
        competitions: 'competitions',
      };
      const destFolder = folderMap[section];
      if (destFolder) {
        setActiveFolder(destFolder);
        setMobileView(isMobile ? 'notes' : 'folders');
      }
    }
  }, [section, isMobile]);

  // Search filtering
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return folderNotes;
    const q = searchQuery.toLowerCase();
    return folderNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.subtitle && n.subtitle.toLowerCase().includes(q)) ||
        n.body.toLowerCase().includes(q)
    );
  }, [folderNotes, searchQuery]);

  // Selected note item
  const selectedNote = useMemo((): NoteItem | undefined => {
    return folderNotes.find((n) => n.id === activeNoteId);
  }, [folderNotes, activeNoteId]);

  // Skill frequencies for intensity cards
  const freq = useMemo(() => {
    const f: Record<string, number> = {};
    for (const p of userConfig.projects || []) {
      for (const t of p.techStack) {
        f[t] = (f[t] || 0) + 1;
      }
    }
    return f;
  }, []);

  const maxFreq = useMemo(() => {
    const vals = Object.values(freq);
    return vals.length > 0 ? Math.max(...vals) : 1;
  }, [freq]);

  const getIntensityClass = (skill: string) => {
    const f = freq[skill] || 0;
    const ratio = Math.min(1, f / maxFreq);
    if (ratio > 0.66) return 'bg-[#E5A93B]/25 text-gray-900 dark:text-[#E5A93B] border-[#E5A93B]/35';
    if (ratio > 0.33) return 'bg-[#E5A93B]/12 text-gray-800 dark:text-[#E5A93B]/80 border-[#E5A93B]/20';
    return 'bg-black/[0.04] dark:bg-white/[0.04] text-gray-600 dark:text-gray-300 border-black/5 dark:border-white/5';
  };

  const handleNextImage = (itemId: string, images: readonly Image[]) => {
    setActiveImageIndices((prev) => ({
      ...prev,
      [itemId]: ((prev[itemId] ?? -1) + 1) % images.length,
    }));
  };

  const handlePrevImage = (itemId: string, images: readonly Image[]) => {
    setActiveImageIndices((prev) => ({
      ...prev,
      [itemId]: ((prev[itemId] ?? 0) - 1 + images.length) % images.length,
    }));
  };

  const renderImageCarousel = (itemId: string, images: readonly Image[]) => {
    const currentIndex = activeImageIndices[itemId] ?? 0;
    if (!images || images.length === 0 || currentIndex >= images.length) {
      return null;
    }

    return (
      <div className="mt-2">
        <div className="rounded-lg overflow-hidden mb-2 relative group bg-black/10 dark:bg-black/40">
          <img
            src={images[currentIndex].url}
            alt={images[currentIndex].alt || 'Attachment image'}
            decoding="async"
            loading="lazy"
            className="w-full h-48 object-contain rounded-lg"
          />
        </div>

        {images[currentIndex].description && (
          <div className="text-[11px] text-gray-500 dark:text-gray-400 italic mb-2">
            {images[currentIndex].description}
          </div>
        )}

        {images.length > 1 && (
          <div className="flex items-center justify-between mt-2 px-1">
            <button
              onClick={() => handlePrevImage(itemId, images)}
              aria-label="Previous attachment"
              className="bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 text-gray-800 dark:text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-semibold"
            >
              ←
            </button>
            <span className="text-xs text-gray-400 font-medium">
              {currentIndex + 1} / {images.length}
            </span>
            <button
              onClick={() => handleNextImage(itemId, images)}
              aria-label="Next attachment"
              className="bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 text-gray-800 dark:text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-semibold"
            >
              →
            </button>
          </div>
        )}
      </div>
    );
  };

  const folders = useMemo(
    () => [
      { id: 'experience', name: 'Work Experience', count: experience.length, icon: <FaBriefcase /> },
      { id: 'education', name: 'Education', count: education.length, icon: <FaGraduationCap /> },
      { id: 'skills', name: 'Skills & Tech Stack', count: 1, icon: <FaCode /> },
      { id: 'courses', name: 'Courses Completed', count: courses.length, icon: <FaBookOpen /> },
      { id: 'extracurricular', name: 'Extracurriculars', count: roles.length + activities.length, icon: <FaUsers /> },
      { id: 'competitions', name: 'Competitions', count: competitions.length, icon: <FaTrophy /> },
    ],
    [experience.length, education.length, courses.length, roles.length, activities.length, competitions.length]
  );

  const getWindowTitle = () => {
    if (isMobile) {
      if (mobileView === 'folders') return 'Folders';
      const activeFolderName = folders.find((f) => f.id === activeFolder)?.name || 'Notes';
      if (mobileView === 'notes') return activeFolderName;
      return selectedNote?.title || 'Note Details';
    }
    return 'Notes';
  };

  if (!isOpen) return null;

  // Render Mobile Stack Screen
  const renderMobileView = () => {
    if (mobileView === 'folders') {
      return (
        <div className="flex flex-col flex-grow h-full bg-zinc-950 text-white overflow-y-auto no-scrollbar">
          <div className="pt-4 px-4 pb-2">
            <h2 className="text-3xl font-bold text-white mb-4">Folders</h2>
          </div>
          <div className="px-4 space-y-2 pb-6">
            {folders.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setActiveFolder(f.id);
                  setMobileView('notes');
                }}
                className="flex items-center justify-between w-full p-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-150 text-left border border-white/5 active:scale-[0.98]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[#E5A93B] text-lg">{f.icon}</span>
                  <span className="text-white font-medium text-sm">{f.name}</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-400">
                  <span className="text-xs">{f.count}</span>
                  <span className="text-[#E5A93B] font-bold">›</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (mobileView === 'notes') {
      const activeFolderObj = folders.find((f) => f.id === activeFolder);
      return (
        <div className="flex flex-col flex-grow h-full bg-zinc-950 text-white overflow-y-auto no-scrollbar">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/5 bg-zinc-950/80 sticky top-0 z-10 backdrop-blur-md">
            <button
              onClick={() => setMobileView('folders')}
              className="text-[#E5A93B] flex items-center gap-0.5 text-sm font-medium"
            >
              <span>‹</span> Folders
            </button>
            <span className="text-xs font-semibold text-gray-400">Notes List</span>
            <div className="w-12" />
          </div>

          <div className="pt-4 px-4 pb-2">
            <h2 className="text-2xl font-bold text-white mb-3">{activeFolderObj?.name}</h2>
            {/* Search Input */}
            <div className="relative mb-3 flex items-center">
              <FaSearch size={12} className="absolute left-3 text-gray-500" />
              <input
                type="text"
                placeholder="Search notes"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/[0.06] border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none text-white placeholder-gray-500"
              />
            </div>
          </div>

          <div className="px-4 space-y-2.5 pb-6">
            {filteredNotes.length === 0 ? (
              <p className="text-center text-gray-500 text-xs py-8">No Notes found</p>
            ) : (
              filteredNotes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => {
                    setActiveNoteId(note.id);
                    setMobileView('detail');
                  }}
                  className="flex flex-col w-full p-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-150 text-left border border-white/5 active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-semibold text-sm text-white truncate flex-1">{note.title}</span>
                    <span className="text-[#E5A93B] font-bold text-sm ml-2">›</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span className="font-medium text-[10px] text-[#E5A93B]/80 flex-shrink-0">{note.date}</span>
                    <span className="truncate text-gray-400">{note.subtitle || note.body}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      );
    }

    if (mobileView === 'detail' && selectedNote) {
      const activeFolderObj = folders.find((f) => f.id === activeFolder);
      return (
        <div className="flex flex-col flex-grow h-full bg-[#1E1E1E] text-gray-200 overflow-y-auto no-scrollbar">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/5 bg-[#1E1E1E]/80 sticky top-0 z-10 backdrop-blur-md">
            <button
              onClick={() => setMobileView('notes')}
              className="text-[#E5A93B] flex items-center gap-0.5 text-sm font-medium"
            >
              <span>‹</span> {activeFolderObj?.name || 'Notes'}
            </button>
            <span className="text-xs font-semibold text-gray-400">Note</span>
            <div className="w-12" />
          </div>

          <div className="p-5 flex-grow">
            <div className="text-center text-[10px] text-gray-500 font-semibold mb-4 tracking-wider">
              {selectedNote.date.toUpperCase()}
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">{selectedNote.title}</h1>
            {selectedNote.subtitle && (
              <div className="text-sm font-medium text-[#E5A93B] mb-4">
                {selectedNote.subtitle}
              </div>
            )}
            <hr className="border-white/10 mb-4" />

            {selectedNote.type === 'skill' ? (
              <div className="mt-4">
                <div className="grid grid-cols-2 gap-2">
                  {selectedNote.tags?.map((skill, index) => (
                    <div
                      key={index}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border text-center ${getIntensityClass(skill)}`}
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-gray-300 whitespace-pre-wrap font-sans">
                {selectedNote.body}
              </p>
            )}

            {selectedNote.tags && selectedNote.tags.length > 0 && selectedNote.type !== 'skill' && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {selectedNote.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] text-gray-400">
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {selectedNote.images && selectedNote.images.length > 0 && (
              <div className="mt-6 border border-white/10 rounded-xl overflow-hidden bg-black/40 p-3 shadow-sm">
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-2">Attachment</span>
                {renderImageCarousel(selectedNote.id, selectedNote.images)}
              </div>
            )}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <DraggableWindow
      title={getWindowTitle()}
      onClose={onClose}
      initialPosition={{
        x: Math.floor(window.innerWidth * 0.55),
        y: Math.floor(window.innerHeight * 0.12),
      }}
      className="w-[93vw] md:max-w-5xl max-h-[90vh] flex flex-col"
      initialSize={{ width: 850, height: 600 }}
      defaultZIndex={9}
    >
      {isMobile ? (
        renderMobileView()
      ) : (
        <div className="flex flex-row flex-grow min-h-0 h-full overflow-hidden">
          {/* Pane 1: Folders Sidebar */}
          <div className="w-[200px] flex-shrink-0 flex flex-col bg-gray-100/10 dark:bg-black/35 border-r border-black/10 dark:border-white/5 p-3">
            <h2 className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 px-1">
              My Portfolio
            </h2>
            <div className="space-y-1 overflow-y-auto flex-1 no-scrollbar">
              {folders.map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    setActiveFolder(f.id);
                    setSearchQuery('');
                  }}
                  className={`flex items-center justify-between w-full px-2 py-1.5 rounded-lg text-xs transition-all text-left ${
                    activeFolder === f.id
                      ? 'bg-[#E5A93B]/20 text-[#C68D27] dark:text-[#E5A93B] font-semibold'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={activeFolder === f.id ? 'text-[#C68D27] dark:text-[#E5A93B]' : 'text-gray-400 dark:text-gray-500'}>
                      {f.icon}
                    </span>
                    <span className="truncate">{f.name}</span>
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">{f.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Pane 2: Notes Preview List */}
          <div className="w-[230px] flex-shrink-0 flex flex-col bg-white/20 dark:bg-zinc-900/10 border-r border-black/10 dark:border-white/5 p-3">
            {/* Search */}
            <div className="relative mb-3 flex items-center">
              <FaSearch size={11} className="absolute left-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search notes"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/5 dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-lg pl-7 pr-2.5 py-1 text-xs outline-none text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 no-scrollbar">
              {filteredNotes.length === 0 ? (
                <div className="text-center text-gray-400 dark:text-gray-500 text-xs py-8">
                  No notes
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <button
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                    className={`flex flex-col w-full p-2.5 rounded-lg transition-all border ${
                      activeNoteId === note.id
                        ? 'bg-[#E5A93B]/20 border-[#E5A93B]/40 shadow-sm'
                        : 'bg-white/10 dark:bg-white/[0.02] border-transparent hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="font-semibold text-xs text-gray-900 dark:text-gray-100 truncate mb-0.5">
                      {note.title}
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-500 dark:text-gray-400 w-full overflow-hidden">
                      <span className="font-medium text-[#C68D27] dark:text-[#E5A93B]/80 flex-shrink-0">{note.date}</span>
                      <span className="truncate flex-grow text-gray-400 dark:text-gray-500">
                        {note.subtitle || note.body}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Pane 3: Note Editor Details Sheet */}
          <div className="flex-1 flex flex-col bg-[#FCF9F2] dark:bg-[#1E1E1E] text-gray-800 dark:text-gray-200 overflow-hidden relative">
            {selectedNote ? (
              <div className="flex flex-col h-full overflow-y-auto p-6 no-scrollbar">
                {/* Note metadata headers */}
                <div className="text-center text-[10px] text-gray-400 dark:text-gray-500 font-semibold mb-4 tracking-wider uppercase">
                  {selectedNote.date}
                </div>

                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">
                  {selectedNote.title}
                </h1>

                {selectedNote.subtitle && (
                  <div className="text-sm font-semibold text-[#C68D27] dark:text-[#E5A93B] mb-4">
                    {selectedNote.subtitle}
                  </div>
                )}

                <hr className="border-black/5 dark:border-white/10 mb-4" />

                {/* Specific layouts based on note type */}
                {selectedNote.type === 'skill' ? (
                  <div className="mt-4 flex-grow">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-6">
                      {selectedNote.tags?.map((skill, index) => (
                        <div
                          key={index}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold text-center border transition-all duration-150 hover:scale-[1.02] ${getIntensityClass(
                            skill
                          )}`}
                        >
                          {skill}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex-grow">
                    <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-sans">
                      {selectedNote.body}
                    </p>

                    {selectedNote.tags && selectedNote.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {selectedNote.tags.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded text-[10px] text-gray-500 dark:text-gray-400"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}

                    {selectedNote.images && selectedNote.images.length > 0 && (
                      <div className="mt-6 border border-black/10 dark:border-white/10 rounded-xl overflow-hidden bg-black/[0.02] dark:bg-black/40 p-3 shadow-sm max-w-lg">
                        <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider block mb-2">
                          Attachment
                        </span>
                        {renderImageCarousel(selectedNote.id, selectedNote.images)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
                No Note Selected
              </div>
            )}
          </div>
        </div>
      )}
    </DraggableWindow>
  );
};

export default NotesApp;